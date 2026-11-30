<script setup lang="ts">
/** Planejar Viagem: o planejador do modelo (tela 1 do app), com preferências opcionais. */
import type { PlannerDraft } from '~/composables/useTripPlanner'

definePageMeta({ middleware: 'auth', topBar: 'overlay', back: '/inicio' })
useHead({ title: 'Planejar viagem' })

const route = useRoute()
const initial = ref<Partial<PlannerDraft>>({})
const ready = ref(false)

// Pré-preenche com o rascunho de antes do cadastro ou com o destino vindo do Explorar.
onMounted(() => {
  const draft = takeDraft()
  const destino = typeof route.query.destino === 'string' ? route.query.destino.slice(0, 120) : ''
  initial.value = { ...(draft ?? {}), ...(destino ? { destination: destino } : {}) }
  ready.value = true
})
</script>

<template>
  <div class="mx-auto max-w-xl">
    <MediaHeroBanner :destination="initial.destination || 'Salvador'" scene="city" size="compact" class="md:min-h-56!">
      <h1 class="font-display text-4xl leading-[1.05] font-extrabold">Planeje sua<br>viagem</h1>
      <p class="mt-2 max-w-xs text-white/95">{{ BRAND.tagline }}</p>
    </MediaHeroBanner>
    <div class="relative z-10 -mt-10 md:-mt-12 md:px-4">
      <PlannerForm v-if="ready" :initial="initial" layout="card" preferences />
    </div>
  </div>
</template>
