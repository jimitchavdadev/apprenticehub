<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import '~/assets/apprentice.css';
import type { ApprenticeOverview } from '~/types/apprentice';

const config = useRuntimeConfig();
const API_URL = config.public.apiUrl;

const data = ref<ApprenticeOverview | null>(null);
const statusMsg = ref('');
const errorMsg = ref('');
const isLoading = ref(false);
const isBusy = ref(false);

const statusFilter = ref<'ALL' | 'PENDING_REVIEW' | 'REVISION_NEEDED' | 'SIGNED_OFF'>('ALL');
const searchQuery = ref('');

const filteredSubmissions = computed(() => {
  if (!data.value) return [];
  const q = searchQuery.value.trim().toLowerCase();
  return data.value.submissions.filter((s) => {
    const st = s.signedOff ? 'SIGNED_OFF' : s.rubricScore !== null ? 'REVISION_NEEDED' : 'PENDING_REVIEW';
    const matchesStatus = statusFilter.value === 'ALL' || st === statusFilter.value;
    const matchesQuery = !q || s.apprenticeName.toLowerCase().includes(q) || s.brief?.code.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
});

async function refresh() {
  isLoading.value = true;
  errorMsg.value = '';
  try {
    const res = await fetch(`${API_URL}/api/apprentice/overview`);
    if (!res.ok) throw new Error(`Failed to fetch overview (${res.status})`);
    data.value = await res.json();
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Unable to reach ApprenticeHub API';
  } finally {
    isLoading.value = false;
  }
}

async function submitPortfolio(payload: { briefId: number; apprenticeName: string; artifactUrl: string }) {
  errorMsg.value = '';
  statusMsg.value = '';
  if (payload.apprenticeName.trim().length < 2) {
    errorMsg.value = 'Apprentice name must be at least 2 characters.';
    return;
  }
  if (!/^(https?:\/\/|minio:\/\/|s3:\/\/|git:\/\/)\S+$/i.test(payload.artifactUrl.trim())) {
    errorMsg.value = 'artifactUrl must use https://, http://, minio://, s3://, or git://';
    return;
  }
  isBusy.value = true;
  try {
    const res = await fetch(`${API_URL}/api/apprentice/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        briefId: payload.briefId,
        apprenticeName: payload.apprenticeName.trim(),
        artifactUrl: payload.artifactUrl.trim(),
      }),
    });
    const body = await res.json();
    if (!res.ok) {
      errorMsg.value = body.message || 'Submission failed.';
      return;
    }
    statusMsg.value = `Submitted v${body.version} for ${body.apprenticeName}.`;
    await refresh();
  } catch {
    errorMsg.value = 'Network error submitting evidence.';
  } finally {
    isBusy.value = false;
  }
}

async function handleAssess(payload: { id: number; rubricScore: number; mentorFeedback: string }) {
  errorMsg.value = '';
  statusMsg.value = '';
  if (payload.mentorFeedback.trim().length < 2) {
    errorMsg.value = 'Mentor feedback must be at least 2 characters.';
    return;
  }
  isBusy.value = true;
  try {
    const res = await fetch(`${API_URL}/api/apprentice/submissions/${payload.id}/assess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rubricScore: payload.rubricScore, mentorFeedback: payload.mentorFeedback.trim() }),
    });
    const body = await res.json();
    if (!res.ok) {
      errorMsg.value = body.message || 'Assessment failed.';
      return;
    }
    statusMsg.value = body.signedOff
      ? `Submission #${payload.id} signed off (${body.rubricScore}/${body.brief?.passScore}).`
      : `Submission #${payload.id} marked for revision (${body.rubricScore}/${body.brief?.passScore}).`;
    await refresh();
  } catch {
    errorMsg.value = 'Network error saving assessment.';
  } finally {
    isBusy.value = false;
  }
}

async function handleDelete(id: number) {
  errorMsg.value = '';
  isBusy.value = true;
  try {
    const res = await fetch(`${API_URL}/api/apprentice/submissions/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      errorMsg.value = 'Failed to delete submission.';
      return;
    }
    statusMsg.value = `Deleted submission #${id}.`;
    await refresh();
  } finally {
    isBusy.value = false;
  }
}

async function createBrief(payload: { code: string; title: string; competency: string; passScore: number }) {
  errorMsg.value = '';
  isBusy.value = true;
  try {
    const res = await fetch(`${API_URL}/api/apprentice/briefs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      errorMsg.value = body.message || 'Failed to create project brief.';
      return;
    }
    statusMsg.value = `Created brief ${body.code}.`;
    await refresh();
  } finally {
    isBusy.value = false;
  }
}

onMounted(refresh);
</script>

<template>
  <div class="hub-shell">
    <main class="hub-main">
      <header class="hub-header">
        <h1>ApprenticeHub</h1>
        <p>Practical Skill Verification, Rubric Scoring &amp; Competency Sign-Off</p>
      </header>

      <div v-if="errorMsg" role="alert" class="banner banner-err">{{ errorMsg }}</div>
      <div v-if="statusMsg" role="status" class="banner banner-ok">{{ statusMsg }}</div>
      <p v-if="isLoading && !data">Loading ApprenticeHub...</p>

      <template v-if="data">
        <section class="metrics-grid">
          <div class="metric-card"><div class="metric-label">Project Briefs</div><div class="metric-value">{{ data.metrics.total_briefs }}</div></div>
          <div class="metric-card"><div class="metric-label">Submissions</div><div class="metric-value">{{ data.metrics.total_submissions }}</div></div>
          <div class="metric-card"><div class="metric-label">Signed Off</div><div class="metric-value" style="color:#34d399;">{{ data.metrics.signed_off }}</div></div>
          <div class="metric-card"><div class="metric-label">Pending Review</div><div class="metric-value" style="color:#fbbf24;">{{ data.metrics.pending_review }}</div></div>
        </section>

        <section class="content-grid">
          <div class="panel-card">
            <div class="toolbar">
              <h2 style="margin:0;font-size:18px;">Evidence Portfolio &amp; Mentor Assessments</h2>
              <div class="filters">
                <input v-model="searchQuery" aria-label="Search submissions" placeholder="Filter apprentice..." class="hub-input" />
                <select v-model="statusFilter" aria-label="Filter status">
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING_REVIEW">Pending Review</option>
                  <option value="REVISION_NEEDED">Revision Needed</option>
                  <option value="SIGNED_OFF">Signed Off</option>
                </select>
              </div>
            </div>
            <p v-if="filteredSubmissions.length === 0" style="color:#94a3b8;">No submissions match the current filter.</p>
            <SubmissionCard
              v-for="s in filteredSubmissions"
              :key="s.id"
              :submission="s"
              :busy="isBusy"
              @assess="handleAssess"
              @remove="handleDelete"
            />
          </div>

          <SubmissionForms :briefs="data.briefs" :busy="isBusy" @submit-portfolio="submitPortfolio" @create-brief="createBrief" />
        </section>
      </template>
    </main>
  </div>
</template>
