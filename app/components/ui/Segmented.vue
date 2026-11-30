<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue'

/**
 * Escolha única em botões segmentados. Usa rádios nativos: navegação por setas,
 * leitores de tela e formulários funcionam sem JavaScript extra.
 */
defineProps<{
  legend: string
  name: string
  options: { value: T, label: string, icon?: Component }[]
  hideLegend?: boolean
}>()
const model = defineModel<T>({ required: true })
const haptics = useHaptics()
</script>

<template>
  <fieldset>
    <legend :class="hideLegend ? 'sr-only' : 'field-label'">{{ legend }}</legend>
    <div class="flex flex-wrap gap-1 rounded-2xl bg-surface-2 p-1">
      <label
        v-for="option in options"
        :key="option.value"
        class="tap relative flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted transition-colors has-checked:bg-surface has-checked:text-brand has-checked:shadow-card has-focus-visible:outline-2 has-focus-visible:outline-brand"
      >
        <input v-model="model" class="sr-only" type="radio" :name="name" :value="option.value" @change="haptics.tap()">
        <component :is="option.icon" v-if="option.icon" class="size-4" aria-hidden="true" />
        <span class="whitespace-nowrap">{{ option.label }}</span>
      </label>
    </div>
  </fieldset>
</template>
