<template>
  <details class="operations-preview">
    <summary>Operations JSON</summary>
    <pre data-testid="operations-json">{{ json }}</pre>
  </details>
</template>

<script setup lang="ts">
defineProps<{
  json: string
}>()
</script>

<style scoped>
.operations-preview {
  border: 1px solid #d8e0e6;
  border-radius: 8px;
  padding: 12px;
}

.operations-preview summary {
  cursor: pointer;
  font-weight: 700;
}

.operations-preview pre {
  max-height: 240px;
  margin: 12px 0 0;
  overflow: auto;
  color: #25313a;
  font-size: 0.78rem;
  white-space: pre-wrap;
}
</style>
