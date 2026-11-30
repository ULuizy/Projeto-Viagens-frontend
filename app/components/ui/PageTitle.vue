<script setup lang="ts">
/** Título de página (telas sem hero): título grande, subtítulo e ações à direita. */
defineProps<{ title: string, subtitle?: string }>()
</script>

<template>
  <header class="flex flex-wrap items-end justify-between gap-3">
    <div class="min-w-0">
      <h1 class="font-display text-3xl leading-tight font-extrabold">{{ title }}</h1>
      <p v-if="subtitle" class="mt-1 text-muted">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 gap-2"><slot name="actions" /></div>
  </header>
</template>
