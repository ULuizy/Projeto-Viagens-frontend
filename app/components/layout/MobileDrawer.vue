<script setup lang="ts">
import { t } from '~/i18n'
/** Menu lateral do celular (botão ☰). Usa <dialog>: foco preso, Esc fecha, fundo inerte. */
import { Crown, FileText, Image, Lock, LogIn, LogOut, MapPinned, UserPlus, X } from '~/icons'

const open = defineModel<boolean>({ required: true })
const emit = defineEmits<{ logout: [] }>()
const auth = useAuthStore()
const signedIn = useSignedIn()
const route = useRoute()
const dialog = ref<HTMLDialogElement>()
const drawerItems = [
  ...BOTTOM_NAV,
  { to: '/viagens/nova', label: t('Planejar viagem'), icon: MapPinned, match: (p: string) => p === '/viagens/nova' },
  { to: '/planos', label: t('Planos'), icon: Crown, match: (p: string) => p.startsWith('/planos') },
]

watch(open, (value) => {
  if (value && !dialog.value?.open) dialog.value?.showModal()
  if (!value && dialog.value?.open) dialog.value.close()
})
watch(() => route.fullPath, () => (open.value = false))
</script>

<template>
  <dialog
    ref="dialog"
    class="drawer m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-transparent p-0 text-fg backdrop:bg-navy/50"
    :aria-label="t('Menu')"
    @close="open = false"
    @click="(e) => e.target === dialog && (open = false)"
  >
    <div class="flex h-full flex-col bg-surface shadow-2xl">
      <div class="flex items-center justify-between bg-navy px-4 pt-[calc(var(--sat)+1rem)] pb-4 text-white">
        <BrandLogo on-dark size="sm" />
        <button class="flex size-11 items-center justify-center rounded-xl hover:bg-white/10" :aria-label="t('Fechar menu')" @click="open = false">
          <X class="size-6" aria-hidden="true" />
        </button>
      </div>

      <nav class="flex-1 overflow-y-auto p-3" :aria-label="t('Menu do app')">
        <template v-if="signedIn">
          <NuxtLink to="/conta" class="flex items-center gap-3 rounded-xl px-3 pt-2 pb-3 hover:bg-surface-2">
            <AccountUserAvatar :user="auth.user" size="md" />
            <span class="min-w-0 text-sm text-muted">{{ t('Olá,') }} <strong class="block truncate text-base text-fg">{{ auth.user?.username }}</strong></span>
          </NuxtLink>
          <NuxtLink
            v-for="item in drawerItems"
            :key="item.to"
            :to="item.to"
            :class="['flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold', item.match(route.path) ? 'bg-brand-soft text-brand-soft-fg' : 'hover:bg-surface-2']"
          >
            <component :is="item.icon" class="size-5" aria-hidden="true" /> {{ t(item.label) }}
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/entrar" class="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-surface-2"><LogIn class="size-5" aria-hidden="true" /> {{ t('Entrar') }}</NuxtLink>
          <NuxtLink to="/cadastro" class="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-surface-2"><UserPlus class="size-5" aria-hidden="true" /> {{ t('Criar conta') }}</NuxtLink>
          <NuxtLink to="/explorar" class="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-surface-2"><MapPinned class="size-5" aria-hidden="true" /> {{ t('Descobrir destinos') }}</NuxtLink>
          <NuxtLink to="/planos" class="flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-surface-2"><Crown class="size-5" aria-hidden="true" /> {{ t('Planos') }}</NuxtLink>
        </template>
        <hr class="my-3 border-line">
        <NuxtLink to="/privacidade" class="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2"><Lock class="size-5" aria-hidden="true" /> {{ t('Privacidade') }}</NuxtLink>
        <NuxtLink to="/termos" class="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2"><FileText class="size-5" aria-hidden="true" /> {{ t('Termos de uso') }}</NuxtLink>
        <NuxtLink to="/creditos" class="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-surface-2"><Image class="size-5" aria-hidden="true" /> {{ t('Créditos das fotos') }}</NuxtLink>
      </nav>

      <div v-if="signedIn" class="border-t border-line p-3 pb-[calc(var(--sab)+0.75rem)]">
        <button class="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 font-semibold text-danger hover:bg-danger-soft" @click="emit('logout')">
          <LogOut class="size-5" aria-hidden="true" /> {{ t('Sair') }}
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.drawer[open] {
  animation: drawer-in 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes drawer-in {
  from {
    transform: translateX(-100%);
  }
}
</style>
