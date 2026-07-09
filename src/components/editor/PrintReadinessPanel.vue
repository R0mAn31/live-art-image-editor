<template>
  <div class="metrics-grid">
    <div class="metric-tile" data-testid="print-output-size">
      <span>Output</span>
      <strong>{{ outputSize.width }} x {{ outputSize.height }} px</strong>
    </div>
    <div class="metric-tile">
      <span>{{ targetDpi }} DPI print size</span>
      <strong>{{ readiness.widthInches }} x {{ readiness.heightInches }} in</strong>
    </div>
    <div class="metric-tile" :class="`metric-tile--${readiness.status}`">
      <span>Readiness</span>
      <strong>{{ readinessLabel }}</strong>
    </div>
  </div>

  <v-text-field
    :model-value="targetDpi"
    label="Target DPI"
    type="number"
    min="72"
    max="600"
    step="1"
    density="compact"
    variant="outlined"
    hide-details
    prepend-inner-icon="mdi-printer"
    @update:model-value="$emit('update:target-dpi', Number($event))"
  />

  <v-alert :type="alertType" variant="tonal" density="compact" class="readiness-alert">
    {{ readiness.message }}
  </v-alert>
</template>

<script setup lang="ts">
import type { ImageSize, PrintReadiness } from '../../lib/imageOperations'

defineProps<{
  alertType: 'success' | 'warning' | 'error'
  outputSize: ImageSize
  readiness: PrintReadiness
  readinessLabel: string
  targetDpi: number
}>()

defineEmits<{
  'update:target-dpi': [value: number]
}>()
</script>

<style scoped>
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.metric-tile {
  display: grid;
  gap: 3px;
  padding: 10px 12px;
  background: #f7f9fb;
  border: 1px solid #d8e0e6;
  border-radius: 8px;
}

.metric-tile span {
  color: #66737d;
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

.metric-tile strong {
  color: #172026;
  font-size: 0.95rem;
}

.metric-tile--excellent,
.metric-tile--good {
  background: #edf8f1;
  border-color: #b9ddc6;
}

.metric-tile--caution {
  background: #fff8e7;
  border-color: #ead59b;
}

.metric-tile--low {
  background: #fff0ef;
  border-color: #e7b8b4;
}

.readiness-alert {
  font-size: 0.86rem;
}
</style>
