<script setup lang="ts">
import { t } from '~/i18n'
/** Volta da página do Stripe. Quem libera o plano é o servidor, depois de consultar o Stripe. */
import type { Payment } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'solid' })
useHead({ title: () => t('Pagamento') })

const api = useApi()
const auth = useAuthStore()
const sessionId = String(useRoute().query.session_id ?? '')
const payment = ref<Payment | null>(null)

const { run: confirm, pending, error } = useAction(async () => {
  payment.value = await api.billing.confirm(sessionId)
  if (payment.value.status === 'paid') await auth.reloadUser().catch(() => {})
})
onMounted(() => {
  if (sessionId) void confirm()
})
</script>

<template>
  <div class="mx-auto max-w-lg space-y-4 text-center">
    <h1 class="font-display text-3xl font-extrabold">{{ t('Pagamento') }}</h1>
    <UiAlert v-if="!sessionId" level="error">{{ t('Endereço incompleto. Veja a situação do pagamento em Planos.') }}</UiAlert>
    <UiAlert v-else-if="error" level="error">{{ error.message }}</UiAlert>
    <p v-else-if="pending || !payment" class="text-muted" role="status">{{ t('Confirmando com o Stripe…') }}</p>
    <UiAlert v-else-if="payment.status === 'paid'" level="success">{{ t('Pagamento confirmado. Seu plano está liberado. Boas viagens!') }}</UiAlert>
    <UiAlert v-else-if="payment.status === 'pending'" level="info">{{ t('Ainda aguardando a confirmação do pagamento. Você será avisado quando o plano for liberado.') }}</UiAlert>
    <UiAlert v-else level="warning">{{ t('Situação do pagamento: {status}. Nada foi liberado.', { status: t(PAYMENT_STATUS[payment.status ?? 'pending'] ?? '') }) }}</UiAlert>
    <UiButton v-if="sessionId && !pending && payment?.status !== 'paid'" variant="secondary" block @click="confirm()">{{ t('Verificar de novo') }}</UiButton>
    <UiButton to="/planos" size="lg" block>{{ t('Ver meu plano') }}</UiButton>
  </div>
</template>
