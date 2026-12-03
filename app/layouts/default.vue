<script setup lang="ts">
import { t } from '~/i18n'
const auth = useAuthStore()
const signedIn = useSignedIn()
const notifications = useNotificationsStore()
const route = useRoute()
const native = isNativeApp()
const drawerOpen = ref(false)

async function logout() {
  drawerOpen.value = false
  await auth.logout()
  notifications.notify(t('Você saiu da sua conta.'), 'info')
  await navigateTo(native ? '/entrar' : '/')
}

const isPublicPage = computed(() => !signedIn.value)
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <!-- App nativo: faixa atrás da barra de status, para o conteúdo rolar por baixo sem perder contraste. -->
    <div v-if="native" class="fixed inset-x-0 top-0 z-40 h-(--sat) bg-navy" aria-hidden="true" />
    <a href="#conteudo" class="sr-only z-50 rounded-lg bg-surface p-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
      {{ t('Pular para o conteúdo') }}
    </a>

    <LayoutAppHeader @logout="logout" />
    <LayoutMobileTopBar @menu="drawerOpen = true" />

    <main
      id="conteudo"
      :class="['page-container relative flex-1',
               'pt-4 md:pt-6',
               signedIn ? 'pb-[calc(var(--sab)+6rem)] md:pb-12' : 'pb-[calc(var(--sab)+3rem)]']"
    >
      <slot />
    </main>

    <footer v-if="!native && isPublicPage" class="page-container pb-[calc(var(--sab)+2rem)] text-xs text-muted">
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <p>© {{ new Date().getFullYear() }} {{ BRAND.name }}. {{ t('Preços e disponibilidade são definidos pelos fornecedores e podem mudar.') }}</p>
        <nav class="flex gap-4 font-semibold" :aria-label="t('Institucional')">
          <NuxtLink to="/planos" class="hover:text-fg">{{ t('Planos') }}</NuxtLink>
          <NuxtLink to="/privacidade" class="hover:text-fg">{{ t('Privacidade') }}</NuxtLink>
          <NuxtLink to="/termos" class="hover:text-fg">{{ t('Termos de uso') }}</NuxtLink>
          <NuxtLink to="/creditos" class="hover:text-fg">{{ t('Créditos das fotos') }}</NuxtLink>
        </nav>
      </div>
    </footer>

    <LayoutBottomNav v-if="signedIn" />
    <LayoutMobileDrawer v-model="drawerOpen" @logout="logout" />

    <div
      :class="['fixed inset-x-4 z-50 mx-auto flex max-w-sm flex-col gap-2 md:right-6 md:left-auto md:mx-0',
               signedIn ? 'bottom-[calc(var(--sab)+5rem)] md:bottom-6' : 'bottom-[calc(var(--sab)+1.5rem)]']"
      aria-live="polite"
    >
      <TransitionGroup name="toast">
        <UiAlert
          v-for="item in notifications.items"
          :key="item.id"
          :level="item.level"
          dismissible
          class="shadow-xl"
          @dismiss="notifications.dismiss(item.id)"
        >
          {{ item.message }}
        </UiAlert>
      </TransitionGroup>
    </div>

    <UiConfirmDialog />
    <LayoutUpdatePrompt />
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}
</style>
