<script setup lang="ts">
/**
 * Hero da tela inicial com o planejador.
 * Computador: título "Planeje sua próxima viagem com o TripRoteiro", barra de busca e selo do destino.
 * Celular: "Planeje sua viagem" com traço verde e o cartão do planejador sobreposto.
 */
import { MapPin } from '~/icons'
import type { PlannerDraft } from '~/composables/useTripPlanner'

defineProps<{ initial?: Partial<PlannerDraft> }>()

const slides = [
  { name: 'Rio de Janeiro', landmark: 'Pão de Açúcar', image: '/images/destinos/rio-de-janeiro.webp' },
  { name: 'Foz do Iguaçu', landmark: 'Cataratas do Iguaçu', image: '/images/destinos/foz-do-iguacu.webp' },
  { name: 'Fernando de Noronha', landmark: 'Morro Dois Irmãos', image: '/images/destinos/fernando-de-noronha.webp' },
  { name: 'Salvador', landmark: 'Pelourinho', image: '/images/destinos/salvador.webp' },
]
const activeSlide = ref(0)
let carouselTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  carouselTimer = window.setInterval(() => {
    activeSlide.value = (activeSlide.value + 1) % slides.length
  }, 6000)
})
onBeforeUnmount(() => {
  if (carouselTimer) clearInterval(carouselTimer)
})
</script>

<template>
  <div>
    <MediaHeroBanner :destination="slides[activeSlide].name" :image="slides[activeSlide].image" scene="city" class="lg:min-h-[22rem]!">
      <div class="max-w-2xl pb-16 lg:pb-28">
        <!-- celular -->
        <h1 class="font-display text-[2.6rem] leading-[1.05] font-extrabold drop-shadow-sm lg:hidden">
          Planeje sua<br>
          <span class="relative inline-block">viagem
            <svg class="absolute -right-24 bottom-1 h-4 w-24" viewBox="0 0 96 16" aria-hidden="true">
              <path d="M2 12C30 2 62 2 94 6" fill="none" stroke="var(--go-bright)" stroke-width="5" stroke-linecap="round" />
            </svg>
          </span>
        </h1>
        <p class="mt-3 max-w-xs text-lg leading-snug text-white/95 lg:hidden">{{ BRAND.tagline }}</p>

        <!-- computador -->
        <h1 class="hidden font-display text-5xl leading-[1.08] font-extrabold drop-shadow-sm lg:block">
          Planeje sua próxima viagem<br>com o <span class="text-go-bright">{{ BRAND.name }}</span>
        </h1>
        <p class="mt-3 hidden max-w-xl text-lg text-white/95 lg:block">
          Compare <strong class="font-semibold text-sky-200">transportes</strong>, <strong class="font-semibold text-go-bright">hospedagens</strong>,
          <strong class="font-semibold text-go-bright">custos</strong>, restaurantes, passeios e monte um roteiro personalizado, do seu jeito.
        </p>
      </div>

      <template #overlay>
        <div class="absolute inset-x-4 bottom-20 z-20 flex items-center justify-between gap-2 lg:inset-x-10 lg:top-1/2 lg:bottom-auto lg:ml-auto lg:max-w-[22rem] lg:-translate-y-1/2 lg:justify-end">
          <p class="flex max-w-[58%] min-w-0 items-center gap-1.5 truncate rounded-full bg-navy/75 px-3 py-2 text-xs font-bold text-white shadow-lg backdrop-blur sm:max-w-none sm:text-sm">
            <MapPin class="size-4 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ slides[activeSlide].name }} <span class="hidden text-white/70 sm:inline">· {{ slides[activeSlide].landmark }}</span></span>
          </p>
          <div class="flex shrink-0 items-center gap-1.5 rounded-full bg-navy/75 px-3 py-2 shadow-lg backdrop-blur" role="img" :aria-label="`Foto ${activeSlide + 1} de ${slides.length}`">
            <span
              v-for="(slide, index) in slides"
              :key="slide.name"
              :class="['rounded-full transition-all duration-500', activeSlide === index ? 'h-2 w-5 bg-white' : 'size-2 bg-white/50']"
              aria-hidden="true"
            />
          </div>
        </div>
        <div class="absolute inset-x-10 bottom-6 hidden lg:block">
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
