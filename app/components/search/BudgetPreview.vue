<script setup lang="ts">
/**
 * "Resumo do orçamento (por pessoa)" da aba Resumo: soma as opções em destaque que já
 * têm preço por pessoa conhecido (transporte ida+volta e hospedagem). Alimentação e
 * passeios entram no custo completo ao montar o roteiro — não estimamos médias aqui.
 */
import { BedDouble, Calculator, Plane } from '~/icons'
import type { Offer, Trip } from '~/types'

const props = defineProps<{ trip: Trip, outbound?: Offer, back?: Offer, stay?: Offer }>()
const travelers = computed(() => props.trip.travelers ?? 1)

const rows = computed(() => {
  const list: { icon: typeof Plane, label: string, value: number }[] = []
  const legs = [props.outbound, props.back].filter(o => o?.estimated_total != null) as Offer[]
  if (legs.length) {
    list.push({
      icon: Plane,
      label: `Transporte (${legs[0]!.kind === 'bus' ? 'ônibus' : 'avião'}, ${legs.length === 2 ? 'ida e volta' : 'um trecho'})`,
      value: legs.reduce((sum, o) => sum + Number(o.estimated_total), 0) / travelers.value,
    })
  }
  if (props.stay?.estimated_total != null) {
    list.push({ icon: BedDouble, label: `Hospedagem (${pluralize(props.trip.nights, 'noite')})`, value: Number(props.stay.estimated_total) / travelers.value })
  }
  return list
})
const total = computed(() => rows.value.reduce((sum, r) => sum + r.value, 0))
</script>

<template>
  <section v-if="rows.length" class="rounded-(--radius-card) border border-go/25 bg-go-soft/60 p-4 md:p-5" aria-labelledby="resumo-orcamento">
    <h2 id="resumo-orcamento" class="flex items-center gap-2 font-display text-lg font-extrabold">
      <Calculator class="size-6 text-go" aria-hidden="true" /> Resumo do orçamento <span class="text-sm font-semibold text-muted">(por pessoa)</span>
    </h2>
    <ul class="mt-3 space-y-2 text-sm">
      <li v-for="row in rows" :key="row.label" class="flex items-center gap-2.5">
        <component :is="row.icon" class="size-5 shrink-0 text-go" aria-hidden="true" />
        <span class="flex-1">{{ row.label }}</span>
        <span class="font-semibold tabular-nums">{{ formatMoneyShort(row.value, trip.currency) }}</span>
      </li>
    </ul>
    <div class="mt-3 flex items-center justify-between border-t border-go/25 pt-3">
      <span class="font-display text-lg font-extrabold">Total estimado</span>
      <span class="font-display text-2xl font-extrabold text-go tabular-nums">{{ formatMoneyShort(total, trip.currency) }}</span>
    </div>
    <p class="mt-2 text-xs text-muted">Com as opções em destaque. Alimentação e passeios entram no custo completo ao montar o roteiro.</p>
  </section>
</template>
