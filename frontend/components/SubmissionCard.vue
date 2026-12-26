<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { SubmissionItem } from '~/types/apprentice';

const props = defineProps<{ submission: SubmissionItem; busy: boolean }>();
const emit = defineEmits<{
  assess: [payload: { id: number; rubricScore: number; mentorFeedback: string }];
  remove: [id: number];
}>();

const score = ref<number>(props.submission.rubricScore ?? 90);
const feedback = ref<string>(props.submission.mentorFeedback ?? '');

watch(
  () => props.submission,
  (sub) => {
    score.value = sub.rubricScore ?? 90;
    feedback.value = sub.mentorFeedback ?? '';
  },
);

const statusLabel = computed(() => {
  if (props.submission.signedOff) return 'SIGNED_OFF';
  if (props.submission.rubricScore !== null) return 'REVISION_NEEDED';
  return 'PENDING_REVIEW';
});

const statusColor = computed(() => {
  if (props.submission.signedOff) return '#34d399';
  if (props.submission.rubricScore !== null) return '#f87171';
  return '#fbbf24';
});

function submitAssessment() {
  emit('assess', {
    id: props.submission.id,
    rubricScore: Number(score.value),
    mentorFeedback: feedback.value,
  });
}
</script>

<template>
  <article class="sub-card">
    <div class="sub-top">
      <strong>{{ submission.apprenticeName }} — {{ submission.brief?.code }} (v{{ submission.version }})</strong>
      <span :style="{ color: statusColor, fontWeight: 700, fontSize: '13px' }">{{ statusLabel }}</span>
    </div>
    <div class="sub-meta">
      Artifact: {{ submission.artifactUrl }} · Score: {{ submission.rubricScore ?? 'Unscored' }}/{{ submission.brief?.passScore }}
    </div>
    <div v-if="submission.mentorFeedback" class="feedback-line">
      Mentor Feedback: {{ submission.mentorFeedback }}
    </div>

    <div class="assess-form">
      <template v-if="!submission.signedOff">
        <input
          v-model.number="score"
          type="number"
          min="0"
          max="100"
          :aria-label="`Rubric score for submission ${submission.id}`"
          class="hub-input score-input"
        />
        <input
          v-model="feedback"
          type="text"
          placeholder="Mentor rubric feedback..."
          :aria-label="`Mentor feedback for submission ${submission.id}`"
          class="hub-input feedback-input"
        />
        <button type="button" :disabled="busy" class="btn-green" @click="submitAssessment">
          Submit Assessment
        </button>
      </template>
      <button type="button" :disabled="busy" class="btn-danger" @click="emit('remove', submission.id)">
        Delete
      </button>
    </div>
  </article>
</template>
