<script setup lang="ts">
import { t } from '~/i18n'
/** Topo do computador/tablet: barra clara, navegação em pílulas, sino e "Minha Conta". */
import { ChevronDown, FileText, Heart, Lock, LogOut, UserRound } from '~/icons'

const auth = useAuthStore()
const signedIn = useSignedIn()
const route = useRoute()
const emit = defineEmits<{ logout: [] }>()
const menu = ref<HTMLDetailsElement>()

watch(() => route.fullPath, () => menu.value?.removeAttribute('open'))
</script>

<template>
  <header class="safe-top sticky top-0 z-30 hidden border-b border-line bg-surface text-fg md:block">
    <nav class="page-container flex min-h-[4.5rem] flex-wrap items-center gap-x-4 lg:flex-nowrap" :aria-label="t('Principal')">
      <NuxtLink :to="signedIn ? '/inicio' : '/'" class="mr-auto shrink-0" :aria-label="t('{a} — início', { a: BRAND.name })">
        <BrandLogo />
      </NuxtLink>

      <!-- Tablet: os links ocupam uma segunda linha; no computador, ficam ao lado da marca. -->
      <ul class="no-scrollbar order-last flex w-full items-center gap-0.5 overflow-x-auto pb-2 lg:order-none lg:w-auto lg:gap-1 lg:overflow-visible lg:pb-0">
        <li v-for="item in TOP_NAV" :key="item.to" :class="item.to === '/planos' || item.to === '/explorar' || signedIn ? '' : 'hidden'">
          <NuxtLink
            :to="item.to"
            :aria-current="item.match(route.path) ? 'page' : undefined"
            :class="['flex min-h-10 items-center rounded-xl px-3 text-[0.95rem] font-semibold whitespace-nowrap transition-colors lg:px-4',
                     item.match(route.path) ? 'bg-brand-soft text-brand-soft-fg' : 'text-muted hover:bg-surface-2 hover:text-fg']"
          >{{ t(item.label) }}</NuxtLink>
        </li>
      </ul>

      <LayoutRegionButton class="ml-1" />
      <LayoutThemeToggle />
      <template v-if="signedIn">
        <LayoutNotificationBell />
        <details ref="menu" class="group relative">
          <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-xl px-2 hover:bg-surface-2">
            <AccountUserAvatar :user="auth.user" size="sm" eager class="ring-2 ring-line" />
            <span class="hidden font-semibold lg:inline">{{ t('Minha Conta') }}</span>
            <ChevronDown class="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div class="card absolute right-0 mt-2 w-64 overflow-hidden p-1.5 text-fg">
            <p class="px-3 pt-2 pb-1 text-sm font-bold">{{ auth.user?.username }}</p>
            <p class="truncate px-3 pb-2 text-xs text-muted">{{ auth.user?.email }}</p>
            <NuxtLink to="/conta" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><UserRound class="size-4 text-muted" aria-hidden="true" /> {{ t('Perfil') }}</NuxtLink>
            <NuxtLink to="/favoritos" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><Heart class="size-4 text-muted" aria-hidden="true" /> {{ t('Favoritos') }}</NuxtLink>
            <NuxtLink to="/privacidade" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><Lock class="size-4 text-muted" aria-hidden="true" /> {{ t('Privacidade') }}</NuxtLink>
            <NuxtLink to="/termos" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><FileText class="size-4 text-muted" aria-hidden="true" /> {{ t('Termos de uso') }}</NuxtLink>
            <button class="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-danger-soft" @click="emit('logout')">
              <LogOut class="size-4" aria-hidden="true" /> {{ t('Sair') }}
            </button>
          </div>
        </details>
      </template>

      <div v-else class="flex items-center gap-2">
        <NuxtLink to="/entrar" class="flex min-h-10 items-center rounded-xl px-4 font-semibold text-muted hover:bg-surface-2 hover:text-fg">{{ t('Entrar') }}</NuxtLink>
        <UiButton to="/cadastro" variant="go">{{ t('Criar conta') }}</UiButton>
      </div>
    </nav>
  </header>
</template>
