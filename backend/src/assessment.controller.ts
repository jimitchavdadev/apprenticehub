import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { parseAssessSubmission, parseCreateBrief, parseCreateSubmission } from './assessment.dto';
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

  @Post('apprentice/briefs')
  createBrief(@Body() body: Record<string, unknown>) {
    return this.assessment.createBrief(parseCreateBrief(body));
  }

  @Post('apprentice/submissions')
  submit(@Body() body: Record<string, unknown>) {
    return this.assessment.submitArtifact(parseCreateSubmission(body));
  }

  @Post('apprentice/submissions/:id/assess')
  assess(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    return this.assessment.scoreSubmission(id, parseAssessSubmission(body));
  }

  @Delete('apprentice/submissions/:id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.assessment.deleteSubmission(id);
  }
}
