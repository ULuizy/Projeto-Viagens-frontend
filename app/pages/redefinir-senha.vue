<script setup lang="ts">
import { t } from '~/i18n'
useSeoMeta({ title: t('Nova senha'), robots: 'noindex' })

const api = useApi()
const auth = useAuthStore()
const route = useRoute()
const password = ref('')
const done = ref(false)
// O código vem depois de `#`, que o navegador não envia ao servidor.
const link = computed(() => new URLSearchParams(route.hash.slice(1)))
const valid = computed(() => Boolean(link.value.get('uid') && link.value.get('token')))

const { run: reset, pending, error } = useAction(async () => {
  await api.auth.resetPassword({ uid: link.value.get('uid')!, token: link.value.get('token')!, password: password.value })
  await auth.clearSession() // a troca encerra todas as sessões
  done.value = true
})
</script>

<template>
  <AccountAuthCard :title="t('Criar nova senha')" :subtitle="t('Escolha uma senha que você não usa em outros sites.')">
    <ClientOnly>
      <div v-if="done" class="space-y-4">
        <UiAlert level="success">{{ t('Senha alterada. Entre com a nova senha.') }}</UiAlert>
        <UiButton to="/entrar" size="lg" block>{{ t('Entrar') }}</UiButton>
      </div>
      <UiAlert v-else-if="!valid" level="error">{{ t('Link incompleto. Peça um novo em “Esqueci minha senha”.') }}</UiAlert>
      <form v-else class="space-y-4" @submit.prevent="reset()">
        <UiAlert v-if="error" level="error">{{ error.fieldError('password') ?? error.message }}</UiAlert>
        <div>
          <label for="password" class="field-label">{{ t('Nova senha') }}</label>
          <UiPasswordInput id="password" v-model="password" autocomplete="new-password" :placeholder="t('Digite a nova senha')" />
        </div>
        <UiButton type="submit" size="lg" block :loading="pending">{{ t('Salvar senha') }}</UiButton>
      </form>
    </ClientOnly>
    <template #footer>
      <NuxtLink to="/esqueci-senha" class="font-bold text-brand hover:underline">{{ t('Pedir um novo link') }}</NuxtLink>
    </template>
  </AccountAuthCard>
</template>
