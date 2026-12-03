/**
 * Em que etapa está o planejamento de uma viagem e qual é o próximo passo.
 * Regra única usada pelo Início e pela tela da viagem, para os dois sempre dizerem a mesma coisa.
 * Só usa fatos conhecidos (pesquisa feita? opções encontradas? roteiro criado?), sem inventar progresso.
 */
import { t } from '../i18n'
import type { SearchJob } from '~/types'

export type TripStepId = 'search' | 'compare' | 'itinerary'

export interface TripStep {
  id: TripStepId
  label: string
  done: boolean
  /** Etapa que o usuário deve fazer agora (apenas uma). */
  current: boolean
}

export type TripNextAction =
  | { kind: 'search', label: string, hint: string }
  | { kind: 'watch', label: string, hint: string }
  | { kind: 'generate', label: string, hint: string }
  | { kind: 'itinerary', label: string, hint: string }

export interface TripProgress {
  steps: TripStep[]
  next: TripNextAction
  /** 0 a 100, para a barra de progresso. */
  percent: number
}

type JobLike = Pick<SearchJob, 'status' | 'offers_count'> & { is_finished?: boolean }

export function tripProgress(job: JobLike | null | undefined, itineraryCount: number): TripProgress {
  const searched = Boolean(job)
  const running = Boolean(job) && job!.is_finished === false
  const found = searched && !running && (job!.offers_count ?? 0) > 0
  const hasItinerary = itineraryCount > 0

  // Ter um roteiro implica que as etapas anteriores já ficaram para trás (ele pode ter sido criado vazio, sem pesquisa).
  const flags: Record<TripStepId, boolean> = { search: (searched && !running) || hasItinerary, compare: found || hasItinerary, itinerary: hasItinerary }
  const labels: Record<TripStepId, string> = { search: t('Pesquisar'), compare: t('Comparar'), itinerary: t('Roteiro') }
  const order: TripStepId[] = ['search', 'compare', 'itinerary']
  const firstOpen = order.find(id => !flags[id])
  const steps = order.map<TripStep>(id => ({ id, label: labels[id], done: flags[id], current: id === firstOpen }))

  let next: TripNextAction
  if (hasItinerary) next = { kind: 'itinerary', label: t('Abrir roteiro'), hint: t('Revise dias, custos e personalize com a IA.') }
  else if (running) next = { kind: 'watch', label: t('Acompanhar pesquisa'), hint: t('Estamos buscando as melhores opções.') }
  else if (found) next = { kind: 'generate', label: t('Montar roteiro'), hint: t('Monte um roteiro dia a dia com as melhores opções.') }
  else if (searched) next = { kind: 'search', label: t('Pesquisar de novo'), hint: t('A última pesquisa não encontrou opções. Tente novamente.') }
  else next = { kind: 'search', label: t('Pesquisar opções'), hint: t('Compare voos, hospedagens, restaurantes e passeios.') }

  const done = steps.filter(s => s.done).length
  return { steps, next, percent: Math.round((done / steps.length) * 100) }
}

/** Dias até a viagem: positivo = faltam, 0 = hoje, negativo = já começou. Usa só a data (sem fuso). */
export function daysUntil(startDate: string, today = new Date().toISOString().slice(0, 10)): number {
  const ms = Date.parse(`${startDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)
  return Math.round(ms / 86_400_000)
}
