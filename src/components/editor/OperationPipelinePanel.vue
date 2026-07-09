<template>
  <div class="pipeline-panel" data-testid="operation-pipeline">
    <div class="pipeline-heading">
      <h2>Operation pipeline</h2>
      <span>{{ steps.length }} steps</span>
    </div>
    <ol class="pipeline-list">
      <li
        v-for="step in steps"
        :key="step.id"
        class="pipeline-step"
        :data-testid="`pipeline-step-${step.id}`"
      >
        <span class="step-index" />
        <div>
          <strong>{{ step.label }}</strong>
          <small>{{ step.detail }}</small>
        </div>
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import type { OperationPipelineStep } from '../../lib/imageOperations'

defineProps<{
  steps: OperationPipelineStep[]
}>()
</script>

<style scoped>
.pipeline-panel {
  display: grid;
  gap: 10px;
}

.pipeline-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.pipeline-heading h2 {
  margin: 0;
  font-size: 1rem;
}

.pipeline-heading span {
  color: #66737d;
  font-size: 0.78rem;
  font-weight: 700;
}

.pipeline-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pipeline-step {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  padding: 10px;
  background: #f7f9fb;
  border: 1px solid #d8e0e6;
  border-radius: 8px;
}

.step-index {
  width: 18px;
  height: 18px;
  margin-top: 1px;
  background: #176b87;
  border-radius: 50%;
  box-shadow: inset 0 0 0 5px #d9eef4;
}

.pipeline-step strong,
.pipeline-step small {
  display: block;
}

.pipeline-step strong {
  color: #172026;
  font-size: 0.9rem;
}

.pipeline-step small {
  margin-top: 2px;
  color: #5b6770;
  font-size: 0.78rem;
  line-height: 1.35;
}
</style>
