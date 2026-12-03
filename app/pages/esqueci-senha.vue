<script setup lang="ts">
import { t } from '~/i18n'
import { LogIn } from '~/icons'

useSeoMeta({ title: t('Recuperar senha'), robots: 'noindex' })

const api = useApi()
const email = ref('')
const sent = ref('')
const { run: send, pending, error } = useAction(async () => {
  sent.value = (await api.auth.forgotPassword(email.value.trim())).message
})
</script>

<template>
  <AccountAuthCard :title="t('Esqueceu a senha?')" :subtitle="t('Enviamos um link para você criar outra.')">
    <UiAlert v-if="sent" level="success">{{ sent }}</UiAlert>
    <form v-else class="space-y-4" @submit.prevent="send()">
      <UiAlert v-if="error" level="error">{{ error.fieldError('email') ?? error.message }}</UiAlert>
      <div>
        <label for="email" class="field-label">{{ t('E-mail da conta') }}</label>
        <input id="email" v-model="email" type="email" autocomplete="email" required class="field-control">
      </div>
      <UiButton type="submit" size="lg" block :loading="pending">{{ t('Enviar link') }}</UiButton>
    </form>
    <template #footer>
      <NuxtLink to="/entrar" class="inline-flex items-center gap-1 font-bold text-brand hover:underline"><LogIn class="size-4" aria-hidden="true" /> {{ t('Voltar para entrar') }}</NuxtLink>
    </template>
  </AccountAuthCard>
</template>
