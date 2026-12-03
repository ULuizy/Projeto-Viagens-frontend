<script setup lang="ts">
import { t } from '~/i18n'
/** Perfil: conectar ou desconectar a conta Google. Mudar a forma de entrar exige confirmar a senha. */
import type { GoogleCredential } from '~/services/google/identity'

const auth = useAuthStore()
const api = useApi()
const notifications = useNotificationsStore()
const { available } = useGoogleSignIn()
const password = ref('')
const connected = computed(() => auth.user?.google_email)

async function connect(payload: GoogleCredential) {
  if (!password.value) throw new Error(t('Digite sua senha antes de conectar o Google.'))
  auth.user = await api.auth.googleConnect({ ...payload, password: password.value })
  password.value = ''
  notifications.notify(t('Conta Google conectada.'), 'success')
}

const { run: disconnect, pending, error } = useAction(async () => {
  auth.user = await api.auth.googleDisconnect({ password: password.value })
  password.value = ''
  notifications.notify(t('Conta Google desconectada.'), 'info')
})
</script>

<template>
  <UiCard v-if="auth.user && (connected || available)" :title="t('Login com Google')">
    <p class="mb-3 text-sm text-muted">
      <template v-if="connected">{{ t('Conectado a') }} <strong class="break-all">{{ connected }}</strong>.</template>
      <template v-else>{{ t('Conecte sua conta Google para entrar com um toque. Confirme sua senha para continuar.') }}</template>
      <template v-if="!auth.user.has_password"> {{ t('Esta conta entra somente pelo Google.') }}</template>
    </p>
    <form v-if="auth.user.has_password" class="space-y-3" @submit.prevent="connected && disconnect()">
      <UiAlert v-if="error" level="error">{{ error.fieldError('password') ?? error.message }}</UiAlert>
      <div>
        <label for="google-password" class="field-label">{{ t('Sua senha') }}</label>
        <UiPasswordInput id="google-password" v-model="password" autocomplete="current-password" />
      </div>
      <UiButton v-if="connected" type="submit" variant="secondary" block :loading="pending" :disabled="!password">{{ t('Desconectar Google') }}</UiButton>
      <AccountGoogleButton v-else :submit="connect" />
    </form>
  </UiCard>
</template>
