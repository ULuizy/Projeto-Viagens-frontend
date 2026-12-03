<script setup lang="ts">
/**
 * Onde comprar o voo escolhido: vendedores, preço total e link direto. Consultado sob demanda (custa uma chamada).
 * Os links vencem em 30 minutos; o TripRoteiro não vende, a compra termina no site do vendedor.
 */
import { ExternalLink } from '~/icons'
import type { FlightOptions, Offer } from '~/types'

const props = defineProps<{ offer: Offer }>()
const api = useApi()
const result = ref<FlightOptions | null>(null)
const { run: load, pending, error } = useAction(async () => {
  const id = props.offer.id
  const response = await api.search.flightOptions(id)
  if (id === props.offer.id) result.value = response
})
watch(() => props.offer.id, () => {
  result.value = null
  error.value = null
})
</script>

<template>
  <section class="space-y-3" aria-label="Onde comprar este voo">
    <h3 class="font-display text-lg font-extrabold">Comprar este voo</h3>
    <UiButton v-if="!result" variant="go" block :loading="pending" @click="load()">Ver onde comprar</UiButton>
    <p v-if="error" class="text-sm text-danger" role="alert">{{ error.message }}</p>
    <template v-if="result">
      <p v-if="!result.options.length" class="text-sm text-muted">A fonte não informou vendedores com link direto para este voo.</p>
      <ul v-else class="divide-y divide-line overflow-hidden rounded-2xl border border-line">
        <li v-for="(option, i) in result.options" :key="i" class="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
          <div class="min-w-0 flex-1">
            <p class="font-semibold">{{ option.seller }}</p>
            <p class="text-xs text-muted">{{ option.is_airline ? 'Companhia aérea' : 'Agência' }}<template v-if="option.title"> · {{ option.title }}</template></p>
          </div>
          <p class="text-right">
            <UiMoney :value="option.total_price" :currency="offer.currency" unknown-label="Preço no site" class="font-display text-lg font-extrabold" />
            <span v-if="option.total_price" class="block text-[0.7rem] leading-tight text-muted">{{ pluralize(result.passengers, 'adulto') }}, este trecho</span>
          </p>
          <UiButton :to="option.url" variant="secondary" size="sm" target="_blank" rel="noopener noreferrer nofollow" :icon-right="ExternalLink">Comprar</UiButton>
        </li>
      </ul>
      <p class="text-xs text-muted">Consultado em {{ formatDateTime(result.retrieved_at) }}. Os links valem por 30 minutos; confira voo, bagagem e preço final no vendedor.</p>
    </template>
  </section>
</template>
