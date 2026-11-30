<script setup lang="ts">
/** Linha de campo do planejador: ícone azul, rótulo pequeno, valor e seta (como no modelo). */
import { ChevronDown } from '~/icons'
import type { Component } from 'vue'

defineProps<{ icon: Component, label: string, value?: string, placeholder?: string, as?: 'button' | 'label', for?: string, chevron?: boolean }>()
defineEmits<{ click: [] }>()
</script>

<template>
  <component
    :is="as ?? 'button'"
    :type="as === 'label' ? undefined : 'button'"
    :for="as === 'label' ? $props.for : undefined"
    class="tap flex min-h-[3.75rem] w-full items-center gap-3 rounded-(--radius-field) border border-line bg-surface px-3.5 text-left transition-colors hover:border-brand/50 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15"
    @click="$emit('click')"
  >
    <component :is="icon" class="size-6 shrink-0 text-brand" aria-hidden="true" />
    <span class="min-w-0 flex-1">
      <span class="block text-[0.8rem] leading-tight font-semibold text-muted">{{ label }}</span>
      <slot>
        <span :class="['block truncate text-[0.98rem] leading-snug', value ? 'font-semibold text-fg' : 'text-muted/80']">{{ value || placeholder }}</span>
      </slot>
    </span>
    <ChevronDown v-if="chevron !== false" class="size-5 shrink-0 text-muted" aria-hidden="true" />
  </component>
</template>
