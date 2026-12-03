<script setup lang="ts">
import { t } from '~/i18n'
import { CalendarPlus } from '~/icons'
import type { Itinerary } from '~/types'

/** Conteúdo do painel "Adicionar ao roteiro": escolha do roteiro e do dia em botões grandes. */
const props = defineProps<{ itineraries: Itinerary[], pending?: boolean }>()
const emit = defineEmits<{ add: [itineraryId: number, dayId: number] }>()

const itineraryId = ref(props.itineraries[0]?.id)
const itinerary = computed(() => props.itineraries.find(it => it.id === itineraryId.value))
const dayId = ref(itinerary.value?.days[0]?.id)
watch(itinerary, it => (dayId.value = it?.days[0]?.id))

function add() {
  if (itineraryId.value && dayId.value) emit('add', itineraryId.value, dayId.value)
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="add">
    <div v-if="itineraries.length > 1">
      <label for="add-itinerary" class="field-label">{{ t('Roteiro') }}</label>
      <select id="add-itinerary" v-model="itineraryId" class="field-control">
        <option v-for="it in itineraries" :key="it.id" :value="it.id">{{ it.name }}</option>
      </select>
    </div>
    <fieldset v-if="itinerary">
      <legend class="field-label">{{ t('Em qual dia?') }}</legend>
      <div class="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <label
          v-for="day in itinerary.days"
          :key="day.id"
          class="tap flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-2xl border border-line bg-surface text-sm has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-soft-fg has-focus-visible:outline-2 has-focus-visible:outline-brand"
        >
          <input v-model="dayId" class="sr-only" type="radio" name="add-day" :value="day.id">
          <span class="font-extrabold">{{ t('Dia {a}', { a: day.number }) }}</span>
          <span class="text-xs opacity-80">{{ formatDate(day.date).slice(0, 5) }}</span>
        </label>
      </div>
    </fieldset>
    <UiButton type="submit" size="lg" block :loading="pending" :icon="CalendarPlus">{{ t('Adicionar ao roteiro') }}</UiButton>
  </form>
</template>
