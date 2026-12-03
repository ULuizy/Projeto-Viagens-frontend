<script setup lang="ts">
import { t } from '~/i18n'
import { Minus, Plus } from '~/icons'

const props = withDefaults(defineProps<{ id: string, label: string, min?: number, max?: number, unit?: string }>(), {
  min: 1,
  max: 20,
  unit: '',
})
const model = defineModel<number>({ required: true })

function change(delta: number) {
  model.value = Math.min(props.max, Math.max(props.min, (model.value || props.min) + delta))
}
</script>

<template>
  <div>
    <label :for="id" class="field-label">{{ label }}</label>
    <div class="flex items-center gap-2">
      <UiIconButton :icon="Minus" variant="soft" :label="t('Diminuir {a}', { a: label.toLowerCase() })" :disabled="model <= min" @click="change(-1)" />
      <div class="relative flex-1">
        <input
          :id="id"
          v-model.number="model"
          type="number"
          inputmode="numeric"
          :min="min"
          :max="max"
          class="field-control text-center text-lg font-bold tabular-nums"
        >
        <span v-if="unit" class="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">{{ unit }}</span>
      </div>
      <UiIconButton :icon="Plus" variant="soft" :label="t('Aumentar {a}', { a: label.toLowerCase() })" :disabled="model >= max" @click="change(1)" />
    </div>
  </div>
</template>
