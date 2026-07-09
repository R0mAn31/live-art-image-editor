<template>
  <section
    class="empty-state"
    :class="{ 'empty-state--dragging': isDragging }"
    @dragover.prevent="$emit('dragging', true)"
    @dragleave.prevent="$emit('dragging', false)"
    @drop.prevent="handleDrop"
  >
    <div class="dropzone-icon">
      <v-icon icon="mdi-image-plus-outline" size="42" />
    </div>
    <div class="empty-copy">
      <h2>Drop an image to begin</h2>
      <p>Crop, tune color, replay edits from JSON, and export a print-ready package.</p>
    </div>
    <div class="empty-actions">
      <v-btn color="primary" size="large" prepend-icon="mdi-upload" @click="$emit('choose-image')">
        Choose image
      </v-btn>
      <span>PNG, JPEG, WebP, SVG and browser-supported image formats</span>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  isDragging: boolean
}>()

const emit = defineEmits<{
  'choose-image': []
  dragging: [isDragging: boolean]
  'drop-file': [file: File]
}>()

function handleDrop(event: DragEvent): void {
  emit('dragging', false)
  const file = event.dataTransfer?.files?.[0]

  if (file) {
    emit('drop-file', file)
  }
}
</script>

<style scoped>
.empty-state {
  min-height: 68vh;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 18px;
  padding: 40px 24px;
  text-align: center;
  background: #ffffff;
  border: 1px dashed #aab8c5;
  border-radius: 8px;
  transition:
    background-color 160ms ease,
    border-color 160ms ease;
}

.empty-state--dragging {
  background: #eef6ff;
  border-color: #1b5ea8;
}

.dropzone-icon {
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  color: #1b5ea8;
  background: #eef6ff;
  border: 1px solid #cfe1f7;
  border-radius: 8px;
}

.empty-copy {
  display: grid;
  gap: 8px;
}

.empty-state h2 {
  margin: 0;
  color: #172026;
  font-size: 1.55rem;
  line-height: 1.2;
}

.empty-state p {
  max-width: 520px;
  margin: 0;
  color: #5b6770;
  line-height: 1.55;
}

.empty-actions {
  display: grid;
  gap: 10px;
  justify-items: center;
}

.empty-actions span {
  color: #66737d;
  font-size: 0.82rem;
}
</style>
