<script setup lang="ts">
import { t } from '~/i18n'
import { UserPlus } from '~/icons'

definePageMeta({ middleware: 'guest' })
useSeoMeta({ title: () => t('Criar conta'), description: t('Crie sua conta gratuita e comece a planejar sua viagem.') })

const auth = useAuthStore()
const form = reactive({ username: '', email: '', password: '' })
const accepted = ref(false)

const { run: register, pending, error } = useAction(async () => {
  await auth.register(form)
  useNotificationsStore().notify(t('Conta criada. Boas viagens! ✈️'))
  await navigateTo('/viagens/nova')
})
</script>

<template>
  <AccountAuthCard :title="t('Crie sua conta')" :subtitle="t('Grátis. Leva menos de um minuto.')">
    <form class="space-y-4" novalidate @submit.prevent="register()">
      <UiAlert v-if="error && !Object.keys(error.fields).length" level="error">{{ error.message }}</UiAlert>
      <UiField id="username" :label="t('Usuário')" :error="error?.fieldError('username')">
        <template #default="{ invalid, describedby }">
          <input id="username" v-model.trim="form.username" autocomplete="username" autocapitalize="none" spellcheck="false" :placeholder="t('Escolha um usuário')" required class="field-control" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
        </template>
      </UiField>
      <UiField id="email" :label="t('E-mail')" :error="error?.fieldError('email')">
        <template #default="{ invalid, describedby }">
          <input id="email" v-model.trim="form.email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" :placeholder="t('voce@exemplo.com')" required class="field-control" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
        </template>
      </UiField>
      <UiField
        id="password"
        :label="t('Senha')"
        :error="error?.fieldError('password') ?? error?.fieldError('non_field_errors')"
        :hint="t('Mínimo de 8 caracteres, sem ser apenas números.')"
      >
        <template #default="{ invalid, describedby }">
          <UiPasswordInput id="password" v-model="form.password" autocomplete="new-password" :placeholder="t('Crie uma senha')" :invalid="invalid" :describedby="describedby" />
        </template>
      </UiField>
      <label class="flex cursor-pointer items-start gap-3 text-sm text-muted">
        <input v-model="accepted" type="checkbox" required class="mt-0.5 size-5 shrink-0 accent-[var(--brand)]">
        <span>
          {{ t('Li e aceito os') }} <NuxtLink to="/termos" class="font-semibold text-brand underline">{{ t('Termos de uso') }}</NuxtLink>
          {{ t('e a') }} <NuxtLink to="/privacidade" class="font-semibold text-brand underline">{{ t('Política de privacidade') }}</NuxtLink>.
        </span>
      </label>
      <UiButton type="submit" size="lg" block :loading="pending" :disabled="!accepted" :icon="UserPlus">{{ t('Criar conta') }}</UiButton>
    </form>
    <AccountGoogleSignIn next="/viagens/nova" text="signup_with" />
    <template #footer>
      {{ t('Já tem conta?') }} <NuxtLink to="/entrar" class="font-bold text-brand hover:underline">{{ t('Entrar') }}</NuxtLink>
    </template>
  </AccountAuthCard>
</template>
