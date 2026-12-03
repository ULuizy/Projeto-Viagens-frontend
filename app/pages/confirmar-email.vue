<script setup lang="ts">
useSeoMeta({ title: 'Confirmar e-mail', robots: 'noindex' })

const api = useApi()
const auth = useAuthStore()
const route = useRoute()
const state = ref<'wait' | 'ok' | 'error'>('wait')

// Só confirma com um toque: leitores automáticos de e-mail que abrem links não confirmam por engano.
const { run: confirm, pending, error } = useAction(async () => {
  await api.auth.verifyEmail(new URLSearchParams(route.hash.slice(1)).get('token') ?? '')
  state.value = 'ok'
  await auth.reloadUser().catch(() => {})
})
</script>

<template>
  <AccountAuthCard title="Confirmar e-mail" subtitle="Só falta um toque.">
    <div class="space-y-4">
      <UiAlert v-if="state === 'ok'" level="success">E-mail confirmado. Boas viagens!</UiAlert>
      <UiAlert v-else-if="error" level="error">{{ error.fieldError('token') ?? error.message }}</UiAlert>
      <UiButton v-if="state === 'ok'" to="/inicio" size="lg" block>Ir para o início</UiButton>
      <UiButton v-else size="lg" block :loading="pending" @click="confirm()">Confirmar meu e-mail</UiButton>
    </div>
  </AccountAuthCard>
</template>
