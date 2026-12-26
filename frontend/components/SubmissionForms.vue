<script setup lang="ts">
import { ref } from 'vue';
import type { ProjectBrief } from '~/types/apprentice';

const props = defineProps<{ briefs: ProjectBrief[]; busy: boolean }>();
const emit = defineEmits<{
  submitPortfolio: [payload: { briefId: number; apprenticeName: string; artifactUrl: string }];
  createBrief: [payload: { code: string; title: string; competency: string; passScore: number }];
}>();

const briefId = ref(props.briefs[0]?.id ?? 1);
const apprenticeName = ref('Taylor Brooks');
const artifactUrl = ref('minio://portfolios/taylor-webhook-v1.zip');

const showBriefForm = ref(false);
const briefCode = ref('');
const briefTitle = ref('');
const briefCompetency = ref('');
const briefPassScore = ref(80);

function onSubmitPortfolio() {
  emit('submitPortfolio', {
    briefId: Number(briefId.value),
    apprenticeName: apprenticeName.value,
    artifactUrl: artifactUrl.value,
  });
}

function onCreateBrief() {
  emit('createBrief', {
    code: briefCode.value,
    title: briefTitle.value,
    competency: briefCompetency.value,
    passScore: Number(briefPassScore.value),
  });
  briefCode.value = '';
  briefTitle.value = '';
  briefCompetency.value = '';
  showBriefForm.value = false;
}
</script>

<template>
  <div class="panel-card">
    <div class="toolbar">
      <h2 style="margin:0;font-size:18px;">Submit Assignment</h2>
      <button type="button" class="btn-ghost" @click="showBriefForm = !showBriefForm">
        {{ showBriefForm ? 'Hide New Brief' : '+ New Brief' }}
      </button>
    </div>

    <form class="stack-form" @submit.prevent="onSubmitPortfolio">
      <label for="brief-select">Project Brief
        <select id="brief-select" v-model="briefId">
          <option v-for="b in briefs" :key="b.id" :value="b.id">{{ b.code }}: {{ b.title }}</option>
        </select>
      </label>
      <label for="apprentice-name">Apprentice Name
        <input id="apprentice-name" v-model="apprenticeName" class="hub-input" placeholder="Apprentice Name" required minlength="2" />
      </label>
      <label for="artifact-url">Artifact URL
        <input id="artifact-url" v-model="artifactUrl" class="hub-input" placeholder="https://... or minio://..." required />
      </label>
      <button type="submit" :disabled="busy" class="btn-pink">Submit Evidence</button>
    </form>

    <form v-if="showBriefForm" class="stack-form" style="margin-top:16px;padding-top:14px;border-top:1px solid #1f2937;" @submit.prevent="onCreateBrief">
      <h3 style="margin:0;font-size:15px;">Create Project Brief</h3>
      <input v-model="briefCode" aria-label="Brief code" placeholder="Code (e.g. BRIEF-SEC-301)" class="hub-input" required />
      <input v-model="briefTitle" aria-label="Brief title" placeholder="Brief Title" class="hub-input" required />
      <input v-model="briefCompetency" aria-label="Competency" placeholder="Competency Area" class="hub-input" required />
      <input v-model.number="briefPassScore" aria-label="Pass score" type="number" min="1" max="100" class="hub-input" required />
      <button type="submit" :disabled="busy" class="btn-green">Save Brief</button>
    </form>
  </div>
</template>
