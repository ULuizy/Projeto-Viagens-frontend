/** Rótulos em pt-BR para os valores do contrato da API. */
import { t } from '../i18n'
import type {
  AccommodationType,
  BudgetType,
  DataKind,
  Direction,
  Highlight,
  Interest,
  OfferCategory,
  OfferKind,
  OfferSort,
  PriceUnit,
  SearchStatus,
  TransportPreference,
} from '~/types'

export const CATEGORY_LABELS: Record<OfferCategory, string> = {
  get transport() { return t('Transporte') },
  get accommodation() { return t('Hospedagem') },
  get restaurant() { return t('Restaurantes') },
  get attraction() { return t('Passeios') },
}

export const KIND_LABELS: Record<OfferKind, string> = {
  get flight() { return t('Avião') },
  get bus() { return t('Ônibus') },
  get hotel() { return t('Hotel') },
  get pousada() { return t('Pousada') },
  get hostel() { return t('Hostel') },
  get apartment() { return t('Apartamento / casa') },
  get restaurant() { return t('Restaurante') },
  get attraction() { return t('Atração') },
}

export const DIRECTION_LABELS: Record<Direction, string> = { get outbound() { return t('Ida') }, get return() { return t('Volta') } }

export const DATA_KIND_LABELS: Record<DataKind, string> = {
  get real() { return t('Preço consultado') },
  get estimate() { return t('Estimativa') },
  get demo() { return t('Demonstração') },
}

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  get per_person() { return t('por pessoa') },
  get per_night() { return t('por diária') },
  per_stay: 'pela estadia',
  get per_group() { return t('para o grupo') },
}

export const HIGHLIGHT_LABELS: Record<Highlight, string> = {
  get cheapest() { return t('Mais econômica') },
  get best_value() { return t('Melhor custo-benefício') },
  get fastest() { return t('Mais rápida') },
}

export const SORT_LABELS: Record<OfferSort, string> = {
  get best_value() { return t('Melhor custo-benefício') },
  get price() { return t('Menor custo') },
  get '-rating'() { return t('Melhor avaliação') },
  get duration() { return t('Menor duração') },
  get stops() { return t('Menos escalas') },
  get departure() { return t('Horário de partida') },
}

export const SEARCH_STATUS_LABELS: Record<SearchStatus, string> = {
  get pending() { return t('Na fila') },
  get running() { return t('Pesquisando') },
  get completed() { return t('Concluída') },
  get partial() { return t('Concluída com falhas') },
  get failed() { return t('Falhou') },
}

export const BUDGET_TYPE_LABELS: Record<BudgetType, string> = {
  get total() { return t('Total para o grupo') },
  get per_person() { return t('Por pessoa') },
}

export const TRANSPORT_LABELS: Record<TransportPreference, string> = {
  get any() { return t('Sem preferência') },
  get plane() { return t('Avião') },
  get bus() { return t('Ônibus') },
}

export const ACCOMMODATION_LABELS: Record<AccommodationType, string> = {
  get any() { return t('Sem preferência') },
  get hotel() { return t('Hotel') },
  get pousada() { return t('Pousada') },
  get hostel() { return t('Hostel') },
  get apartment() { return t('Apartamento / casa') },
}

export const INTEREST_LABELS: Record<Interest, string> = {
  get culture() { return t('Cultura e museus') },
  get nature() { return t('Natureza e parques') },
  get beach() { return t('Praia') },
  get gastronomy() { return t('Gastronomia') },
  get nightlife() { return t('Vida noturna') },
  get shopping() { return t('Compras') },
  get adventure() { return t('Aventura') },
  get history() { return t('História') },
}

/** Converte um mapa de rótulos em opções para <select>. */
export function toOptions<T extends string>(labels: Record<T, string>) {
  return (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }))
}
