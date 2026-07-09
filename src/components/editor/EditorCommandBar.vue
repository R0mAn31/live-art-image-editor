<template>
  <div class="command-bar" aria-label="Editor actions">
    <div class="asset-summary">
      <strong data-testid="loaded-file-name">{{ fileName }}</strong>
      <span>{{ sourceSize.width }} x {{ sourceSize.height }} px source</span>
      <span data-testid="output-size">{{ outputSize.width }} x {{ outputSize.height }} px output</span>
    </div>

    <div class="command-groups">
      <div class="command-group" aria-label="File actions">
        <IconCommand icon="mdi-tray-arrow-up" label="Replace image" @click="$emit('replace-image')" />
        <IconCommand icon="mdi-code-json" label="Import operations JSON" @click="$emit('import-json')" />
      </div>

      <div class="command-group" aria-label="History actions">
        <IconCommand
          data-testid="undo-button"
          icon="mdi-undo"
          label="Undo"
          :disabled="!canUndo"
          @click="$emit('undo')"
        />
        <IconCommand
          data-testid="redo-button"
          icon="mdi-redo"
          label="Redo"
          :disabled="!canRedo"
          @click="$emit('redo')"
        />
        <IconCommand
          data-testid="reset-edits-button"
          icon="mdi-restore"
          label="Reset edits"
          :disabled="!hasEdits"
          @click="$emit('reset-edits')"
        />
        <IconCommand icon="mdi-delete-outline" label="Clear image" @click="$emit('clear-image')" />
      </div>

      <div class="command-group" aria-label="Export actions">
        <IconCommand icon="mdi-download" label="Export rendered image" @click="$emit('export-image')" />
        <IconCommand icon="mdi-file-code-outline" label="Export operations JSON" @click="$emit('export-json')" />
        <IconCommand icon="mdi-package-variant-closed" label="Export package" @click="$emit('export-package')" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ImageSize } from '../../lib/imageOperations'
import IconCommand from './IconCommand.vue'

defineProps<{
  canRedo: boolean
  canUndo: boolean
  fileName: string
  hasEdits: boolean
  outputSize: ImageSize
  sourceSize: ImageSize
}>()

defineEmits<{
  'clear-image': []
  'export-image': []
  'export-json': []
  'export-package': []
  'import-json': []
  redo: []
  'replace-image': []
  'reset-edits': []
  undo: []
}>()
</script>

<style scoped>
.command-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 64px;
  padding: 10px 12px 10px 14px;
  background: #ffffff;
  border: 1px solid #d8e1ea;
  border-radius: 8px;
}

.asset-summary {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.asset-summary strong,
.asset-summary span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.asset-summary strong {
  color: #172026;
  font-size: 0.95rem;
}

.asset-summary span {
  color: #5b6770;
  font-size: 0.8rem;
}

.command-groups {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.command-group {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  background: #f6f8fb;
  border: 1px solid #e1e7ee;
  border-radius: 8px;
}

@media (max-width: 720px) {
  .command-bar {
    align-items: stretch;
    flex-direction: column;
  }

  .command-groups {
    justify-content: flex-start;
  }

  .command-group {
    flex: 1 1 auto;
    justify-content: center;
  }
}
</style>
