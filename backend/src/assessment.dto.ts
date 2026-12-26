import { BadRequestException } from '@nestjs/common';

const ALLOWED_URL_PATTERN = /^(https?:\/\/|minio:\/\/|s3:\/\/|git:\/\/)\S+$/i;

export interface CreateSubmissionInput {
  briefId: number;
  apprenticeName: string;
  artifactUrl: string;
}

export interface AssessSubmissionInput {
  rubricScore: number;
  mentorFeedback: string;
}

export interface CreateBriefInput {
  code: string;
  title: string;
  competency: string;
  passScore: number;
}

export function parseCreateSubmission(body: Record<string, unknown>): CreateSubmissionInput {
  const briefId = Number(body?.briefId);
  if (!Number.isInteger(briefId) || briefId <= 0) {
    throw new BadRequestException('briefId must be a positive integer');
  }
  const apprenticeName = typeof body?.apprenticeName === 'string' ? body.apprenticeName.trim() : '';
  if (apprenticeName.length < 2 || apprenticeName.length > 80) {
    throw new BadRequestException('apprenticeName must be between 2 and 80 characters');
  }
  const artifactUrl = typeof body?.artifactUrl === 'string' ? body.artifactUrl.trim() : '';
  if (artifactUrl.length < 8 || artifactUrl.length > 300 || !ALLOWED_URL_PATTERN.test(artifactUrl)) {
    throw new BadRequestException('artifactUrl must use https://, http://, minio://, s3://, or git://');
  }
  return { briefId, apprenticeName, artifactUrl };
}

export function parseAssessSubmission(body: Record<string, unknown>): AssessSubmissionInput {
  const rubricScore = Number(body?.rubricScore);
  if (!Number.isInteger(rubricScore) || rubricScore < 0 || rubricScore > 100) {
    throw new BadRequestException('rubricScore must be an integer between 0 and 100');
  }
  const mentorFeedback = typeof body?.mentorFeedback === 'string' ? body.mentorFeedback.trim() : '';
  if (mentorFeedback.length < 2 || mentorFeedback.length > 500) {
    throw new BadRequestException('mentorFeedback must be between 2 and 500 characters');
  }
  return { rubricScore, mentorFeedback };
}

export function parseCreateBrief(body: Record<string, unknown>): CreateBriefInput {
  const code = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const competency = typeof body?.competency === 'string' ? body.competency.trim() : '';
  const passScore = body?.passScore === undefined ? 80 : Number(body.passScore);
  if (code.length < 3 || code.length > 32) {
    throw new BadRequestException('code must be between 3 and 32 characters');
  }
  if (title.length < 3 || title.length > 140) {
    throw new BadRequestException('title must be between 3 and 140 characters');
  }
  if (competency.length < 2 || competency.length > 80) {
    throw new BadRequestException('competency must be between 2 and 80 characters');
  }
  if (!Number.isInteger(passScore) || passScore < 1 || passScore > 100) {
    throw new BadRequestException('passScore must be an integer between 1 and 100');
  }
  return { code, title, competency, passScore };
}
