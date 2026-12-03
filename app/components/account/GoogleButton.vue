<script setup lang="ts">
import { currentLocale, t } from '~/i18n'
/**
 * Botão do Google. Pede um nonce ao backend, obtém o ID token e o entrega a `submit`.
 * O nonce vale uma tentativa: depois de cada uma (ou antes de expirar) o botão é preparado de novo.
 */
import { type GoogleCredential, loadGoogleIdentity, nativeGoogleToken } from '~/services/google/identity'
import { ApiError } from '~/services/api/client'

const props = withDefaults(defineProps<{
  submit: (payload: GoogleCredential) => Promise<unknown>
  text?: 'signin_with' | 'signup_with' | 'continue_with'
}>(), { text: 'continue_with' })

const LABELS = { signin_with: t('Fazer login com o Google'), signup_with: t('Inscrever-se com o Google'), continue_with: t('Continuar com o Google') }
const RENEW_MS = 9 * 60 * 1000

const { ids } = useGoogleSignIn()
const { isDark } = useTheme()
const api = useApi()
const native = isNativeApp()
const host = ref<HTMLElement | null>(null)
const pending = ref(false)
const error = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true

async function send(payload: GoogleCredential) {
  pending.value = true
  error.value = ''
  try {
    await props.submit(payload)
  }
  catch (e) {
    error.value = e instanceof ApiError ? (e.fieldError('password') ?? e.message) : (e as Error).message
    if (!native) await prepare()
  }
  finally {
    pending.value = false
  }
}

async function prepare() {
  clearTimeout(timer)
  try {
    const [google, { nonce }] = await Promise.all([loadGoogleIdentity(), api.auth.googleNonce()])
    if (!alive || !host.value) return
    google.initialize({
      client_id: ids.web,
      nonce,
      ux_mode: 'popup',
      use_fedcm_for_button: true,
      auto_select: false,
      callback: ({ credential }: { credential: string }) => send({ credential, nonce }),
    })
    host.value.replaceChildren()
    google.renderButton(host.value, {
      type: 'standard', size: 'large', shape: 'pill', text: props.text, locale: currentLocale(),
      theme: isDark.value ? 'filled_black' : 'outline',
      width: String(Math.min(host.value.clientWidth || 320, 400)),
    })
    timer = setTimeout(prepare, RENEW_MS)
  }
  catch (e) {
    error.value = e instanceof Error ? e.message : t('Não foi possível carregar o login do Google.')
  }
}

async function signInNative() {
  pending.value = true
  error.value = ''
  try {
    const { nonce } = await api.auth.googleNonce()
    const credential = await nativeGoogleToken(ids, nonce)
    if (credential) await send({ credential, nonce })
  }
  catch (e) {
    error.value = e instanceof Error ? e.message : t('Não foi possível entrar com o Google.')
  }
  finally {
    pending.value = false
  }
}

onMounted(() => {
  if (!native) void prepare()
})
watch(isDark, () => {
  if (!native) void prepare()
})
onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
})
</script>

<template>
  <div class="space-y-2">
    <UiAlert v-if="error" level="error">{{ error }}</UiAlert>
    <UiButton v-if="native" variant="secondary" size="lg" block :loading="pending" class="px-3! text-base!" @click="signInNative()">
      <svg viewBox="0 0 48 48" class="size-5" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.5 13.7 17.8 9.5 24 9.5z" />
        <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.6z" />
        <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.2-13.4-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" />
      </svg>
      {{ LABELS[text] }}
    </UiButton>
    <div v-else ref="host" :class="['flex min-h-11 w-full justify-center', pending && 'pointer-events-none opacity-60']" />
  </div>
</template>
