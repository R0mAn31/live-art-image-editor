<template>
  <div class="control-group">
    <div class="section-heading">
      <h2>Crop geometry</h2>
      <v-btn size="small" variant="text" prepend-icon="mdi-crop-free" @click="$emit('clear-crop')">
        Full image
      </v-btn>
    </div>
    <div class="geometry-grid">
      <v-text-field
        v-for="field in fields"
        :key="field.key"
        :data-testid="`crop-${field.key}-input`"
        :label="field.label"
        :model-value="activeCrop[field.key]"
        type="number"
        min="0"
        step="1"
        density="compact"
        variant="outlined"
        hide-details
        suffix="px"
        @update:model-value="updateField(field.key, Number($event))"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import type { CropRect, ImageSize } from '../../lib/imageOperations'

type CropField = keyof CropRect

const props = defineProps<{
  crop: CropRect | null
  naturalSize: ImageSize
}>()

const emit = defineEmits<{
  'clear-crop': []
  'set-crop': [crop: CropRect]
}>()

const fields: { key: CropField; label: string }[] = [
  { key: 'x', label: 'X' },
  { key: 'y', label: 'Y' },
  { key: 'width', label: 'W' },
  { key: 'height', label: 'H' },
]

const activeCrop = computed<CropRect>(() => ({
  x: props.crop?.x ?? 0,
  y: props.crop?.y ?? 0,
  width: props.crop?.width ?? props.naturalSize.width,
  height: props.crop?.height ?? props.naturalSize.height,
}))

function updateField(field: CropField, value: number): void {
  const fallback = activeCrop.value[field]
  emit('set-crop', {
    ...activeCrop.value,
    [field]: Number.isFinite(value) ? Math.round(value) : fallback,
  })
}
</script>

<style scoped>
.control-group {
  display: grid;
  gap: 10px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.section-heading h2 {
  margin: 0;
  font-size: 1rem;
}

.geometry-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

@media (max-width: 720px) {
  .geometry-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
