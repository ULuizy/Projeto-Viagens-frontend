<script setup lang="ts">
/**
 * Barra superior do celular (como nos modelos):
 * - "overlay": transparente sobre a foto, com ☰, logo central e sino;
 * - "solid": branca, com ← voltar, logo central e ações da página (♡, compartilhar…).
 * As páginas colocam ações em #topbar-actions via <Teleport>.
 */
import { ArrowLeft, Menu } from '~/icons'

const route = useRoute()
const signedIn = useSignedIn()
const emit = defineEmits<{ menu: [] }>()

const overlay = computed(() => route.meta.topBar === 'overlay')
const backTo = computed(() => {
  const back = route.meta.back
  return typeof back === 'function' ? back(route) : back
})
</script>

<template>
  <header
    :class="[
      'safe-top inset-x-0 top-0 z-30 md:hidden',
      overlay ? 'absolute text-white' : 'sticky bg-surface/95 text-fg backdrop-blur-lg',
    ]"
  >
    <div class="grid h-14 grid-cols-[6rem_1fr_6rem] items-center px-1">
      <div class="flex items-center">
        <NuxtLink v-if="backTo" :to="backTo" class="tap flex size-11 items-center justify-center rounded-xl" aria-label="Voltar">
          <ArrowLeft class="size-6" aria-hidden="true" />
        </NuxtLink>
        <button v-else class="tap flex size-11 items-center justify-center rounded-xl" aria-label="Abrir menu" @click="emit('menu')">
          <Menu class="size-6" aria-hidden="true" />
        </button>
        <LayoutThemeToggle :on-dark="overlay" />
      </div>
      <NuxtLink :to="signedIn ? '/inicio' : '/'" class="justify-self-center" :aria-label="`${BRAND.name} — início`">
        <BrandLogo :on-dark="overlay" size="sm" />
      </NuxtLink>
      <div id="topbar-actions" class="flex items-center justify-self-end">
        <LayoutNotificationBell v-if="signedIn && route.path === '/inicio'" :on-dark="overlay" />
      </div>
    </div>
  </header>
</template>
