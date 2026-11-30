<script setup lang="ts" generic="T extends string">
import { Check } from '~/icons'
import type { Component } from 'vue'

/** Seleção múltipla em chips (checkboxes nativos, acessíveis por teclado). */
defineProps<{
  legend: string
  options: { value: T, label: string, icon?: Component }[]
  error?: string
}>()
const model = defineModel<T[]>({ required: true })
const haptics = useHaptics()
</script>

<template>
  <fieldset>
    <legend class="field-label">{{ legend }}</legend>
    <div class="flex flex-wrap gap-2">
      <label
        v-for="option in options"
        :key="option.value"
        class="tap group flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-muted transition-colors hover:border-brand/40 has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-soft-fg has-focus-visible:outline-2 has-focus-visible:outline-brand"
      >
        <input v-model="model" class="sr-only" type="checkbox" :value="option.value" @change="haptics.tap()">
        <Check class="hidden size-4 group-has-checked:block" aria-hidden="true" />
        <component :is="option.icon" v-if="option.icon" class="size-4 group-has-checked:hidden" aria-hidden="true" />
        {{ option.label }}
      </label>
    </div>
    <p v-if="error" class="mt-1.5 text-xs font-semibold text-danger">{{ error }}</p>
  </fieldset>
</template>
