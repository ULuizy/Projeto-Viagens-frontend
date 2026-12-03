<script setup lang="ts">
import { t } from '~/i18n'
import { Check, ChevronDown } from '~/icons'
import type { PaidPlan } from '~/types'

definePageMeta({ topBar: 'solid' })
const { region } = useRegion()
useSeoMeta({ title: () => t('Planos'), description: `O que o plano gratuito e os planos pagos do ${BRAND.name} incluem.` })

const signedIn = useSignedIn()
const api = useApi()
const nuxtApp = useNuxtApp()
// Só no navegador e uma vez por sessão: o restante da página é estático e indexável.
const { data, error, refresh } = useAsyncData('plans', () => api.plans.get(), {
  server: false,
  getCachedData: key => nuxtApp.payload.data[key],
})
const rows = computed(() => planComparison(data.value, t))
const days = computed(() => data.value?.pass_days ?? 90)
// Plano da conta e uso: sempre atual, só para quem está logado.
const { data: mine } = useAsyncData('my-plan', async () => (signedIn.value ? api.plans.mine() : null), { server: false, watch: [signedIn] })
const current = computed(() => mine.value?.plan ?? null)

const date = (value: string) => new Intl.DateTimeFormat(region.value.locale, { day: '2-digit', month: '2-digit', year: 'numeric' })
  .format(new Date(value.length === 10 ? `${value}T12:00:00` : value))

// ---- pagamento (Stripe) ----
const route = useRoute()
const dialogs = useDialogsStore()
const native = computed(() => import.meta.client && isNativeApp())
const onSale = computed(() => Boolean(data.value?.billing.enabled))
const { data: billing } = useAsyncData('billing', async () => (signedIn.value ? api.billing.overview() : null), { server: false, watch: [signedIn] })
const currencyOf = (plan: PaidPlan) => chargeCurrency(data.value?.billing, plan, region.value.currency)
const price = (plan: PaidPlan) => priceFor(data.value?.billing, plan, currencyOf(plan), region.value.locale) ?? '—'

const { run: buy, pending: buying } = useAction(async (plan: PaidPlan) => {
  if (!signedIn.value) return navigateTo({ path: '/entrar', query: { next: '/planos' } })
  if (current.value === 'pass') {
    const ok = await dialogs.confirm(plan === 'pass'
      ? { title: t('Comprar um passe novo?'), message: t('Ele começa uma cota nova. O que restou do passe atual não acumula.'), confirmLabel: t('Continuar'), cancelLabel: t('Cancelar') }
      : { title: t('Assinar o plano Agência?'), message: t('Enquanto a assinatura estiver ativa, o saldo do passe não é usado.'), confirmLabel: t('Continuar'), cancelLabel: t('Cancelar') })
    if (!ok) return
  }
  window.location.assign((await api.billing.checkout(plan, currencyOf(plan), region.value.language)).url)
}, { notifyError: true })
const { run: manage, pending: managing } = useAction(async () => {
  window.location.assign((await api.billing.portal(region.value.language)).url)
}, { notifyError: true })

/** Por que o botão de compra não aparece (ou `null` se pode comprar). No app há um único aviso no topo. */
function blocked(plan: PaidPlan) {
  if (!onSale.value) return t('Ainda não está à venda.')
  if (billing.value?.subscription) return t('Você já tem uma assinatura ativa.')
  if (plan === 'pass' && billing.value && !billing.value.can_buy_pass) return t('Seu passe ainda tem saldo. Compre outro quando um limite acabar ou o prazo terminar.')
  return null
}
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-5">
    <header class="text-center">
      <h1 class="page-title">{{ t('Planos') }}</h1>
      <p class="mt-1 text-muted">{{ t('Comece grátis. Pague só se precisar de mais.') }}</p>
    </header>

    <UiAlert v-if="data?.billing.test_mode && !native" level="warning">{{ t('Modo de teste: nenhum valor real é cobrado.') }}</UiAlert>
    <UiAlert v-if="route.query.pagamento === 'cancelado'" level="info">{{ t('O pagamento não foi concluído. Nada foi cobrado.') }}</UiAlert>
    <ClientOnly>
      <UiAlert v-if="native" level="info">{{ t('A compra de planos não está disponível no aplicativo.') }}</UiAlert>
    </ClientOnly>

    <UiCard v-if="mine" :title="t('Seu uso: {plan}', { plan: t(PLAN_NAMES[mine.plan as keyof typeof PLAN_NAMES] ?? mine.label) })">
      <p v-if="mine.unlimited" class="text-sm">{{ t('Conta da equipe: sem limite.') }}</p>
      <template v-else>
        <dl class="grid grid-cols-3 gap-2 text-center">
          <div v-for="item in mine.items" :key="item.action" class="flex flex-col-reverse justify-end rounded-2xl bg-surface-2 px-1 py-2.5">
            <dt class="text-xs leading-tight text-muted">{{ t(USAGE_LABELS[item.action] ?? item.label) }}</dt>
            <dd class="font-display text-xl font-extrabold">{{ item.limit === null ? item.used : `${item.used}/${item.limit}` }}</dd>
          </div>
        </dl>
        <p class="mt-2 text-xs text-muted">
          <span v-if="mine.expires_at">{{ t('Válido até {date}', { date: date(mine.expires_at) }) }}</span>
          <span v-else-if="mine.renews_on">{{ t('Renova em {date}', { date: date(mine.renews_on) }) }}</span>
        </p>
      </template>
    </UiCard>

    <div class="grid gap-3 md:grid-cols-3">
      <section class="card flex flex-col p-4 ring-2 ring-brand">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-display text-xl font-extrabold">{{ t(PLAN_NAMES.free) }}</h2>
          <UiBadge v-if="current === 'free'" tone="brand">{{ t('Seu plano') }}</UiBadge>
        </div>
        <p class="mt-1"><span class="font-display text-3xl font-extrabold">{{ formatMoney(0, region.currency.toUpperCase(), region.locale) }}</span> <span class="text-sm text-muted">{{ t('para sempre') }}</span></p>
        <p class="mt-1 flex-1 text-sm">{{ t('Para planejar sua viagem.') }}</p>
        <UiButton :to="signedIn ? '/viagens/nova' : '/cadastro'" variant="go" block class="mt-3">
          {{ signedIn ? t('Planejar uma viagem') : t('Criar conta grátis') }}
        </UiButton>
      </section>

      <section v-for="plan in PAID_PLANS" :key="plan.key" class="card flex flex-col bg-gradient-to-br from-purple-soft to-surface p-4">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-display text-xl font-extrabold">{{ t(PLAN_NAMES[plan.key]) }}</h2>
          <UiBadge v-if="current === plan.key" tone="accent">{{ t('Seu plano') }}</UiBadge>
        </div>
        <p class="mt-1 font-display text-3xl font-extrabold text-purple-soft-fg">{{ price(plan.key) }}</p>
        <p class="text-xs text-muted">{{ t(plan.period, { days }) }}</p>
        <p class="mt-2 flex-1 text-sm">{{ t(plan.summary) }}</p>
        <ClientOnly>
          <template v-if="!native && data">
            <p v-if="blocked(plan.key)" class="mt-3 rounded-xl bg-surface/80 p-3 text-sm">{{ blocked(plan.key) }}</p>
            <template v-else>
              <UiButton block class="mt-3" :loading="buying" @click="buy(plan.key)">{{ signedIn ? t(plan.action) : t('Entrar para comprar') }}</UiButton>
              <p v-if="currencyOf(plan.key) !== region.currency" class="mt-2 text-xs text-muted">{{ t('Cobrado em reais: este plano não é vendido na moeda da sua região.') }}</p>
            </template>
          </template>
        </ClientOnly>
      </section>
    </div>

    <UiCard :title="t('Compare os limites')">
      <p class="text-sm font-semibold text-brand">{{ t('Limites por conta, somando todas as viagens.') }}</p>
      <table class="mt-2 w-full table-fixed text-sm">
        <thead>
          <tr class="border-b border-line align-bottom text-xs">
            <th scope="col" class="w-[37%] py-2 text-left"><span class="sr-only">{{ t('Recurso') }}</span></th>
            <th scope="col" class="px-0.5 py-2">{{ t(PLAN_NAMES.free) }}<span class="block font-normal text-muted">{{ t('por mês') }}</span></th>
            <th scope="col" class="px-0.5 py-2">{{ t(PLAN_NAMES.pass) }}<span class="block font-normal text-muted">{{ t('em {days} dias', { days }) }}</span></th>
            <th scope="col" class="px-0.5 py-2">{{ t(PLAN_NAMES.agency) }}<span class="block font-normal text-muted">{{ t('por mês') }}</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="row in rows" :key="row.label">
            <th scope="row" class="py-2.5 pr-2 text-left leading-snug font-medium">{{ row.label }}</th>
            <td v-for="key in (['free', 'pass', 'agency'] as const)" :key="key" class="px-0.5 py-2.5 text-center font-bold">
              <template v-if="row[key] === '—'"><span aria-hidden="true" class="text-muted">—</span><span class="sr-only">{{ t('Não incluído') }}</span></template>
              <template v-else>{{ row[key] }}</template>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="mt-2 text-xs text-muted">{{ t('“Em breve” ainda está em desenvolvimento e não faz parte da compra.') }}</p>
      <ClientOnly>
        <p v-if="error" class="mt-2 text-sm text-muted">
          {{ t('Não foi possível carregar os limites atuais.') }}
          <button type="button" class="min-h-8 font-bold text-brand underline" @click="refresh()">{{ t('Tentar de novo') }}</button>
        </p>
      </ClientOnly>
    </UiCard>

    <UiCard :title="t('Incluído em todos os planos')">
      <ul class="grid gap-2 text-sm sm:grid-cols-2">
        <li v-for="item in INCLUDED_IN_ALL" :key="item" class="flex gap-2"><Check class="size-5 shrink-0 text-go" aria-hidden="true" /> {{ t(item) }}</li>
      </ul>
      <p v-if="data?.email_verification_required" class="mt-3 text-sm font-semibold">{{ t('Para pesquisar, confirme seu e-mail.') }}</p>
    </UiCard>

    <UiCard v-if="billing && !native && (billing.can_manage || billing.payments.length)" :title="t('Meu pagamento')">
      <p v-if="billing.subscription" class="font-semibold">
        {{ t('Assinatura Agência: {status}', { status: t(SUBSCRIPTION_STATUS[billing.subscription.status] ?? billing.subscription.status) }) }}
        <span v-if="billing.subscription.current_period_end" class="block text-sm font-normal text-muted">
          {{ t(billing.subscription.cancel_at_period_end ? 'Cancelada: o acesso vai até {date}.' : 'Próxima renovação em {date}.', { date: date(billing.subscription.current_period_end) }) }}
        </span>
      </p>
      <ul v-if="billing.payments.length" class="mt-2 divide-y divide-line text-sm">
        <li v-for="payment in billing.payments" :key="payment.id" class="flex justify-between gap-3 py-2">
          <span>{{ t(PLAN_NAMES[payment.plan as PaidPlan]) }} · {{ date(payment.paid_at ?? payment.created_at) }}</span>
          <span class="text-right font-bold">{{ formatMoney(payment.amount, payment.currency.toUpperCase(), region.locale) }}<span class="block text-xs font-semibold text-muted">{{ t(PAYMENT_STATUS[payment.status ?? 'pending'] ?? '') }}</span></span>
        </li>
      </ul>
      <UiButton v-if="billing.can_manage && billing.enabled" variant="secondary" block class="mt-3" :loading="managing" @click="manage()">{{ t('Gerenciar pagamento, recibos ou cancelar') }}</UiButton>
    </UiCard>

    <section :aria-label="t('Dúvidas')" class="card divide-y divide-line">
      <details v-for="question in PLAN_QUESTIONS" :key="question.title" class="group">
        <summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-bold">
          {{ t(question.title) }}
          <ChevronDown class="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul class="space-y-2 px-5 pb-4 text-sm text-muted">
          <li v-for="item in question.items" :key="item">{{ t(item) }}</li>
        </ul>
      </details>
    </section>

    <p class="text-center text-sm text-muted">
      <NuxtLink to="/termos" class="font-semibold text-brand underline">{{ t('Termos de uso') }}</NuxtLink> ·
      <NuxtLink to="/privacidade" class="font-semibold text-brand underline">{{ t('Política de privacidade') }}</NuxtLink>
    </p>
  </div>
</template>
