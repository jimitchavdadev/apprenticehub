import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { PrismaModule } from './prisma.module';
import { AssessmentController } from './assessment.controller';
import { AssessmentService } from './assessment.service';
import { MentorReviewProcessor } from './mentor-review.processor';

@Module({
  imports: [
    PrismaModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: Number(process.env.REDIS_PORT || 16805),
      },
    }),
    BullModule.registerQueue({ name: 'mentor-reviews' }),
  ],
  controllers: [AssessmentController],
  providers: [AssessmentService, MentorReviewProcessor],
})
export class AppModule {}
