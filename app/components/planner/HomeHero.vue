<script setup lang="ts">
/**
 * Hero da tela inicial com o planejador.
 * Computador: título "Planeje sua próxima viagem com o TripRoteiro", barra de busca e selo do destino.
 * Celular: "Planeje sua viagem" com traço verde e o cartão do planejador sobreposto.
 */
import { MapPin } from '~/icons'
import type { PlannerDraft } from '~/composables/useTripPlanner'

defineProps<{ initial?: Partial<PlannerDraft>, spotlight?: { name: string, label: string, text: string } }>()
</script>

<template>
  <div>
    <MediaHeroBanner :destination="spotlight?.name ?? 'Salvador'" scene="city" class="lg:min-h-[23rem]!">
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
        <div
          v-if="spotlight"
          class="absolute right-5 bottom-28 hidden max-w-60 rounded-2xl bg-navy/85 p-4 text-white shadow-xl backdrop-blur lg:block"
        >
          <p class="flex items-center gap-1.5 font-display text-lg font-extrabold"><MapPin class="size-5" aria-hidden="true" /> {{ spotlight.label }}</p>
          <p class="mt-1 text-sm text-white/90">{{ spotlight.text }}</p>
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
