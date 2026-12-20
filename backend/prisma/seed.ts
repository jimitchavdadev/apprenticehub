import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  if ((await prisma.projectBrief.count()) > 0) return;

  const b1 = await prisma.projectBrief.create({
    data: {
      code: 'BRIEF-API-101',
      title: 'Build Idempotent Payment Webhook Handler',
      competency: 'Backend Reliability & Testing',
      passScore: 80,
    },
  });
  await prisma.projectBrief.create({
    data: {
      code: 'BRIEF-SQL-202',
      title: 'Design Multi-Tenant Indexing & RLS Policy',
      competency: 'Database Engineering',
      passScore: 85,
    },
  });

  await prisma.submission.create({
    data: {
      apprenticeName: 'Jordan Lee',
      version: 1,
      artifactUrl: 'minio://portfolios/jordan-api-v1.zip',
      rubricScore: 88,
      mentorFeedback: 'Clean idempotency key constraint and retry tests.',
      signedOff: true,
      briefId: b1.id,
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
