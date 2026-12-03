<script setup lang="ts">
import { t } from '~/i18n'
import { ArrowRight, CalendarDays, Coins, Route, ShieldCheck } from '~/icons'

definePageMeta({ topBar: 'overlay' })

const { siteUrl } = useRuntimeConfig().public
useSeoMeta({
  title: t('Planeje sua próxima viagem'),
  description: BRAND.description,
  ogTitle: BRAND.name,
  ogDescription: BRAND.description,
  ogType: 'website',
  ogUrl: siteUrl,
})
useHead({ link: [{ rel: 'canonical', href: siteUrl }] })

const auth = useAuthStore()

// Quem já tem conta vai para o Início do app; no app instalado, direto para o login.
onMounted(async () => {
  await auth.init()
  if (auth.isAuthenticated) await navigateTo('/inicio', { replace: true })
  else if (isNativeApp()) await navigateTo('/entrar', { replace: true })
})

const features = [
  { icon: Route, title: t('Compare o transporte'), text: t('Avião e ônibus lado a lado, com preço, duração e os destaques “mais rápido” e “mais econômico”.'), tone: 'bg-brand-soft text-brand-soft-fg' },
  { icon: Coins, title: t('Custos sob controle'), text: t('Transporte, hospedagem, alimentação e passeios somados, por pessoa e com o saldo do orçamento.'), tone: 'bg-go-soft text-go-soft-fg' },
  { icon: CalendarDays, title: t('Roteiro dia a dia'), text: t('Geramos o roteiro com horários e deslocamentos; você reorganiza do seu jeito.'), tone: 'bg-accent-soft text-accent-soft-fg' },
  { icon: ShieldCheck, title: t('Transparência'), text: t('Fonte e data de cada preço, estimativas sinalizadas e critérios claros de destaque.'), tone: 'bg-purple-soft text-purple-soft-fg' },
]
</script>

<template>
  <div class="space-y-14 md:space-y-20">
    <PlannerHomeHero />

    <section aria-labelledby="recursos">
      <h2 id="recursos" class="section-title text-center">{{ t('Tudo para planejar sem estourar o orçamento') }}</h2>
      <ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="f in features" :key="f.title" class="card card-interactive p-6">
          <span :class="['flex size-12 items-center justify-center rounded-2xl', f.tone]"><component :is="f.icon" class="size-6" aria-hidden="true" /></span>
          <h3 class="mt-4 font-display text-lg font-extrabold">{{ f.title }}</h3>
          <p class="mt-1 text-sm leading-relaxed text-muted">{{ f.text }}</p>
        </li>
      </ul>
    </section>

    <section aria-labelledby="destinos">
      <div class="flex items-end justify-between gap-3">
        <h2 id="destinos" class="section-title">{{ t('Descubra destinos') }}</h2>
        <NuxtLink to="/explorar" class="flex items-center gap-1 font-bold text-go hover:underline">{{ t('Ver todos') }} <ArrowRight class="size-4" aria-hidden="true" /></NuxtLink>
      </div>
      <div class="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <ExploreDestinationCard v-for="d in DESTINATIONS.slice(0, 4)" :key="d.key" :destination="d" />
      </div>
    </section>

    <section class="overflow-hidden rounded-(--radius-hero) bg-gradient-to-r from-navy to-navy-2 p-8 text-white md:p-12">
      <h2 class="section-title">{{ t('Pronto para a próxima viagem?') }}</h2>
      <p class="mt-2 max-w-xl text-white/90">{{ t('Crie sua conta grátis e monte o roteiro em minutos. A compra é feita direto no site do fornecedor.') }}</p>
      <UiButton to="/cadastro" variant="go" size="lg" class="mt-6" :icon-right="ArrowRight">{{ t('Começar grátis') }}</UiButton>
    </section>
  </div>
</template>
