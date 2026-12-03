<script setup lang="ts">
import { Check, Crown, Sparkles, X } from '~/icons'

definePageMeta({ topBar: 'solid' })
useSeoMeta({ title: 'Planos', description: `O que o plano gratuito e os planos pagos do ${BRAND.name} incluem.` })

const signedIn = useSignedIn()
const api = useApi()
const nuxtApp = useNuxtApp()
// Só no navegador e uma vez por sessão: o restante da página é estático e indexável.
const { data, error, refresh } = useAsyncData('plans', () => api.plans.get(), {
  server: false,
  getCachedData: key => nuxtApp.payload.data[key],
})
const rows = computed(() => planComparison(data.value))
// Plano da conta e uso: sempre atual, só para quem está logado.
const { data: mine } = useAsyncData('my-plan', async () => (signedIn.value ? api.plans.mine() : null), { server: false, watch: [signedIn] })
const current = computed(() => mine.value?.plan ?? null)
const columns = [
  { key: 'free', name: 'Gratuito', status: 'Disponível' },
  { key: 'pass', name: 'Passe Viagem', status: 'Venda em breve' },
  { key: 'agency', name: 'Agência', status: 'Venda em breve' },
] as const
</script>

<template>
  <div class="space-y-8">
    <header class="text-center">
      <h1 class="font-display text-4xl font-extrabold">Planos</h1>
      <p class="mt-2 text-muted">Veja o que cada plano inclui. Os planos pagos ainda não estão à venda e <strong>nenhuma cobrança é feita pelo app</strong>.</p>
    </header>

    <UiCard v-if="mine" :title="mine.unlimited ? 'Sua conta: equipe, sem limite' : `Seu plano: ${mine.label}`">
      <dl v-if="!mine.unlimited" class="divide-y divide-line">
        <div v-for="item in mine.items" :key="item.action" class="flex justify-between gap-3 py-2.5">
          <dt class="text-muted">{{ item.label }}</dt>
          <dd class="text-right font-bold">{{ item.limit === null ? `${item.used} usadas, sem limite` : `${item.used} de ${item.limit} usadas` }}</dd>
        </div>
      </dl>
      <p v-if="!mine.unlimited && mine.renews_on" class="mt-2 text-sm text-muted">Os limites voltam em {{ formatShortDay(mine.renews_on) }}.</p>
      <p v-if="mine.expires_at" class="mt-1 text-sm text-muted">Plano válido até {{ formatDateTime(mine.expires_at) }}.</p>
    </UiCard>

    <div class="grid gap-5 lg:grid-cols-3">
      <section class="card flex flex-col p-6 ring-2 ring-brand">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-display text-2xl font-extrabold">Gratuito</h2>
          <UiBadge tone="brand">{{ current === 'free' ? 'Seu plano' : 'Disponível' }}</UiBadge>
        </div>
        <p class="mt-2 font-display text-4xl font-extrabold">R$ 0</p>
        <p class="text-sm text-muted">Para planejar sua viagem</p>
        <ul class="mt-5 flex-1 space-y-2.5">
          <li v-for="item in FREE_FEATURES" :key="item" class="flex gap-2"><Check class="mt-0.5 size-5 shrink-0 text-go" aria-hidden="true" /> {{ item }}</li>
        </ul>
        <UiButton :to="signedIn ? '/viagens/nova' : '/cadastro'" variant="go" size="lg" block class="mt-6">
          {{ signedIn ? 'Planejar uma viagem' : 'Criar conta grátis' }}
        </UiButton>
      </section>

      <section v-for="plan in PAID_PLANS" :key="plan.key" class="card flex flex-col bg-gradient-to-br from-purple-soft to-surface p-6">
        <div class="flex items-center justify-between gap-2">
          <h2 class="flex items-center gap-2 font-display text-2xl font-extrabold"><Crown class="size-6 text-purple" aria-hidden="true" /> {{ plan.name }}</h2>
          <UiBadge tone="accent">{{ current === plan.key ? 'Seu plano' : 'Venda em breve' }}</UiBadge>
        </div>
        <p class="mt-2 font-display text-4xl font-extrabold text-purple-soft-fg">{{ plan.price }}</p>
        <p class="text-sm text-muted">Preço previsto · {{ plan.period }}</p>
        <p class="mt-1 text-sm font-semibold">{{ plan.audience }}</p>
        <ul class="mt-5 flex-1 space-y-2.5">
          <li v-for="item in plan.features" :key="item" class="flex gap-2"><Sparkles class="mt-0.5 size-5 shrink-0 text-purple" aria-hidden="true" /> {{ item }}</li>
        </ul>
        <p class="mt-6 rounded-2xl bg-surface/70 p-4 text-sm">Ainda não está à venda. Preço e condições podem mudar até o lançamento.</p>
      </section>
    </div>

    <UiCard title="O que cada plano acessa">
      <p class="rounded-2xl bg-brand-soft p-3 text-sm font-semibold text-brand-soft-fg">
        Os limites são por conta e somam todas as suas viagens: não é um limite para cada viagem.
      </p>
      <div class="mt-3 overflow-x-auto" tabindex="0" role="region" aria-label="Comparação dos planos">
        <table class="w-full min-w-[34rem] table-fixed text-sm">
          <thead>
            <tr class="border-b border-line align-bottom">
              <th scope="col" class="w-[31%] py-2 pr-2 text-left">Recurso</th>
              <th v-for="column in columns" :key="column.key" scope="col" class="px-1 py-2 text-center">
                <span class="block font-display font-extrabold">{{ column.name }}</span>
                <span class="block text-xs font-semibold text-muted">{{ column.status }}</span>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-line">
            <tr v-for="row in rows" :key="row.label">
              <th scope="row" class="py-2.5 pr-2 text-left font-medium">{{ row.label }}</th>
              <td v-for="column in columns" :key="column.key" class="px-1 py-2.5 text-center font-semibold">
                <template v-if="row[column.key] === true"><Check class="mx-auto size-5 text-go" aria-hidden="true" /><span class="sr-only">Incluído</span></template>
                <template v-else-if="row[column.key] === false"><X class="mx-auto size-5 text-muted" aria-hidden="true" /><span class="sr-only">Não incluído</span></template>
                <template v-else>{{ row[column.key] }}</template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <ClientOnly>
        <p v-if="error" class="mt-3 text-sm text-muted">
          Não foi possível carregar os limites atuais.
          <button type="button" class="min-h-8 font-bold text-brand underline" @click="refresh()">Tentar de novo</button>
        </p>
      </ClientOnly>
      <p class="mt-3 text-sm text-muted">Os limites do Gratuito e da Agência voltam no dia 1º de cada mês; os do Passe valem pelo período do passe. Montar, editar e compartilhar roteiros não consome limite.</p>
      <p v-if="data?.email_verification_required" class="mt-2 text-sm font-semibold">Para pesquisar, confirme seu e-mail.</p>
    </UiCard>

    <UiCard title="O que conta em cada limite">
      <dl class="grid gap-4 sm:grid-cols-2">
        <div v-for="item in PLAN_TERMS" :key="item.term">
          <dt class="font-bold">{{ item.term }}</dt>
          <dd class="text-sm text-muted">{{ item.text }}</dd>
        </div>
      </dl>
    </UiCard>

    <p class="text-center text-sm text-muted">
      Alguns botões de reserva são links de parceiros, sempre identificados: o app pode receber comissão.
      A compra é feita no site do fornecedor. Veja os <NuxtLink to="/termos" class="font-semibold text-brand underline">termos de uso</NuxtLink>.
    </p>
  </div>
</template>
