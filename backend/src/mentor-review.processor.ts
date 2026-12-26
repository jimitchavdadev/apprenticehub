import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from './prisma.module';

@Processor('mentor-reviews')
export class MentorReviewProcessor extends WorkerHost {
  private readonly logger = new Logger(MentorReviewProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<{ submissionId: number }>): Promise<{ processed: boolean; submissionId: number }> {
    const submissionId = Number(job.data?.submissionId);
    if (!Number.isInteger(submissionId)) {
      return { processed: false, submissionId: -1 };
    }
    await this.prisma.submission.updateMany({
      where: { id: submissionId },
      data: { reviewQueued: true },
    });
    this.logger.log(`Processed mentor-review notification for submission #${submissionId}`);
    return { processed: true, submissionId };
  }
}
