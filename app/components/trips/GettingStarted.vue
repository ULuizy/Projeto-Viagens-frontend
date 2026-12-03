<script setup lang="ts">
import { t } from '~/i18n'
/** Para quem ainda não tem viagem: como funciona, em 3 passos, com um único botão de ação. */
import { ArrowRight, CalendarDays, Search, WandSparkles } from '~/icons'

const steps = [
  { icon: CalendarDays, title: t('Conte sobre a viagem'), text: t('Origem, destino, datas, viajantes e quanto quer gastar.') },
  { icon: Search, title: t('Compare opções reais'), text: t('Voos, hospedagens, restaurantes e passeios lado a lado, com a fonte de cada preço.') },
  { icon: WandSparkles, title: t('Monte o roteiro'), text: t('Dia a dia, com mapa, custo total e saldo do orçamento. Peça sugestões à IA.') },
]
</script>

<template>
  <section class="card p-5 md:p-7" aria-labelledby="como-funciona">
    <h2 id="como-funciona" class="font-display text-2xl font-extrabold">{{ t('Sua primeira viagem em 3 passos') }}</h2>
    <ol class="mt-5 grid gap-4 md:grid-cols-3">
      <li v-for="(step, index) in steps" :key="step.title" class="flex gap-3.5 rounded-2xl bg-surface-2 p-4">
        <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <component :is="step.icon" class="size-6" aria-hidden="true" />
        </span>
        <div>
          <p class="font-display font-extrabold"><span class="text-muted">{{ index + 1 }}.</span> {{ step.title }}</p>
          <p class="mt-0.5 text-sm text-muted">{{ step.text }}</p>
        </div>
      </li>
    </ol>
    <UiButton to="/viagens/nova" variant="go" size="lg" :icon-right="ArrowRight" class="mt-5">{{ t('Planejar minha primeira viagem') }}</UiButton>
  </section>
</template>
