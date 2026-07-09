<template>
  <div class="history-panel" data-testid="edit-history">
    <div class="section-heading">
      <h2>Edit history</h2>
      <span>{{ items.length }} active</span>
    </div>
    <ol v-if="items.length" class="history-list">
      <li v-for="item in items" :key="item.id" class="history-item">
        <v-icon :icon="item.icon" size="18" />
        <div>
          <strong>{{ item.label }}</strong>
          <small>{{ item.detail }}</small>
        </div>
      </li>
    </ol>
    <p v-else class="muted-copy">No active edits yet. The original source is preserved.</p>
    <div class="history-status">
      <v-chip size="small" :color="canUndo ? 'primary' : undefined" variant="tonal">
        {{ canUndo ? 'Undo ready' : 'Undo empty' }}
      </v-chip>
      <v-chip size="small" :color="canRedo ? 'primary' : undefined" variant="tonal">
        {{ canRedo ? 'Redo ready' : 'Redo empty' }}
      </v-chip>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface EditHistoryItem {
  id: string
  icon: string
  label: string
  detail: string
}

defineProps<{
  canRedo: boolean
  canUndo: boolean
  items: EditHistoryItem[]
}>()
</script>

<style scoped>
.history-panel {
  display: grid;
  gap: 10px;
  padding: 12px;
  background: #f7f9fc;
  border: 1px solid #d8e1ea;
  border-radius: 8px;
}

.section-heading,
.history-status {
  display: flex;
  align-items: center;
}

.section-heading {
  justify-content: space-between;
  gap: 12px;
}

.section-heading h2 {
  margin: 0;
  font-size: 1rem;
}

.section-heading span {
  color: #66737d;
  font-size: 0.78rem;
  font-weight: 700;
}

.history-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.history-item {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: 8px;
  align-items: start;
  color: #1b5ea8;
}

.history-item strong,
.history-item small {
  display: block;
}

.history-item strong {
  color: #172026;
  font-size: 0.9rem;
}

.history-item small,
.muted-copy {
  color: #5b6770;
  font-size: 0.78rem;
  line-height: 1.45;
}

.history-status {
  flex-wrap: wrap;
  gap: 8px;
}
</style>
