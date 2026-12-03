<script setup lang="ts">
import { LogIn } from '~/icons'

definePageMeta({ middleware: 'guest' })
useSeoMeta({ title: 'Entrar', robots: 'noindex' })

const auth = useAuthStore()
const route = useRoute()
const form = reactive({ username: '', password: '' })

/** Só aceita redirecionamentos internos (evita open redirect). */
function nextPath() {
  const next = route.query.next
  return typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/inicio'
}

const { run: login, pending, error } = useAction(async () => {
  await auth.login(form)
  await navigateTo(nextPath())
})
</script>

<template>
  <AccountAuthCard title="Bem-vindo de volta" subtitle="Entre para continuar planejando suas viagens.">
    <form class="space-y-4" @submit.prevent="login()">
      <UiAlert v-if="error" level="error">{{ error.fieldError('non_field_errors') ?? error.message }}</UiAlert>
      <div>
        <label for="username" class="field-label">Usuário</label>
        <input id="username" v-model.trim="form.username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Digite seu usuário" required class="field-control">
      </div>
      <div>
        <label for="password" class="field-label">Senha</label>
        <UiPasswordInput id="password" v-model="form.password" autocomplete="current-password" placeholder="Digite sua senha" />
        <p class="mt-2 text-right text-sm"><NuxtLink to="/esqueci-senha" class="font-semibold text-brand hover:underline">Esqueci minha senha</NuxtLink></p>
      </div>
      <UiButton type="submit" size="lg" block :loading="pending" :icon="LogIn">Entrar</UiButton>
    </form>
    <AccountGoogleSignIn :next="nextPath()" />
    <template #footer>
      Ainda não tem conta?
      <NuxtLink to="/cadastro" class="font-bold text-brand hover:underline">Criar conta grátis</NuxtLink>
    </template>
  </AccountAuthCard>
</template>
