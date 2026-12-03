<script setup lang="ts">
import { t } from '~/i18n'
/** "O que incluir no seu roteiro?": chips coloridos por categoria (checkboxes nativos). */
import { BedDouble, Bus, Camera, Check, Plane, UtensilsCrossed } from '~/icons'
import type { IncludeOption } from '~/composables/useTripPlanner'

const model = defineModel<IncludeOption[]>({ required: true })
const haptics = useHaptics()

const options = [
  { value: 'plane', label: t('Avião'), icon: Plane, tone: 'bg-brand-soft text-brand-soft-fg', ring: 'has-checked:ring-brand', check: 'bg-brand text-on-brand' },
  { value: 'bus', label: t('Ônibus'), icon: Bus, tone: 'bg-neutral-soft text-neutral-soft-fg', ring: 'has-checked:ring-fg/40', check: 'bg-fg text-surface' },
  { value: 'accommodation', label: t('Hospedagem'), icon: BedDouble, tone: 'bg-purple-soft text-purple-soft-fg', ring: 'has-checked:ring-purple', check: 'bg-purple text-surface' },
  { value: 'restaurant', label: t('Restaurantes'), icon: UtensilsCrossed, tone: 'bg-accent-soft text-accent-soft-fg', ring: 'has-checked:ring-accent', check: 'bg-accent text-surface' },
  { value: 'attraction', label: t('Passeios'), icon: Camera, tone: 'bg-go-soft text-go-soft-fg', ring: 'has-checked:ring-go', check: 'bg-go text-on-go' },
] as const
</script>

<template>
  <fieldset>
    <legend class="mb-3 font-display text-lg font-extrabold">{{ t('O que incluir no seu roteiro?') }}</legend>
    <div class="grid grid-cols-1 gap-2.5 min-[340px]:grid-cols-2">
      <label
        v-for="o in options"
        :key="o.value"
        :class="['tap group relative flex min-h-12 cursor-pointer items-center gap-2 rounded-xl px-3 text-[clamp(0.85rem,3.8vw,0.98rem)] font-semibold ring-2 ring-transparent transition has-focus-visible:outline-2 has-focus-visible:outline-brand',
                 o.tone, o.ring]"
      >
        <input v-model="model" class="sr-only" type="checkbox" :value="o.value" @change="haptics.tap()">
        <component :is="o.icon" class="size-5 shrink-0" aria-hidden="true" />
        <span class="min-w-0 flex-1">{{ o.label }}</span>
        <span :class="['absolute -top-1.5 -right-1 hidden size-5 items-center justify-center rounded-full ring-2 ring-bg group-has-checked:flex', o.check]" aria-hidden="true">
          <Check class="size-3.5" />
        </span>
      </label>
    </div>
  </fieldset>
</template>
