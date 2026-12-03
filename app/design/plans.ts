/**
 * Planos. Os limites de todos vêm da API (`/plans/`); aqui ficam textos e preços, que devem seguir
 * `travel-backend/MODELO_DE_NEGOCIOS.md`. Não há cobrança no app: os pagos ainda não estão à venda
 * (o plano de uma conta é definido no admin).
 */
import type { Plans } from '~/types'

export const FREE_FEATURES = [
  'Crie, edite e exclua quantas viagens quiser',
  'Comparação de voos, hospedagem, restaurantes e passeios',
  'Passagens de ônibus que você encontrar entram no orçamento',
  'Roteiro automático dia a dia, com custos e saldo do orçamento',
  'Sugestões da IA, aplicadas só quando você confirma',
  'Compartilhamento do roteiro por link',
  'Favoritos e notificações',
]

export const PAID_PLANS = [
  {
    key: 'pass',
    name: 'Passe Viagem',
    audience: 'Tudo do gratuito, com mais uso. Vale para qualquer viagem da sua conta',
    price: 'R$ 29,90',
    period: 'pagamento único, vale 90 dias',
    features: ['Mais pesquisas, comparações e pedidos à IA (veja a tabela)', 'Roteiro em PDF (em desenvolvimento)'],
  },
  {
    key: 'agency',
    name: 'Agência',
    audience: 'Tudo do gratuito, para agências e agentes de viagem',
    price: 'R$ 249',
    period: 'por mês',
    features: ['Volume mensal para atender vários clientes (veja a tabela)', 'Roteiro em PDF com a marca da agência (em desenvolvimento)'],
  },
]

export const PLAN_TERMS = [
  { term: 'Pesquisa', text: 'Buscar as opções de uma viagem. Restaurantes e passeios são buscados quando você abre, dentro da mesma pesquisa. Se a pesquisa falhar por inteiro, não conta.' },
  { term: 'Comparação de preço ou página extra', text: 'Ver os preços por site de uma hospedagem, “onde comprar” um voo ou carregar mais hospedagens. Reabrir um resultado recente não conta de novo.' },
  { term: 'Pedido à IA', text: 'Pedir sugestões para ajustar um roteiro. Se a IA falhar, não conta.' },
]

export interface PlanRow {
  label: string
  /** `true` = incluído, `false` = não incluído; texto = quantidade ou condição. */
  free: string | boolean
  pass: string | boolean
  agency: string | boolean
}

const EVERY_PLAN = [
  'Criar e editar viagens',
  'Comparar voos, hospedagens, restaurantes e passeios',
  'Roteiro dia a dia, custos e saldo do orçamento',
  'Informar passagens de ônibus',
  'Compartilhar roteiro por link',
  'Favoritos e notificações',
]

const QUOTAS = [
  { label: 'Pesquisas', key: 'searches' },
  { label: 'Comparações de preço e páginas extras', key: 'comparisons' },
  { label: 'Pedidos à IA', key: 'ai' },
] as const

/** O que cada plano acessa. Sem a resposta da API, não inventa números. */
export function planComparison(plans?: Plans | null): PlanRow[] {
  const quantity = (value: number | null | undefined, period: string) =>
    value === undefined ? `Limite ${period}` : value === null ? 'Sem limite' : `${value} ${period === 'mensal' ? 'por mês' : period}`
  const passPeriod = plans ? `em ${plans.pass_days} dias` : 'por passe'
  return [
    ...EVERY_PLAN.map(label => ({ label, free: true, pass: true, agency: true })),
    ...QUOTAS.map(({ label, key }) => ({
      label,
      free: quantity(plans?.free[key], 'mensal'),
      pass: quantity(plans?.pass_plan[key], passPeriod),
      agency: quantity(plans?.agency[key], 'mensal'),
    })),
    { label: 'Roteiro em PDF (em desenvolvimento)', free: false, pass: true, agency: true },
    { label: 'PDF com a marca da agência (em desenvolvimento)', free: false, pass: false, agency: true },
  ]
}
