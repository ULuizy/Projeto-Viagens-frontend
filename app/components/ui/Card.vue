<script setup lang="ts">
import type { Component } from 'vue'

withDefaults(defineProps<{
  title?: string
  icon?: Component
  as?: string
  padded?: boolean
}>(), { as: 'section', padded: true })
</script>

<template>
  <component :is="as" :class="['rounded-[var(--radius-card)] border border-line/70 bg-surface shadow-card', padded && 'p-5']">
    <header v-if="title || $slots.actions" class="mb-4 flex items-center justify-between gap-2">
      <h2 v-if="title" class="flex items-center gap-2 text-base font-bold">
        <span v-if="icon" class="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-soft-fg">
          <component :is="icon" class="size-4" aria-hidden="true" />
        </span>
        {{ title }}
      </h2>
      <slot name="actions" />
    </header>
    <slot />
  </component>
</template>
