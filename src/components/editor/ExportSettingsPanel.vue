<template>
  <div class="control-group">
    <h2>Export</h2>
    <v-select
      :model-value="settings.format"
      :items="formatItems"
      data-testid="export-format-select"
      item-title="title"
      item-value="value"
      density="comfortable"
      hide-details
      variant="outlined"
      @update:model-value="$emit('update:format', $event)"
    />
    <v-slider
      v-if="settings.format !== 'png'"
      :model-value="Math.round(settings.quality * 100)"
      data-testid="export-quality-slider"
      label="Quality"
      color="primary"
      min="10"
      max="100"
      step="1"
      thumb-label
      hide-details
      @update:model-value="$emit('update:quality', Number($event) / 100)"
    />
  </div>
</template>

<script setup lang="ts">
import type { ExportFormat, ExportSettings } from '../../lib/exportSettings'

defineProps<{
  settings: ExportSettings
}>()

defineEmits<{
  'update:format': [value: ExportFormat]
  'update:quality': [value: number]
}>()

const formatItems: { title: string; value: ExportFormat }[] = [
  { title: 'PNG lossless', value: 'png' },
  { title: 'JPEG', value: 'jpeg' },
  { title: 'WebP', value: 'webp' },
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
</style>
