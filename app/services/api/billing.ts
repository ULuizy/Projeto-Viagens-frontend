import type { Language } from '../../i18n'
import type { BillingOverview, Currency, PaidPlan, Payment } from '~/types'
import type { ApiClient } from './client'

/** Cobrança: o pagamento acontece na página do Stripe; aqui só se pede o endereço e se confirma o retorno. */
export const billingApi = (client: ApiClient) => ({
  overview: () => client.get<BillingOverview>('/billing/'),
  checkout: (plan: PaidPlan, currency: Currency, language: Language) => client.post<{ url: string }>('/billing/checkout/', { plan, currency, language }),
  portal: (language: Language) => client.post<{ url: string }>('/billing/portal/', { language }),
  confirm: (sessionId: string) => client.post<Payment>('/billing/confirm/', { session_id: sessionId }),
})
