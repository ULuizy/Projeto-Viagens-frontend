<script setup lang="ts">
import type { Component } from 'vue'

/** Botão só com ícone: exige `label` (lido por leitores de tela e exibido como dica). */
withDefaults(defineProps<{
  icon: Component
  label: string
  variant?: 'ghost' | 'soft' | 'danger' | 'glass'
  disabled?: boolean
}>(), { variant: 'ghost' })
defineEmits<{ click: [MouseEvent] }>()

const variants = {
  ghost: 'text-muted hover:bg-surface-2 hover:text-fg',
  soft: 'bg-surface-2 text-fg hover:bg-line',
  danger: 'text-danger hover:bg-danger-soft',
  glass: 'bg-white/15 text-white backdrop-blur hover:bg-white/25',
}
const haptics = useHaptics()
</script>

<template>
  <button
    type="button"
    :class="['tap inline-flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40', variants[variant]]"
    :aria-label="label"
    :title="label"
    :disabled="disabled"
    @click="(e) => { haptics.tap(); $emit('click', e) }"
  >
    <component :is="icon" class="size-5" aria-hidden="true" />
  </button>
</template>
