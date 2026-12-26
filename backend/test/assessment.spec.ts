import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { parseAssessSubmission, parseCreateBrief, parseCreateSubmission } from '../src/assessment.dto';
import { AssessmentService, evaluateCompetencySignOff } from '../src/assessment.service';

function makeMockPrisma() {
  const briefs = [{ id: 1, code: 'BRIEF-API-101', title: 'Webhook', competency: 'Backend', passScore: 80 }];
  const submissions: any[] = [];
  let nextSubId = 1;

  const prisma: any = {
    projectBrief: {
      findMany: vi.fn(async () => briefs),
      findUnique: vi.fn(async ({ where }: any) => briefs.find((b) => b.id === where.id || b.code === where.code) ?? null),
      create: vi.fn(async ({ data }: any) => {
        const b = { id: briefs.length + 1, ...data };
        briefs.push(b);
        return b;
      }),
    },
    submission: {
      findMany: vi.fn(async () => submissions),
      findFirst: vi.fn(async ({ where }: any) => {
        const matches = submissions.filter((s) => s.briefId === where.briefId && s.apprenticeName === where.apprenticeName);
        return matches.sort((a, b) => b.version - a.version)[0] ?? null;
      }),
      findUnique: vi.fn(async ({ where }: any) => {
        const s = submissions.find((x) => x.id === where.id);
        return s ? { ...s, brief: briefs.find((b) => b.id === s.briefId) } : null;
      }),
      create: vi.fn(async ({ data }: any) => {
        const created = { id: nextSubId++, rubricScore: null, mentorFeedback: null, signedOff: false, ...data };
        submissions.push(created);
        return { ...created, brief: briefs.find((b) => b.id === data.briefId) };
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = submissions.findIndex((x) => x.id === where.id);
        submissions[idx] = { ...submissions[idx], ...data };
        return { ...submissions[idx], brief: briefs.find((b) => b.id === submissions[idx].briefId) };
      }),
      delete: vi.fn(async ({ where }: any) => {
        const idx = submissions.findIndex((x) => x.id === where.id);
        return submissions.splice(idx, 1)[0];
      }),
    },
    $transaction: vi.fn(async (cb: any) => cb(prisma)),
  };
  return prisma;
}

describe('ApprenticeHub Validation & Assessment Service', () => {
  it('evaluates competency sign-off against passScore', () => {
    expect(evaluateCompetencySignOff(85, 80)).toBe(true);
    expect(evaluateCompetencySignOff(72, 80)).toBe(false);
  });

  it('rejects invalid submission, assessment, and brief payloads', () => {
    expect(() => parseCreateSubmission({ briefId: 0, apprenticeName: 'Ab', artifactUrl: 'https://x.io/a' })).toThrow(BadRequestException);
    expect(() => parseCreateSubmission({ briefId: 1, apprenticeName: ' ', artifactUrl: 'https://x.io/a' })).toThrow(BadRequestException);
    expect(() => parseCreateSubmission({ briefId: 1, apprenticeName: 'Taylor', artifactUrl: 'javascript:alert(1)' })).toThrow(BadRequestException);
    expect(() => parseAssessSubmission({ rubricScore: 105, mentorFeedback: 'Too high' })).toThrow(BadRequestException);
    expect(() => parseAssessSubmission({ rubricScore: 75, mentorFeedback: ' ' })).toThrow(BadRequestException);
    expect(() => parseCreateBrief({ code: 'A', title: 'Valid Title', competency: 'Eng', passScore: 80 })).toThrow(BadRequestException);
  });

  it('increments submission version, differentiates revision vs sign-off, and throws 404/409', async () => {
    const prisma = makeMockPrisma();
    const queue = { add: vi.fn(async () => ({ id: 'job-1' })) } as any;
    const service = new AssessmentService(prisma, queue);

    await expect(service.submitArtifact({ briefId: 999, apprenticeName: 'Taylor', artifactUrl: 'https://repo/v1' })).rejects.toThrow(NotFoundException);
    await expect(service.scoreSubmission(999, { rubricScore: 85, mentorFeedback: 'Nice' })).rejects.toThrow(NotFoundException);
    await expect(service.createBrief({ code: 'BRIEF-API-101', title: 'Dup', competency: 'BE', passScore: 80 })).rejects.toThrow(ConflictException);

    const v1 = await service.submitArtifact({ briefId: 1, apprenticeName: 'Taylor', artifactUrl: 'https://repo/v1' });
    const v2 = await service.submitArtifact({ briefId: 1, apprenticeName: 'Taylor', artifactUrl: 'https://repo/v2' });
    expect(v1.version).toBe(1);
    expect(v2.version).toBe(2);
    expect(queue.add).toHaveBeenCalledTimes(2);

    const failed = await service.scoreSubmission(v1.id, { rubricScore: 65, mentorFeedback: 'Add retry tests' });
    expect(failed.signedOff).toBe(false);
    const passed = await service.scoreSubmission(v1.id, { rubricScore: 90, mentorFeedback: 'All tests pass' });
    expect(passed.signedOff).toBe(true);

    const overview = await service.getOverview();
    expect(overview.metrics.signed_off).toBe(1);
    expect(overview.metrics.pending_review).toBe(1);
  });
});
