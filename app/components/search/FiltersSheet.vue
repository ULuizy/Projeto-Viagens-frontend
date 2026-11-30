<script setup lang="ts">
/** Filtros em painel (botão "Filtros" do modelo). Aplica só ao confirmar. */
import type { OfferFilters } from '~/types'

const open = defineModel<boolean>('open', { required: true })
const filters = defineModel<OfferFilters>({ required: true })
const draft = reactive<OfferFilters>({ ...filters.value })
watch(open, (value) => {
  if (value) Object.assign(draft, { kind: undefined, direction: undefined, max_price: undefined, min_rating: undefined }, filters.value)
})

function apply() {
  filters.value = {
    ...filters.value,
    kind: draft.kind || undefined,
    direction: draft.direction || undefined,
    max_price: draft.max_price || undefined,
    min_rating: draft.min_rating || undefined,
  }
  open.value = false
}

function clear() {
  filters.value = { category: filters.value.category, sort: filters.value.sort }
  open.value = false
}
</script>

<template>
  <UiSheet v-model="open" title="Filtros">
    <form class="space-y-4" @submit.prevent="apply">
      <template v-if="filters.category === 'transport'">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="f-direction" class="field-label">Trecho</label>
            <select id="f-direction" v-model="draft.direction" class="field-control">
              <option :value="undefined">Ida e volta</option>
              <option value="outbound">Ida</option>
              <option value="return">Volta</option>
            </select>
          </div>
          <div>
            <label for="f-kind" class="field-label">Meio</label>
            <select id="f-kind" v-model="draft.kind" class="field-control">
              <option :value="undefined">Avião e ônibus</option>
              <option value="flight">Avião</option>
              <option value="bus">Ônibus</option>
            </select>
          </div>
        </div>
      </template>
      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="f-max" class="field-label">Custo máximo (R$)</label>
          <input id="f-max" v-model="draft.max_price" type="number" min="0" step="1" inputmode="decimal" class="field-control" placeholder="Sem limite">
        </div>
        <div>
          <label for="f-rating" class="field-label">Avaliação mínima</label>
          <select id="f-rating" v-model="draft.min_rating" class="field-control">
            <option :value="undefined">Qualquer</option>
            <option value="4.5">4,5+</option>
            <option value="4">4,0+</option>
            <option value="3.5">3,5+</option>
          </select>
        </div>
      </div>
      <div class="flex gap-2">
        <UiButton variant="secondary" class="flex-1" @click="clear">Limpar</UiButton>
        <UiButton type="submit" class="flex-1">Aplicar</UiButton>
      </div>
    </form>
  </UiSheet>
</template>
