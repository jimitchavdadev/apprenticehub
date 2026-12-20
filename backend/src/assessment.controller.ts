import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { PrismaService } from './prisma.module';

@Controller('api')
export class AssessmentController {
  constructor(
    private readonly assessment: AssessmentService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('health')
  async health() {
    return { status: 'ok', service: 'apprenticehub-api', submissions: await this.prisma.submission.count() };
  }

  @Get('apprentice/overview')
  overview() {
    return this.assessment.getOverview();
  }

  @Post('apprentice/submissions')
  submit(@Body() body: { briefId: number; apprenticeName: string; artifactUrl: string }) {
    return this.assessment.submitArtifact({
      briefId: Number(body.briefId),
      apprenticeName: body.apprenticeName,
      artifactUrl: body.artifactUrl,
    });
  }

  @Post('apprentice/submissions/:id/assess')
  assess(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { rubricScore: number; mentorFeedback: string },
  ) {
    return this.assessment.scoreSubmission(id, Number(body.rubricScore), body.mentorFeedback);
  }
}
