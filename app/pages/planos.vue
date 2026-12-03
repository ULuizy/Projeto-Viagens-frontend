<script setup lang="ts">
import { Bot, Check, Crown, Sparkles } from '~/icons'

definePageMeta({ topBar: 'solid' })
useSeoMeta({ title: 'Planos', description: `Conheça os planos do ${BRAND.name}.` })

const signedIn = useSignedIn()
const free = [
  'Crie e edite quantas viagens quiser (pesquisas com limite diário)',
  'Comparação de voos, hospedagem, restaurantes e passeios',
  'Passagens de ônibus que você encontrar entram no orçamento',
  'Roteiro automático dia a dia',
  'Resumo de custos e saldo do orçamento',
  'Favoritos e notificações',
  'App para Android e iPhone',
]
const premium = [
  'Mais pesquisas e comparações de preço',
  'Mais sugestões da IA para ajustar o roteiro',
  'Alertas de variação de preço',
]
</script>

<template>
  <div class="space-y-8">
    <header class="text-center">
      <h1 class="font-display text-4xl font-extrabold">Planos</h1>
      <p class="mt-2 text-muted">Comece grátis. O plano Premium está em desenvolvimento — nenhuma cobrança é feita hoje.</p>
    </header>

    <div class="grid gap-5 md:grid-cols-2">
      <section class="card flex flex-col p-6 ring-2 ring-brand">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-2xl font-extrabold">Gratuito</h2>
          <UiBadge tone="brand">Plano atual</UiBadge>
        </div>
        <p class="mt-2 font-display text-4xl font-extrabold">R$ 0</p>
        <p class="text-sm text-muted">para sempre</p>
        <ul class="mt-5 flex-1 space-y-2.5">
          <li v-for="item in free" :key="item" class="flex gap-2"><Check class="mt-0.5 size-5 shrink-0 text-go" aria-hidden="true" /> {{ item }}</li>
        </ul>
        <UiButton :to="signedIn ? '/viagens/nova' : '/cadastro'" variant="go" size="lg" block class="mt-6">
          {{ signedIn ? 'Planejar uma viagem' : 'Criar conta grátis' }}
        </UiButton>
      </section>

      <section class="card relative flex flex-col overflow-hidden bg-gradient-to-br from-purple-soft to-surface p-6">
        <div class="flex items-center justify-between">
          <h2 class="flex items-center gap-2 font-display text-2xl font-extrabold"><Crown class="size-6 text-purple" aria-hidden="true" /> Premium</h2>
          <UiBadge tone="accent">Em breve</UiBadge>
        </div>
        <p class="mt-2 font-display text-2xl font-extrabold text-purple-soft-fg">Preço a definir</p>
        <p class="text-sm text-muted">Recursos extras para quem viaja muito</p>
        <ul class="mt-5 flex-1 space-y-2.5">
          <li v-for="item in premium" :key="item" class="flex gap-2"><Sparkles class="mt-0.5 size-5 shrink-0 text-purple" aria-hidden="true" /> {{ item }}</li>
        </ul>
        <div class="mt-6 flex items-center gap-3 rounded-2xl bg-surface/70 p-4 text-sm">
          <Bot class="size-8 shrink-0 text-purple" aria-hidden="true" />
          <p>Ainda não disponível para contratação. Avisaremos no app quando lançar.</p>
        </div>
      </section>
    </div>
  </div>
</template>
