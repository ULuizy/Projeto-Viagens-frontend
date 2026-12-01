<script setup lang="ts">
import { Camera, ChevronRight, Crown, FileText, Heart, Image, Lock, LogOut, ShieldAlert, Trash2 } from '~/icons'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: 'Perfil' })

const auth = useAuthStore()
const dialogs = useDialogsStore()
const notifications = useNotificationsStore()

const { run: logout, pending: leaving } = useAction(async () => {
  await auth.logout()
  notifications.notify('Você saiu da sua conta.', 'info')
  await navigateTo(isNativeApp() ? '/entrar' : '/')
}, { notifyError: true })

const { run: deleteAccount, pending: deleting } = useAction(async () => {
  const ok = await dialogs.confirm({
    title: 'Excluir sua conta?',
    message: 'Sua conta, viagens, pesquisas, roteiros e favoritos serão apagados permanentemente. Não é possível desfazer.',
    confirmLabel: 'Excluir minha conta',
    danger: true,
  })
  if (!ok) return
  await auth.deleteAccount()
  notifications.notify('Sua conta e seus dados foram excluídos.', 'info')
  await navigateTo(isNativeApp() ? '/entrar' : '/')
}, { notifyError: true })

const avatar = useAvatarUpload()
const fileInput = ref<HTMLInputElement | null>(null)
async function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // permite escolher o mesmo arquivo de novo
  if (file) await avatar.upload.run(file)
}

const links = [
  { to: '/favoritos', label: 'Favoritos', icon: Heart, tone: 'text-danger' },
  { to: '/planos', label: 'Planos', icon: Crown, tone: 'text-purple' },
  { to: '/privacidade', label: 'Política de privacidade', icon: Lock, tone: 'text-muted' },
  { to: '/termos', label: 'Termos de uso', icon: FileText, tone: 'text-muted' },
  { to: '/creditos', label: 'Créditos das fotos', icon: Image, tone: 'text-muted' },
]
</script>

<template>
  <div class="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
    <section class="card flex items-center gap-4 p-5 lg:col-span-2">
      <div class="relative shrink-0">
        <AccountUserAvatar :user="auth.user" size="xl" eager :class="avatar.pending.value && 'opacity-60'" />
        <button
          type="button"
          class="tap absolute -right-1 -bottom-1 flex size-10 items-center justify-center rounded-full bg-brand text-on-brand shadow-float ring-2 ring-surface hover:bg-brand-hover disabled:opacity-60"
          :disabled="avatar.pending.value"
          aria-label="Alterar foto de perfil"
          @click="fileInput?.click()"
        >
          <Camera class="size-5" aria-hidden="true" />
        </button>
        <input ref="fileInput" type="file" class="sr-only" tabindex="-1" :accept="AVATAR_ACCEPT" aria-hidden="true" @change="onPick">
      </div>
      <div class="min-w-0">
        <h1 class="truncate font-display text-2xl font-extrabold">{{ auth.user?.username }}</h1>
        <p class="truncate text-muted">{{ auth.user?.email }}</p>
        <p class="text-xs text-muted">No {{ BRAND.name }} desde {{ formatDate(auth.user?.date_joined) }} · Plano Gratuito</p>
        <button
          v-if="auth.user?.avatar"
          type="button"
          class="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-danger hover:underline disabled:opacity-60"
          :disabled="avatar.pending.value"
          @click="avatar.remove.run()"
        >
          <Trash2 class="size-4" aria-hidden="true" /> Remover foto
        </button>
        <p class="sr-only" role="status" aria-live="polite">{{ avatar.pending.value ? 'Enviando foto…' : '' }}</p>
      </div>
    </section>

    <UiCard :padded="false">
      <ul class="divide-y divide-line">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" class="tap flex min-h-14 items-center gap-3 px-5 hover:bg-surface-2">
            <component :is="link.icon" :class="['size-5', link.tone]" aria-hidden="true" />
            <span class="flex-1 font-semibold">{{ link.label }}</span>
            <ChevronRight class="size-5 text-muted" aria-hidden="true" />
          </NuxtLink>
        </li>
        <li>
          <button class="tap flex min-h-14 w-full items-center gap-3 px-5 text-left hover:bg-surface-2" :disabled="leaving" @click="logout()">
            <LogOut class="size-5 text-muted" aria-hidden="true" />
            <span class="flex-1 font-semibold">Sair</span>
          </button>
        </li>
      </ul>
    </UiCard>

    <UiCard title="Excluir conta" :icon="ShieldAlert">
      <p class="mb-4 text-sm text-muted">
        Remove permanentemente sua conta e todos os dados associados (viagens, pesquisas, roteiros e favoritos), conforme a LGPD.
      </p>
      <UiButton variant="danger" :loading="deleting" @click="deleteAccount()">Excluir minha conta e meus dados</UiButton>
    </UiCard>
  </div>
</template>
