<template>
  <div class="control-group">
    <h2>Adjustments</h2>
    <div v-for="control in controls" :key="control.key" class="adjustment-row">
      <v-slider
        :data-testid="`${control.key}-slider`"
        :model-value="adjustments[control.key]"
        :label="control.label"
        :prepend-icon="control.icon"
        color="primary"
        max="200"
        min="0"
        step="1"
        thumb-label
        hide-details
        @update:model-value="$emit('set-adjustment', control.key, Number($event))"
      />
      <v-text-field
        :data-testid="`${control.key}-input`"
        :model-value="adjustments[control.key]"
        type="number"
        min="0"
        max="200"
        step="1"
        density="compact"
        variant="outlined"
        hide-details
        suffix="%"
        @update:model-value="$emit('set-adjustment', control.key, Number($event))"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdjustmentKey, ImageAdjustments } from '../../lib/imageOperations'

defineProps<{
  adjustments: ImageAdjustments
}>()

defineEmits<{
  'set-adjustment': [key: AdjustmentKey, value: number]
}>()

const controls: { key: AdjustmentKey; label: string; icon: string }[] = [
  { key: 'brightness', label: 'Brightness', icon: 'mdi-white-balance-sunny' },
  { key: 'contrast', label: 'Contrast', icon: 'mdi-contrast-circle' },
  { key: 'saturation', label: 'Saturation', icon: 'mdi-palette' },
  { key: 'red', label: 'Red', icon: 'mdi-circle' },
  { key: 'green', label: 'Green', icon: 'mdi-circle' },
  { key: 'blue', label: 'Blue', icon: 'mdi-circle' },
]
</script>

<style scoped>
.control-group {
  display: grid;
  gap: 10px;
}

.control-group h2 {
  font-size: 1rem;
}

.adjustment-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 86px;
  gap: 10px;
  align-items: center;
}

@media (max-width: 720px) {
  .adjustment-row {
    grid-template-columns: 1fr;
  }
}
</style>
