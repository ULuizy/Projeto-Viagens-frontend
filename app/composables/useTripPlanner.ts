import { t } from '../i18n'
import { toApiError } from '~/services/api/client'
/**
 * Planejamento rápido (tela inicial): cria a viagem, inicia a pesquisa só nas
 * categorias escolhidas e abre os resultados. Visitantes têm o rascunho guardado
 * (sessionStorage, sem dados sensíveis) e seguem para o cadastro.
 */
import type { AccommodationType, BudgetType, Interest, OfferCategory, TransportPreference } from '~/types'

export type IncludeOption = 'plane' | 'bus' | 'accommodation' | 'restaurant' | 'attraction'

export interface PlannerDraft {
  origin: string
  destination: string
  start_date: string
  end_date: string
  travelers: number
  budget: string
  budget_type: BudgetType
  include: IncludeOption[]
  accommodation_type: AccommodationType
  interests: Interest[]
}

const DRAFT_KEY = 'tripplanner-draft'

export function emptyDraft(): PlannerDraft {
  return {
    origin: '',
    destination: '',
    start_date: '',
    end_date: '',
    travelers: 1,
    budget: '',
    budget_type: 'per_person',
    include: ['plane', 'accommodation', 'restaurant', 'attraction'],
    accommodation_type: 'any',
    interests: [],
  }
}

/** Converte as escolhas da tela em preferência de transporte e categorias de pesquisa. */
export function planFromInclude(include: IncludeOption[]): { transport: TransportPreference, categories: OfferCategory[] } {
  const plane = include.includes('plane')
  const bus = include.includes('bus')
  const transport: TransportPreference = plane && !bus ? 'plane' : bus && !plane ? 'bus' : 'any'
  const categories: OfferCategory[] = []
  if (plane || bus) categories.push('transport')
  for (const c of ['accommodation', 'restaurant', 'attraction'] as const) {
    if (include.includes(c)) categories.push(c)
  }
  return { transport, categories }
}

export function validateDraft(draft: PlannerDraft): string | null {
  if (!draft.origin.trim() || !draft.destination.trim()) return t('Informe a origem e o destino.')
  if (!draft.start_date || !draft.end_date) return t('Escolha as datas da viagem.')
  if (draft.end_date < draft.start_date) return t('A data de volta não pode ser anterior à de ida.')
  if (!(Number(draft.budget) > 0)) return t('Informe o orçamento.')
  if (!draft.include.length) return t('Escolha pelo menos um item para incluir no roteiro.')
  return null
}

export function saveDraft(draft: PlannerDraft) {
  if (import.meta.client) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function takeDraft(): PlannerDraft | null {
  if (!import.meta.client) return null
  const raw = sessionStorage.getItem(DRAFT_KEY)
  sessionStorage.removeItem(DRAFT_KEY)
  try {
    return raw ? { ...emptyDraft(), ...JSON.parse(raw) } : null
  }
  catch {
    return null
  }
}

export function useTripPlanner() {
  const auth = useAuthStore()
  const api = useApi()

  return useAction(async (draft: PlannerDraft) => {
    if (!auth.isAuthenticated) {
      saveDraft(draft)
      useNotificationsStore().notify(t('Crie sua conta grátis para montar o roteiro. Guardamos o que você preencheu.'), 'info')
      await navigateTo({ path: '/cadastro', query: { next: '/viagens/nova' } })
      return
    }
    const { transport, categories } = planFromInclude(draft.include)
    const trip = await api.trips.create({
      origin: draft.origin.trim(),
      destination: draft.destination.trim(),
      start_date: draft.start_date,
      end_date: draft.end_date,
      travelers: draft.travelers,
      budget: String(draft.budget),
      budget_type: draft.budget_type,
      transport_preference: transport,
      accommodation_type: draft.accommodation_type,
      interests: draft.interests,
    })
    // A viagem já foi criada: se a pesquisa for recusada (ex.: cota diária), abre a viagem em vez de deixar criar outra.
    try {
      const job = await api.search.start(trip.id, categories)
      await navigateTo({ path: `/viagens/${trip.id}/pesquisa`, query: { pesquisa: job.id } })
    }
    catch (e) {
      useNotificationsStore().notify(toApiError(e).message, 'error')
      await navigateTo(`/viagens/${trip.id}`)
    }
  }, { notifyError: true })
}
