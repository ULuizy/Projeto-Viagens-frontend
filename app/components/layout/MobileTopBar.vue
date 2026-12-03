<script setup lang="ts">
import { t } from '~/i18n'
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
      overlay ? 'absolute text-white' : 'sticky bg-surface text-fg',
    ]"
  >
    <div class="flex h-14 items-center gap-1 px-2">
      <NuxtLink v-if="backTo" :to="backTo" class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="t('Voltar')">
        <ArrowLeft class="size-6" aria-hidden="true" />
      </NuxtLink>
      <button v-else-if="!signedIn" class="tap flex size-11 items-center justify-center rounded-xl" :aria-label="t('Abrir menu')" @click="emit('menu')">
        <Menu class="size-6" aria-hidden="true" />
      </button>
      <NuxtLink
        :to="signedIn ? '/inicio' : '/'"
        :class="['px-1', backTo || !signedIn ? 'mx-auto' : '']"
        :aria-label="t('{a} — início', { a: BRAND.name })"
      >
        <BrandLogo :on-dark="overlay" size="sm" />
      </NuxtLink>
      <div id="topbar-actions" :class="['flex items-center', backTo || !signedIn ? '' : 'ml-auto']">
        <LayoutRegionButton :on-dark="overlay" />
        <LayoutThemeToggle :on-dark="overlay" />
        <LayoutNotificationBell v-if="signedIn && route.path === '/inicio'" :on-dark="overlay" />
      </div>
    </div>
  </header>
</template>
