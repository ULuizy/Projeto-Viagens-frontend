<script setup lang="ts" generic="T extends string">
/**
 * Filtros em chips com rolagem horizontal no celular (seleção única).
 * Navegação por teclado: setas movem a seleção (radiogroup).
 */
import type { Component } from 'vue'

defineProps<{ legend: string, options: { value: T, label: string, icon?: Component }[] }>()
const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="relative -mx-4 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:px-0" role="radiogroup" :aria-label="legend">
    <div class="flex w-max gap-2 md:w-auto md:flex-wrap">
      <label
        v-for="option in options"
        :key="option.value"
        class="tap flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold text-fg shadow-card transition-colors hover:border-brand/40 has-checked:border-brand has-checked:bg-brand has-checked:text-on-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
      >
        <input v-model="model" class="sr-only" type="radio" :name="legend" :value="option.value">
        <component :is="option.icon" v-if="option.icon" class="size-4" aria-hidden="true" />
        {{ option.label }}
      </label>
    </div>
  </div>
</template>
