<script setup lang="ts">
import { t } from '~/i18n'
/** Filtros em painel (botão "Filtros" do modelo). Aplica só ao confirmar. */
import type { OfferFilters } from '~/types'

const open = defineModel<boolean>('open', { required: true })
const filters = defineModel<OfferFilters>({ required: true })
const draft = reactive<OfferFilters>({ ...filters.value })
const maxHours = ref<number | ''>('')
const flights = computed(() => filters.value.category === 'transport' && filters.value.kind !== 'bus')
watch(open, (value) => {
  if (!value) return
  Object.assign(draft, { kind: undefined, direction: undefined, max_price: undefined, min_rating: undefined, max_stops: undefined, airline: undefined, max_duration: undefined }, filters.value)
  maxHours.value = draft.max_duration ? Math.round(draft.max_duration / 60) : ''
})

function apply() {
  filters.value = {
    ...filters.value,
    kind: draft.kind || undefined,
    direction: draft.direction || undefined,
    max_price: draft.max_price || undefined,
    min_rating: draft.min_rating || undefined,
    max_stops: draft.max_stops === undefined || draft.max_stops === null ? undefined : Number(draft.max_stops),
    airline: draft.airline?.trim() || undefined,
    max_duration: Number(maxHours.value) > 0 ? Number(maxHours.value) * 60 : undefined,
  }
  open.value = false
}

function clear() {
  filters.value = { category: filters.value.category, sort: filters.value.sort }
  open.value = false
}
</script>

<template>
  <UiSheet v-model="open" :title="t('Filtros')">
    <form class="space-y-4" @submit.prevent="apply">
      <template v-if="filters.category === 'transport'">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="f-direction" class="field-label">{{ t('Trecho') }}</label>
            <select id="f-direction" v-model="draft.direction" class="field-control">
              <option :value="undefined">{{ t('Ida e volta') }}</option>
              <option value="outbound">{{ t('Ida') }}</option>
              <option value="return">{{ t('Volta') }}</option>
            </select>
          </div>
          <div>
            <label for="f-kind" class="field-label">{{ t('Meio') }}</label>
            <select id="f-kind" v-model="draft.kind" class="field-control">
              <option :value="undefined">{{ t('Avião e ônibus') }}</option>
              <option value="flight">{{ t('Avião') }}</option>
              <option value="bus">{{ t('Ônibus') }}</option>
            </select>
          </div>
        </div>
        <div v-if="flights" class="grid grid-cols-2 gap-3">
          <div>
            <label for="f-stops" class="field-label">{{ t('Escalas') }}</label>
            <select id="f-stops" v-model="draft.max_stops" class="field-control">
              <option :value="undefined">{{ t('Qualquer') }}</option>
              <option :value="0">{{ t('Só diretos') }}</option>
              <option :value="1">{{ t('Até 1 escala') }}</option>
              <option :value="2">{{ t('Até 2 escalas') }}</option>
            </select>
          </div>
          <div>
            <label for="f-hours" class="field-label">{{ t('Duração máx. (h)') }}</label>
            <input id="f-hours" v-model="maxHours" type="number" min="1" step="1" inputmode="numeric" class="field-control" :placeholder="t('Sem limite')">
          </div>
          <div class="col-span-2">
            <label for="f-airline" class="field-label">{{ t('Companhia aérea') }}</label>
            <input id="f-airline" v-model="draft.airline" type="text" maxlength="60" class="field-control" :placeholder="t('Qualquer (ex.: LATAM)')">
          </div>
        </div>
      </template>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="f-max" class="field-label">{{ t('Custo máximo (R$)') }}</label>
          <input id="f-max" v-model="draft.max_price" type="number" min="0" step="1" inputmode="decimal" class="field-control" :placeholder="t('Sem limite')">
        </div>
        <div>
          <label for="f-rating" class="field-label">{{ t('Avaliação mínima') }}</label>
          <select id="f-rating" v-model="draft.min_rating" class="field-control">
            <option :value="undefined">{{ t('Qualquer') }}</option>
            <option value="4.5">4,5+</option>
            <option value="4">4,0+</option>
            <option value="3.5">3,5+</option>
          </select>
        </div>
      </div>
      <div class="flex gap-2">
        <UiButton variant="secondary" class="flex-1" @click="clear">{{ t('Limpar') }}</UiButton>
        <UiButton type="submit" class="flex-1">{{ t('Aplicar') }}</UiButton>
      </div>
    </form>
  </UiSheet>
</template>
