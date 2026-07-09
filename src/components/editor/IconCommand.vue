<template>
  <v-tooltip :text="label">
    <template #activator="{ props }">
      <v-btn
        v-bind="buttonProps(props)"
        :aria-label="label"
        :disabled="disabled"
        :icon="icon"
        variant="text"
        @click="$emit('click')"
      />
    </template>
  </v-tooltip>
</template>

<script setup lang="ts">
import { useAttrs } from 'vue'

defineOptions({
  inheritAttrs: false,
})

withDefaults(
  defineProps<{
    disabled?: boolean
    icon: string
    label: string
  }>(),
  {
    disabled: false,
  },
)

defineEmits<{
  click: []
}>()

const attrs = useAttrs()

function buttonProps(tooltipProps: Record<string, unknown>): Record<string, unknown> {
  return {
    ...tooltipProps,
    ...attrs,
  }
}
</script>
