<script setup lang="ts">
import { t } from '~/i18n'
/** Planejar Viagem: o planejador do modelo (tela 1 do app), com preferências opcionais. */
import type { PlannerDraft } from '~/composables/useTripPlanner'

definePageMeta({ middleware: 'auth', topBar: 'overlay', back: '/inicio' })
useHead({ title: t('Planejar viagem') })

const route = useRoute()
const initial = ref<Partial<PlannerDraft>>({})
const ready = ref(false)
const typed = ref('')
const bannerDestination = computed(() => (photoKey(typed.value) ? typed.value : photoKey(initial.value.destination) ? initial.value.destination : 'Salvador'))

// Pré-preenche com o rascunho de antes do cadastro ou com o destino vindo do Explorar.
onMounted(() => {
  const draft = takeDraft()
  const destino = typeof route.query.destino === 'string' ? route.query.destino.slice(0, 120) : ''
  initial.value = { ...(draft ?? {}), ...(destino ? { destination: destino } : {}) }
  ready.value = true
})
</script>

<template>
  <div>
    <MediaHeroBanner :destination="bannerDestination" scene="city" size="compact" class="md:min-h-64!">
      <div class="pb-10 md:pb-16">
        <h1 class="font-display text-4xl leading-[1.05] font-extrabold md:text-5xl">{{ t('Planeje sua viagem') }}</h1>
        <p class="mt-2 max-w-md text-white/95 md:text-lg">{{ BRAND.tagline }}</p>
      </div>
    </MediaHeroBanner>
    <div class="relative z-10 -mt-10 md:-mt-14 md:px-4 lg:px-8">
      <PlannerForm v-if="ready" :initial="initial" layout="card" preferences wide @update:destination="typed = $event" />
    </div>
  </div>
</template>
