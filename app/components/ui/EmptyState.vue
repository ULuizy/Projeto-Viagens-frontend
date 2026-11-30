<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{ icon: Component, title: string, text?: string }>()
</script>

<template>
  <div class="animate-rise flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-6 py-12 text-center">
    <div class="relative mb-4">
      <div class="absolute inset-0 scale-150 rounded-full bg-brand-soft opacity-60 blur-xl" aria-hidden="true" />
      <div class="relative flex size-16 items-center justify-center rounded-2xl bg-brand-soft text-brand-soft-fg">
        <component :is="icon" class="size-8" aria-hidden="true" />
      </div>
    </div>
    <h2 class="text-lg font-bold">{{ title }}</h2>
    <p v-if="text" class="mt-1 max-w-sm text-sm text-muted">{{ text }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
  </div>
</template>
