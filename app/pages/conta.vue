<script setup lang="ts">
import { t } from '~/i18n'
import { Camera, ChevronRight, Crown, FileText, Heart, Image, Lock, LogOut, Moon, ShieldAlert, Sun, Trash2 } from '~/icons'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: t('Perfil') })

const auth = useAuthStore()
const dialogs = useDialogsStore()
const notifications = useNotificationsStore()

const { run: logout, pending: leaving } = useAction(async () => {
  await auth.logout()
  notifications.notify(t('Você saiu da sua conta.'), 'info')
  await navigateTo(isNativeApp() ? '/entrar' : '/')
}, { notifyError: true })

const { run: deleteAccount, pending: deleting } = useAction(async () => {
  const ok = await dialogs.confirm({
    title: t('Excluir sua conta?'),
    message: t('Sua conta, viagens, pesquisas, roteiros e favoritos serão apagados permanentemente. Não é possível desfazer.'),
    confirmLabel: t('Excluir minha conta'),
    danger: true,
  })
  if (!ok) return
  await auth.deleteAccount()
  notifications.notify(t('Sua conta e seus dados foram excluídos.'), 'info')
  await navigateTo(isNativeApp() ? '/entrar' : '/')
}, { notifyError: true })

const api = useApi()
const PLAN_NAMES = { free: t('Gratuito'), pass: t('Passe Viagem'), agency: t('Agência') } as const
const { run: resend, pending: resending } = useAction(async () => {
  await api.auth.resendVerification()
  notifications.notify(t('Enviamos o link de confirmação para o seu e-mail.'))
}, { notifyError: true })

const { isDark, toggle: toggleTheme } = useTheme()
const avatar = useAvatarUpload()
const fileInput = ref<HTMLInputElement | null>(null)
async function onPick(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = '' // permite escolher o mesmo arquivo de novo
  if (file) await avatar.upload.run(file)
}

const links = [
  { to: '/favoritos', label: t('Favoritos'), icon: Heart, tone: 'text-danger' },
  { to: '/planos', label: t('Planos e assinaturas'), icon: Crown, tone: 'text-purple' },
  { to: '/privacidade', label: t('Política de privacidade'), icon: Lock, tone: 'text-muted' },
  { to: '/termos', label: t('Termos de uso'), icon: FileText, tone: 'text-muted' },
  { to: '/creditos', label: t('Créditos das fotos'), icon: Image, tone: 'text-muted' },
]
</script>

<template>
  <div class="mx-auto grid max-w-2xl grid-cols-1 items-start gap-5">
    <section class="flex flex-col items-center gap-1 text-center">
      <div class="relative">
        <AccountUserAvatar :user="auth.user" size="xl" eager :class="['ring-4 ring-surface', avatar.pending.value && 'opacity-60']" />
        <button
          type="button"
          class="tap absolute -right-1 -bottom-1 flex size-10 items-center justify-center rounded-full bg-brand text-on-brand shadow-float ring-2 ring-surface hover:bg-brand-strong disabled:opacity-60"
          :disabled="avatar.pending.value"
          :aria-label="t('Alterar foto de perfil')"
          @click="fileInput?.click()"
        >
          <Camera class="size-5" aria-hidden="true" />
        </button>
        <input ref="fileInput" type="file" class="sr-only" tabindex="-1" :accept="AVATAR_ACCEPT" aria-hidden="true" @change="onPick">
      </div>
      <h1 class="mt-2 max-w-full truncate font-display text-2xl font-extrabold">{{ auth.user?.username }}</h1>
      <p class="max-w-full truncate text-muted">{{ auth.user?.email }}</p>
      <p class="text-xs text-muted">{{ t('No {a} desde {b}', { a: BRAND.name, b: formatDate(auth.user?.date_joined) }) }}</p>
      <button
        v-if="auth.user?.avatar"
        type="button"
        class="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-danger hover:underline disabled:opacity-60"
        :disabled="avatar.pending.value"
        @click="avatar.remove.run()"
      >
        <Trash2 class="size-4" aria-hidden="true" /> {{ t('Remover foto') }}
      </button>
      <p class="sr-only" role="status" aria-live="polite">{{ avatar.pending.value ? t('Enviando foto…') : '' }}</p>
    </section>

    <UiAlert v-if="auth.user && !auth.user.email_verified" level="warning">
      {{ t('Seu e-mail ainda não foi confirmado.') }}
      <button type="button" class="ml-1 inline-flex min-h-8 items-center font-bold underline disabled:opacity-60" :disabled="resending" @click="resend()">{{ t('Reenviar link') }}</button>
    </UiAlert>

    <NuxtLink to="/planos" class="tap flex items-center gap-3 rounded-(--radius-card) bg-gradient-to-r from-navy to-navy-2 p-4 text-white shadow-float">
      <Crown class="size-7 shrink-0 text-amber-300" aria-hidden="true" />
      <span class="min-w-0 flex-1">
        <span class="block font-display font-extrabold">{{ t('Plano {a}', { a: PLAN_NAMES[auth.user?.plan ?? 'free'] }) }}</span>
        <span class="block text-sm text-white/80">{{ t('Veja seu uso e o que cada plano inclui') }}</span>
      </span>
      <span class="rounded-xl bg-amber-300 px-3.5 py-2 text-sm font-bold text-navy">{{ t('Ver planos') }}</span>
    </NuxtLink>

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
          <button class="tap flex min-h-14 w-full items-center gap-3 px-5 text-left hover:bg-surface-2" role="switch" :aria-checked="isDark" @click="toggleTheme()">
            <component :is="isDark ? Sun : Moon" class="size-5 text-muted" aria-hidden="true" />
            <span class="flex-1 font-semibold">{{ t('Tema escuro') }}</span>
            <span :class="['relative h-6 w-11 rounded-full transition-colors', isDark ? 'bg-brand' : 'bg-neutral-soft']" aria-hidden="true">
              <span :class="['absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform', isDark && 'translate-x-5']" />
            </span>
          </button>
        </li>
      </ul>
    </UiCard>

    <AccountGoogleConnection />

    <UiButton variant="secondary" size="lg" block :icon="LogOut" :loading="leaving" @click="logout()">{{ t('Sair') }}</UiButton>

    <UiCard :title="t('Excluir conta')" :icon="ShieldAlert">
      <p class="mb-4 text-sm text-muted">
        {{ t('Remove permanentemente sua conta e todos os dados associados (viagens, pesquisas, roteiros e favoritos), conforme a LGPD.') }}
      </p>
      <UiButton variant="danger" :loading="deleting" @click="deleteAccount()">{{ t('Excluir minha conta e meus dados') }}</UiButton>
    </UiCard>

    <AccountAppVersion />
  </div>
</template>
