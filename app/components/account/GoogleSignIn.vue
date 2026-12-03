<script setup lang="ts">
import { t } from '~/i18n'
/** Bloco "ou continue com o Google" das telas de entrada e cadastro. Não aparece se o login não estiver configurado. */
import type { GoogleCredential } from '~/services/google/identity'

const props = defineProps<{ next: string, text?: 'signin_with' | 'signup_with' | 'continue_with' }>()

const auth = useAuthStore()
const { available } = useGoogleSignIn()

async function submit(payload: GoogleCredential) {
  await auth.googleLogin(payload)
  await navigateTo(props.next)
}
</script>

<template>
  <div v-if="available" class="mt-5 space-y-3">
    <div class="flex items-center gap-3 text-xs font-semibold text-muted" aria-hidden="true">
      <span class="h-px flex-1 bg-line" /> {{ t('ou') }} <span class="h-px flex-1 bg-line" />
    </div>
    <AccountGoogleButton :submit="submit" :text="text" />
    <p class="text-center text-xs text-muted">
      {{ t('Ao continuar com o Google, você aceita os') }} <NuxtLink to="/termos" class="font-semibold text-brand underline">{{ t('Termos de uso') }}</NuxtLink>
      e a <NuxtLink to="/privacidade" class="font-semibold text-brand underline">{{ t('Política de privacidade') }}</NuxtLink>.
    </p>
  </div>
</template>
