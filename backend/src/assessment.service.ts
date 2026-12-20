import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.module';

export function evaluateCompetencySignOff(rubricScore: number, passScore: number): boolean {
  return rubricScore >= passScore;
}

@Injectable()
export class AssessmentService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('mentor-reviews') private readonly reviewQueue: Queue,
  ) {}

  async getOverview() {
    const [briefs, submissions] = await Promise.all([
      this.prisma.projectBrief.findMany({ orderBy: { id: 'asc' } }),
      this.prisma.submission.findMany({ include: { brief: true }, orderBy: { id: 'desc' } }),
    ]);
    return {
      metrics: {
        total_briefs: briefs.length,
        total_submissions: submissions.length,
        signed_off: submissions.filter((s) => s.signedOff).length,
        pending_review: submissions.filter((s) => s.rubricScore === null).length,
      },
      briefs,
      submissions,
    };
  }

  async submitArtifact(dto: { briefId: number; apprenticeName: string; artifactUrl: string }) {
    const existing = await this.prisma.submission.count({
      where: { briefId: dto.briefId, apprenticeName: dto.apprenticeName },
    });
    const sub = await this.prisma.submission.create({
      data: {
        briefId: dto.briefId,
        apprenticeName: dto.apprenticeName,
        version: existing + 1,
        artifactUrl: dto.artifactUrl,
      },
    });
    await this.reviewQueue.add('review-requested', { submissionId: sub.id });
    return sub;
  }

  async scoreSubmission(id: number, rubricScore: number, mentorFeedback: string) {
    const sub = await this.prisma.submission.findUnique({ where: { id }, include: { brief: true } });
    if (!sub) throw new BadRequestException('Submission not found');
    const signedOff = evaluateCompetencySignOff(rubricScore, sub.brief.passScore);
    return this.prisma.submission.update({
      where: { id },
      data: { rubricScore, mentorFeedback, signedOff },
    });
  }
}
