import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from './prisma.module';
import type { AssessSubmissionInput, CreateBriefInput, CreateSubmissionInput } from './assessment.dto';

export function evaluateCompetencySignOff(rubricScore: number, passScore: number): boolean {
  return rubricScore >= passScore;
}

@Injectable()
export class AssessmentService {
  private readonly logger = new Logger(AssessmentService.name);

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
        revision_needed: submissions.filter((s) => s.rubricScore !== null && !s.signedOff).length,
      },
      briefs,
      submissions,
    };
  }

  async createBrief(dto: CreateBriefInput) {
    const existing = await this.prisma.projectBrief.findUnique({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException(`Project brief '${dto.code}' already exists`);
    }
    return this.prisma.projectBrief.create({ data: dto });
  }

  async submitArtifact(dto: CreateSubmissionInput) {
    const sub = await this.prisma.$transaction(async (tx) => {
      const brief = await tx.projectBrief.findUnique({ where: { id: dto.briefId } });
      if (!brief) {
        throw new NotFoundException(`Project brief #${dto.briefId} not found`);
      }
      const latest = await tx.submission.findFirst({
        where: { briefId: dto.briefId, apprenticeName: dto.apprenticeName },
        orderBy: { version: 'desc' },
        select: { version: true },
      });
      return tx.submission.create({
        data: {
          briefId: dto.briefId,
          apprenticeName: dto.apprenticeName,
          version: (latest?.version ?? 0) + 1,
          artifactUrl: dto.artifactUrl,
        },
        include: { brief: true },
      });
    });

    try {
      await this.reviewQueue.add('review-requested', { submissionId: sub.id });
    } catch (err) {
      this.logger.warn(`Failed to enqueue BullMQ review job for submission #${sub.id}: ${String(err)}`);
    }
    return sub;
  }

  async scoreSubmission(id: number, dto: AssessSubmissionInput) {
    const sub = await this.prisma.submission.findUnique({ where: { id }, include: { brief: true } });
    if (!sub) throw new NotFoundException('Submission not found');
    const signedOff = evaluateCompetencySignOff(dto.rubricScore, sub.brief.passScore);
    return this.prisma.submission.update({
      where: { id },
      data: {
        rubricScore: dto.rubricScore,
        mentorFeedback: dto.mentorFeedback,
        signedOff,
        assessedAt: new Date(),
      },
      include: { brief: true },
    });
  }

  async deleteSubmission(id: number) {
    const existing = await this.prisma.submission.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Submission not found');
    await this.prisma.submission.delete({ where: { id } });
    return { deleted: true, id };
  }
}
