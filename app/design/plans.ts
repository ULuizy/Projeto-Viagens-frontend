/**
 * Planos. Limites e preços vêm da API (`/plans/`); aqui ficam os textos (em português, que é a chave da tradução),
 * que devem seguir `travel-backend/MODELO_DE_NEGOCIOS.md`. O pagamento é feito na página do Stripe (só no site).
 */
import { formatMoney } from '../utils/format'
import type { Translate } from '../i18n'
import type { BillingInfo, Currency, PaidPlan, Plans } from '~/types'

export const PAYMENT_STATUS: Record<string, string> = {
  pending: 'Aguardando pagamento', paid: 'Pago', failed: 'Falhou', expired: 'Expirado', refunded: 'Reembolsado', disputed: 'Contestado',
}

export const SUBSCRIPTION_STATUS: Record<string, string> = {
  active: 'Ativa', trialing: 'Em teste', past_due: 'Pagamento em atraso',
}

export const USAGE_LABELS: Record<string, string> = { search: 'Pesquisas', deals: 'Comparações de preço', ai: 'Pedidos à IA' }

export const PLAN_NAMES = { free: 'Gratuito', pass: 'Passe Viagem', agency: 'Agência' } as const

export const PAID_PLANS: { key: PaidPlan, summary: string, period: string, action: string }[] = [
  {
    key: 'pass',
    summary: 'Mais uso para quem está montando a viagem. Não renova sozinho.',
    period: 'pagamento único · vale {days} dias',
    action: 'Comprar passe',
  },
  {
    key: 'agency',
    summary: 'Para agentes e agências que atendem vários clientes.',
    period: 'por mês · cancele quando quiser',
    action: 'Assinar',
  },
]

export const INCLUDED_IN_ALL = [
  'Viagens ilimitadas',
  'Voos, hospedagens, restaurantes e passeios',
  'Roteiro dia a dia com custos e orçamento',
  'Passagens de ônibus informadas por você',
  'Compartilhar o roteiro por link',
  'Favoritos e notificações',
]

export const PLAN_QUESTIONS = [
  {
    title: 'O que conta em cada limite?',
    items: [
      'Pesquisa: buscar as opções de uma viagem, incluindo restaurantes e passeios quando você os abre. Se falhar por inteiro, não conta.',
      'Comparação de preço: ver os preços por site de uma hospedagem, onde comprar um voo ou carregar mais hospedagens.',
      'Pedido à IA: pedir sugestões para um roteiro. Se a IA falhar, não conta.',
      'Montar, editar e compartilhar roteiros não consome limite.',
    ],
  },
  {
    title: 'Quando os limites voltam?',
    items: [
      'Gratuito e Agência: no dia 1º de cada mês. Passe: os limites valem para todo o período dele.',
      'Um passe novo pode ser comprado quando um limite acabar ou o prazo terminar.',
    ],
  },
  {
    title: 'Pagamento, cancelamento e reembolso',
    items: [
      'O pagamento é feito na página segura do Stripe. Não guardamos dados de cartão.',
      'Agência: cancele quando quiser; o acesso vai até o fim do período pago. Se a cobrança falhar, há alguns dias de tolerância.',
      'Você pode desistir em até 7 dias da compra e receber o valor de volta (Código de Defesa do Consumidor, art. 49).',
      'Pix ou boleto, quando oferecidos, podem demorar a confirmar. Em outra moeda, seu banco pode cobrar conversão e impostos.',
    ],
  },
  {
    title: 'Links de parceiros',
    items: ['Alguns botões de reserva são links de parceiros, sempre identificados: o app pode receber comissão. A compra é feita no site do fornecedor.'],
  },
]

/** Moeda em que o plano será cobrado: a da região, se houver preço nela; senão, real. Nunca converte. */
export function chargeCurrency(billing: BillingInfo | undefined, plan: PaidPlan, wanted: Currency): Currency {
  return billing && !billing.prices.some(p => p.plan === plan && p.currency === wanted) ? 'brl' : wanted
}

/** Preço à venda de um plano na moeda, ou `null` se não é vendido nela. */
export function priceFor(billing: BillingInfo | undefined, plan: PaidPlan, currency: Currency, locale = 'pt-BR'): string | null {
  const price = billing?.prices.find(p => p.plan === plan && p.currency === currency)
  return price ? formatMoney(price.amount, currency.toUpperCase(), locale) : null
}

export interface PlanRow {
  label: string
  free: string
  pass: string
  agency: string
}

const QUOTAS = [
  { label: 'Pesquisas', key: 'searches' },
  { label: 'Comparações de preço', key: 'comparisons' },
  { label: 'Pedidos à IA', key: 'ai' },
] as const

/** O que muda entre os planos. Sem a resposta da API, não inventa números. O período fica no cabeçalho. */
export function planComparison(plans: Plans | null | undefined, t: Translate): PlanRow[] {
  const quantity = (value: number | null | undefined) =>
    value === undefined ? '…' : value === null ? t('Sem limite') : String(value)
  const soon = t('Em breve')
  return [
    ...QUOTAS.map(({ label, key }) => ({
      label: t(label),
      free: quantity(plans?.free[key]),
      pass: quantity(plans?.pass_plan[key]),
      agency: quantity(plans?.agency[key]),
    })),
    { label: t('Roteiro em PDF'), free: '—', pass: soon, agency: soon },
    { label: t('PDF com marca da agência'), free: '—', pass: '—', agency: soon },
  ]
}
