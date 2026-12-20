<script setup lang="ts">
import { onMounted, ref } from 'vue';

const API_URL = 'http://127.0.0.1:14505';

interface Overview {
  metrics: {
    total_briefs: number;
    total_submissions: number;
    signed_off: number;
    pending_review: number;
  };
  briefs: Array<{ id: number; code: string; title: string; competency: string; passScore: number }>;
  submissions: Array<{
    id: number;
    apprenticeName: string;
    version: number;
    artifactUrl: string;
    rubricScore: number | null;
    mentorFeedback: string | null;
    signedOff: boolean;
    brief: { code: string; title: string; passScore: number };
  }>;
}

const data = ref<Overview | null>(null);
const statusMsg = ref('');
const briefId = ref(1);
const apprenticeName = ref('Taylor Brooks');
const artifactUrl = ref('minio://portfolios/taylor-webhook-v1.zip');

async function refresh() {
  const res = await fetch(`${API_URL}/api/apprentice/overview`);
  data.value = await res.json();
}

async function submitPortfolio() {
  const res = await fetch(`${API_URL}/api/apprentice/submissions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      briefId: Number(briefId.value),
      apprenticeName: apprenticeName.value,
      artifactUrl: artifactUrl.value,
    }),
  });
  if (res.ok) {
    const body = await res.json();
    statusMsg.value = `Submitted v${body.version} for ${apprenticeName.value}.`;
    await refresh();
  }
}

async function scoreAndSignOff(id: number) {
  const res = await fetch(`${API_URL}/api/apprentice/submissions/${id}/assess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rubricScore: 92, mentorFeedback: 'Verified production-grade test coverage.' }),
  });
  if (res.ok) {
    statusMsg.value = `Submission #${id} assessed & signed off.`;
    await refresh();
  }
}

onMounted(refresh);
</script>

<template>
  <div style="min-height:100vh;background:#090d16;color:#e2e8f0;font-family:Inter,system-ui,sans-serif;">
    <main style="max-width:1200px;margin:0 auto;padding:24px;">
      <header style="margin-bottom:24px;">
        <h1 style="margin:0;color:#f472b6;font-size:28px;">ApprenticeHub</h1>
        <p style="margin:4px 0 0;color:#94a3b8;">Practical Skill Verification, Rubric Scoring &amp; Competency Sign-Off</p>
      </header>

      <div v-if="statusMsg" style="padding:12px;background:#1e293b;border-left:4px solid #f472b6;border-radius:6px;margin-bottom:16px;">
        {{ statusMsg }}
      </div>

      <template v-if="data">
        <section style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px;">
          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <div style="color:#94a3b8;font-size:13px;">Project Briefs</div>
            <div style="font-size:26px;font-weight:700;">{{ data.metrics.total_briefs }}</div>
          </div>
          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <div style="color:#94a3b8;font-size:13px;">Submissions</div>
            <div style="font-size:26px;font-weight:700;">{{ data.metrics.total_submissions }}</div>
          </div>
          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <div style="color:#94a3b8;font-size:13px;">Signed Off</div>
            <div style="font-size:26px;font-weight:700;color:#34d399;">{{ data.metrics.signed_off }}</div>
          </div>
          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <div style="color:#94a3b8;font-size:13px;">Pending Review</div>
            <div style="font-size:26px;font-weight:700;color:#fbbf24;">{{ data.metrics.pending_review }}</div>
          </div>
        </section>

        <section style="display:grid;grid-template-columns:1.7fr 1fr;gap:20px;">
          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <h2 style="margin:0 0 12px;font-size:18px;">Evidence Portfolio &amp; Mentor Assessments</h2>
            <div v-for="s in data.submissions" :key="s.id" style="background:#1e293b;padding:12px;border-radius:8px;margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;">
                <strong>{{ s.apprenticeName }} — {{ s.brief?.code }} (v{{ s.version }})</strong>
                <span :style="{ color: s.signedOff ? '#34d399' : '#fbbf24', fontWeight: 700 }">
                  {{ s.signedOff ? 'SIGNED_OFF' : 'PENDING_REVIEW' }}
                </span>
              </div>
              <div style="font-size:13px;color:#94a3b8;margin:4px 0;">
                Artifact: {{ s.artifactUrl }} • Score: {{ s.rubricScore ?? 'Unscored' }}/{{ s.brief?.passScore }}
              </div>
              <button v-if="s.rubricScore === null" @click="scoreAndSignOff(s.id)" style="padding:6px 12px;border-radius:6px;border:none;background:#10b981;color:#052e16;font-weight:700;cursor:pointer;">
                Score 92 &amp; Sign Off
              </button>
            </div>
          </div>

          <div style="background:#111827;padding:16px;border-radius:12px;border:1px solid #1f2937;">
            <h2 style="margin:0 0 12px;font-size:18px;">Submit Assignment</h2>
            <form @submit.prevent="submitPortfolio" style="display:flex;flex-direction:column;gap:10px;">
              <select v-model="briefId" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;">
                <option v-for="b in data.briefs" :key="b.id" :value="b.id">{{ b.code }}: {{ b.title }}</option>
              </select>
              <input v-model="apprenticeName" placeholder="Apprentice Name" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
              <input v-model="artifactUrl" placeholder="Artifact URL" style="padding:8px;border-radius:6px;background:#1e293b;color:white;border:1px solid #334155;" />
              <button type="submit" style="padding:10px;border-radius:8px;border:none;background:#f472b6;color:#0f172a;font-weight:700;cursor:pointer;">
                Submit Evidence
              </button>
            </form>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>
