<script setup lang="ts">
import { t } from '~/i18n'
/**
 * "Sua viagem, do seu jeito": apresenta o planejamento personalizado.
 * Hoje o roteiro é gerado por regras sobre as ofertas pesquisadas (datas, orçamento e preferências);
 * o assistente com IA ainda não existe e aparece sinalizado como "em breve".
 */
import { ArrowRight, CircleCheck, Sparkles } from '~/icons'

definePageMeta({ topBar: 'overlay', back: '/inicio' })
useSeoMeta({
  title: t('Roteiro personalizado'),
  description: t('Informe destino, datas, orçamento e preferências e receba um roteiro dia a dia com mapa e estimativa de gastos.'),
})

const benefits = [
  t('Roteiro dia a dia de acordo com datas, orçamento e preferências'),
  t('Mapa interativo com os locais de cada dia'),
  t('Estimativa de gastos por categoria e por pessoa'),
  t('Fonte e data de cada preço, com estimativas sinalizadas'),
]
</script>

<template>
  <div>
    <MediaHeroBanner destination="Ouro Preto" scene="city" size="compact" class="md:min-h-80!">
      <div class="pb-24 md:pb-10">
        <h1 class="font-display text-4xl leading-[1.05] font-extrabold md:text-5xl">{{ t('Sua viagem,') }}<br>{{ t('do seu jeito.') }}</h1>
        <p class="mt-3 max-w-md text-white/95 md:text-lg">{{ t('Conte para a gente o destino, o orçamento e as preferências. Nós montamos o roteiro com você.') }}</p>
      </div>
    </MediaHeroBanner>

    <section class="card relative z-10 mx-auto -mt-20 max-w-2xl space-y-5 p-5 md:-mt-14 md:p-7" aria-labelledby="smart-title">
      <h2 id="smart-title" class="font-display text-xl font-extrabold">{{ t('O que você recebe') }}</h2>
      <ul class="space-y-3">
        <li v-for="benefit in benefits" :key="benefit" class="flex items-start gap-3">
          <CircleCheck class="mt-0.5 size-6 shrink-0 text-go" aria-hidden="true" />
          <span>{{ benefit }}</span>
        </li>
      </ul>
      <UiButton to="/viagens/nova" variant="go" size="lg" block :icon="Sparkles" :icon-right="ArrowRight">{{ t('Criar meu roteiro') }}</UiButton>
      <p class="flex items-start gap-2 rounded-xl bg-purple-soft px-3.5 py-2.5 text-sm text-purple-soft-fg" role="note">
        <span class="shrink-0 rounded-full bg-purple px-2 py-0.5 text-xs font-bold text-surface">{{ t('Em breve') }}</span>
        {{ t('Assistente com IA para ajustar o roteiro por conversa. Por enquanto, o roteiro é gerado por regras com os dados pesquisados.') }}
      </p>
    </section>
  </div>
</template>
