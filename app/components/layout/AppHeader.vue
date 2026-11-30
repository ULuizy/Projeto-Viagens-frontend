<script setup lang="ts">
/** Topo do computador/tablet: barra azul-marinho, navegação em pílulas, sino e "Minha Conta". */
import { ChevronDown, FileText, Heart, Lock, LogOut, UserRound } from '~/icons'

const auth = useAuthStore()
const signedIn = useSignedIn()
const route = useRoute()
const emit = defineEmits<{ logout: [] }>()
const menu = ref<HTMLDetailsElement>()

watch(() => route.fullPath, () => menu.value?.removeAttribute('open'))
</script>

<template>
  <header class="sticky top-0 z-30 hidden bg-navy text-white shadow-lg shadow-navy/20 md:block">
    <nav class="flex h-[4.5rem] w-full items-center gap-4 px-6" aria-label="Principal">
      <NuxtLink :to="signedIn ? '/inicio' : '/'" class="mr-auto shrink-0" :aria-label="`${BRAND.name} — início`">
        <BrandLogo on-dark />
      </NuxtLink>

      <ul class="flex items-center gap-0.5 lg:gap-1">
        <li v-for="item in TOP_NAV" :key="item.to" :class="item.to === '/planos' || item.to === '/explorar' || signedIn ? '' : 'hidden'">
          <NuxtLink
            :to="item.to"
            :aria-current="item.match(route.path) ? 'page' : undefined"
            :class="['flex min-h-10 items-center rounded-xl px-3 text-[0.95rem] font-semibold whitespace-nowrap transition-colors lg:px-4',
                     item.match(route.path) ? 'bg-white/15 text-white' : 'text-white/90 hover:bg-white/10 hover:text-white']"
          >{{ item.label }}</NuxtLink>
        </li>
      </ul>

      <LayoutThemeToggle on-dark class="ml-1" />
      <template v-if="signedIn">
        <LayoutNotificationBell on-dark />
        <details ref="menu" class="group relative">
          <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-xl px-2 hover:bg-white/10">
            <span class="flex size-9 items-center justify-center rounded-full bg-white/95 text-navy" aria-hidden="true">
              <UserRound class="size-5" />
            </span>
            <span class="hidden font-semibold lg:inline">Minha Conta</span>
            <ChevronDown class="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div class="card absolute right-0 mt-2 w-64 overflow-hidden p-1.5 text-fg">
            <p class="px-3 pt-2 pb-1 text-sm font-bold">{{ auth.user?.username }}</p>
            <p class="truncate px-3 pb-2 text-xs text-muted">{{ auth.user?.email }}</p>
            <NuxtLink to="/conta" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><UserRound class="size-4 text-muted" aria-hidden="true" /> Perfil</NuxtLink>
            <NuxtLink to="/favoritos" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><Heart class="size-4 text-muted" aria-hidden="true" /> Favoritos</NuxtLink>
            <NuxtLink to="/privacidade" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><Lock class="size-4 text-muted" aria-hidden="true" /> Privacidade</NuxtLink>
            <NuxtLink to="/termos" class="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold hover:bg-surface-2"><FileText class="size-4 text-muted" aria-hidden="true" /> Termos de uso</NuxtLink>
            <button class="flex min-h-10 w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-danger hover:bg-danger-soft" @click="emit('logout')">
              <LogOut class="size-4" aria-hidden="true" /> Sair
            </button>
          </div>
        </details>
      </template>

      <div v-else class="flex items-center gap-2">
        <NuxtLink to="/entrar" class="flex min-h-10 items-center rounded-xl px-4 font-semibold text-white/90 hover:bg-white/10">Entrar</NuxtLink>
        <UiButton to="/cadastro" variant="go">Criar conta</UiButton>
      </div>
    </nav>
  </header>
</template>
