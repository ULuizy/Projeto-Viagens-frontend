<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Hero da tela inicial com o planejador.
 * Computador: título "Planeje sua próxima viagem com o TripRoteiro", barra de busca e selo do destino.
 * Celular: "Planeje sua viagem" com traço verde e o cartão do planejador sobreposto.
 */
import { MapPin } from '~/icons'
import type { PlannerDraft } from '~/composables/useTripPlanner'

defineProps<{ initial?: Partial<PlannerDraft> }>()

const slides = [
  { name: 'Rio de Janeiro', landmark: t('Pão de Açúcar') },
  { name: 'Foz do Iguaçu', landmark: t('Cataratas do Iguaçu') },
  { name: 'Fernando de Noronha', landmark: t('Morro Dois Irmãos') },
  { name: 'Salvador', landmark: t('Pelourinho') },
]
const activeSlide = ref(0)
let carouselTimer: number | undefined
const current = computed(() => slides[activeSlide.value] ?? slides[0]!)

onMounted(() => {
  // Aquece as outras fotos depois que a primeira apareceu, para o fade nunca esperar o download.
  window.setTimeout(() => slides.forEach(slide => void preloadDestinationPhoto(slide.name)), 1500)
  carouselTimer = window.setInterval(() => {
    // Aba escondida: não troca (poupa bateria e processamento). Com "menos movimento" a troca continua,
    // só que como fade suave (sem zoom nem deslocamento), então não há movimento a evitar.
    if (document.hidden) return
    activeSlide.value = (activeSlide.value + 1) % slides.length
  }, 7000)
})
onBeforeUnmount(() => {
  if (carouselTimer) clearInterval(carouselTimer)
})
</script>

<template>
  <div>
    <MediaHeroBanner :destination="current.name" scene="city" transition="slide" class="lg:min-h-[27rem]!">
      <div class="max-w-2xl pb-[6.5rem] lg:pb-44">
        <!-- celular -->
        <h1 class="font-display text-[clamp(1.75rem,9vw,2.15rem)] leading-[1.1] font-extrabold drop-shadow-sm lg:hidden">
          {{ t('Planeje sua') }}<br>{{ t('próxima viagem') }}
        </h1>
        <p class="mt-3 max-w-xs text-lg leading-snug text-white/95 lg:hidden">{{ t('Roteiros sob medida, experiências inesquecíveis.') }}</p>

        <!-- computador -->
        <h1 class="hidden font-display text-5xl leading-[1.08] font-extrabold drop-shadow-sm lg:block">
          {{ t('Planeje sua próxima viagem') }}<br>{{ t('com o') }} <span class="text-go-bright">{{ BRAND.name }}</span>
        </h1>
        <p class="mt-3 hidden max-w-xl text-lg text-white/95 lg:block">
          {{ t('Compare') }} <strong class="font-semibold text-sky-200">{{ t('transportes') }}</strong>, <strong class="font-semibold text-go-bright">{{ t('hospedagens') }}</strong>,
          <strong class="font-semibold text-go-bright">{{ t('custos') }}</strong>{{ t(', restaurantes, passeios e monte um roteiro personalizado, do seu jeito.') }}
        </p>
      </div>

      <template #overlay>
        <div class="absolute inset-x-4 bottom-20 z-20 flex items-center justify-between gap-2 lg:inset-x-10 lg:top-1/2 lg:bottom-auto lg:ml-auto lg:max-w-[22rem] lg:-translate-y-1/2 lg:justify-end">
          <p class="flex max-w-[58%] min-w-0 items-center gap-1.5 truncate rounded-full bg-navy/75 px-3 py-2 text-xs font-bold text-white shadow-lg sm:max-w-none sm:text-sm">
            <MapPin class="size-4 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ current.name }} <span class="hidden text-white/70 sm:inline">· {{ current.landmark }}</span></span>
          </p>
          <div class="flex shrink-0 items-center gap-1.5 rounded-full bg-navy/75 px-3 py-2 shadow-lg" role="img" :aria-label="t('Foto {a} de {b}', { a: activeSlide + 1, b: slides.length })">
            <span
              v-for="(slide, index) in slides"
              :key="slide.name"
              :class="['rounded-full transition-all duration-500', activeSlide === index ? 'h-2 w-5 bg-white' : 'size-2 bg-white/50']"
              aria-hidden="true"
            />
          </div>
        </div>
        <div class="absolute inset-x-6 bottom-6 hidden lg:block xl:inset-x-8">
          <PlannerForm :initial="initial" layout="bar" />
        </div>
      </template>
    </MediaHeroBanner>

    <!-- Celular/tablet: cartão sobreposto ao hero -->
    <div class="relative z-10 -mt-12 lg:hidden">
      <PlannerForm :initial="initial" layout="card" />
    </div>
  </div>
</template>
