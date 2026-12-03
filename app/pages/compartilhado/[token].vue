<script setup lang="ts">
import { t } from '~/i18n'
/** Roteiro compartilhado por link: público, só leitura, sem dados pessoais e fora dos buscadores. */
import { CalendarDays, Coins, MapPin, WandSparkles } from '~/icons'

useSeoMeta({ title: t('Roteiro compartilhado'), robots: 'noindex, nofollow' })

const api = useApi()
const route = useRoute()
const token = String(route.params.token)
const signedIn = useSignedIn()
const { data, pending, error, refresh } = useAsyncData(`shared-${token}`, () => api.itineraries.shared(token), { server: false })
const startLink = computed(() => (signedIn.value ? '/viagens/nova' : '/cadastro'))
</script>

<template>
  <UiAsyncState :pending="pending || (!data && !error)" :error="error" skeleton="detail" @retry="refresh">
    <div v-if="data" class="mx-auto max-w-2xl space-y-4">
      <header>
        <h1 class="font-display text-3xl font-extrabold">{{ data.name }}</h1>
        <p class="flex items-center gap-1.5 text-muted"><CalendarDays class="size-4" aria-hidden="true" /> {{ data.destination }} • {{ formatDateRange(data.start_date, data.end_date) }} • {{ pluralize(data.travelers, t('pessoa')) }}</p>
      </header>

      <div class="rounded-(--radius-card) border border-brand/15 bg-brand-soft p-4">
        <p class="flex items-center gap-2 font-display font-extrabold text-brand-soft-fg"><Coins class="size-5" aria-hidden="true" /> {{ t('Custo estimado') }}</p>
        <p class="font-display text-3xl font-extrabold">{{ formatMoneyShort(data.total, data.currency) }}</p>
        <p class="text-sm text-muted">{{ t('Por pessoa: {a}', { a: formatMoneyShort(data.per_person, data.currency) }) }}</p>
        <p v-if="data.unknown_items" class="text-sm text-muted">{{ t('{a} sem preço conhecido fora do total.', { a: pluralize(data.unknown_items, t('item')) }) }}</p>
        <p v-if="data.demo_items" class="text-sm font-semibold text-warning">{{ t('Contém dados de demonstração (fictícios).') }}</p>
      </div>

      <section v-for="day in data.days" :key="day.number" class="card p-4">
        <h2 class="font-display text-lg font-extrabold">{{ t('Dia {a} · {b}', { a: day.number, b: formatShortDay(day.date) }) }}</h2>
        <p v-if="!day.items.length" class="mt-1 text-sm text-muted">{{ t('Dia livre.') }}</p>
        <ul v-else class="mt-2 divide-y divide-line">
          <li v-for="(item, i) in day.items" :key="i" class="flex gap-3 py-2.5">
            <span class="w-12 shrink-0 text-sm font-bold tabular-nums">{{ item.start_time ? formatTime(item.start_time) : '—' }}</span>
            <div class="min-w-0 flex-1">
              <p class="font-semibold">{{ item.title }}</p>
              <p v-if="item.address" class="flex items-center gap-1 text-xs text-muted"><MapPin class="size-3 shrink-0" aria-hidden="true" /> {{ item.address }}</p>
              <p class="text-xs text-muted">{{ t('{a} · consultado em {b}', { a: item.source, b: formatDateTime(item.retrieved_at) }) }}<template v-if="item.data_kind === 'demo'"> {{ t('· demonstração') }}</template><template v-else-if="item.data_kind === 'estimate'"> {{ t('· estimativa') }}</template></p>
            </div>
            <UiMoney :value="item.cost" :currency="data.currency" :unknown-label="t('Sem preço')" class="shrink-0 text-sm font-bold" />
          </li>
        </ul>
      </section>

      <div class="rounded-(--radius-card) border border-go/25 bg-go-soft/60 p-5 text-center">
        <p class="font-display text-xl font-extrabold">{{ t('Quer planejar a sua viagem assim?') }}</p>
        <p class="text-sm text-muted">{{ t('Compare opções, monte o roteiro e acompanhe o orçamento de graça.') }}</p>
        <UiButton :to="startLink" variant="go" size="lg" :icon="WandSparkles" class="mt-3">{{ t('Montar o meu roteiro') }}</UiButton>
      </div>
      <p class="text-center text-xs text-muted">{{ t('Preços e disponibilidade podem ter mudado; confirme no fornecedor.') }}</p>
    </div>
  </UiAsyncState>
</template>
