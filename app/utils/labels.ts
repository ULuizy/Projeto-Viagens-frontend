/** Rótulos em pt-BR para os valores do contrato da API. */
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
  transport: 'Transporte',
  accommodation: 'Hospedagem',
  restaurant: 'Restaurantes',
  attraction: 'Passeios',
}

export const KIND_LABELS: Record<OfferKind, string> = {
  flight: 'Avião',
  bus: 'Ônibus',
  hotel: 'Hotel',
  pousada: 'Pousada',
  hostel: 'Hostel',
  apartment: 'Apartamento / casa',
  restaurant: 'Restaurante',
  attraction: 'Atração',
}

export const DIRECTION_LABELS: Record<Direction, string> = { outbound: 'Ida', return: 'Volta' }

export const DATA_KIND_LABELS: Record<DataKind, string> = {
  real: 'Preço consultado',
  estimate: 'Estimativa',
  demo: 'Demonstração',
}

export const PRICE_UNIT_LABELS: Record<PriceUnit, string> = {
  per_person: 'por pessoa',
  per_night: 'por diária',
  per_stay: 'pela estadia',
  per_group: 'para o grupo',
}

export const HIGHLIGHT_LABELS: Record<Highlight, string> = {
  cheapest: 'Mais econômica',
  best_value: 'Melhor custo-benefício',
  fastest: 'Mais rápida',
}

export const SORT_LABELS: Record<OfferSort, string> = {
  best_value: 'Melhor custo-benefício',
  price: 'Menor custo',
  '-rating': 'Melhor avaliação',
  duration: 'Menor duração',
  stops: 'Menos escalas',
  departure: 'Horário de partida',
}

export const SEARCH_STATUS_LABELS: Record<SearchStatus, string> = {
  pending: 'Na fila',
  running: 'Pesquisando',
  completed: 'Concluída',
  partial: 'Concluída com falhas',
  failed: 'Falhou',
}

export const BUDGET_TYPE_LABELS: Record<BudgetType, string> = {
  total: 'Total para o grupo',
  per_person: 'Por pessoa',
}

export const TRANSPORT_LABELS: Record<TransportPreference, string> = {
  any: 'Sem preferência',
  plane: 'Avião',
  bus: 'Ônibus',
}

export const ACCOMMODATION_LABELS: Record<AccommodationType, string> = {
  any: 'Sem preferência',
  hotel: 'Hotel',
  pousada: 'Pousada',
  hostel: 'Hostel',
  apartment: 'Apartamento / casa',
}

export const INTEREST_LABELS: Record<Interest, string> = {
  culture: 'Cultura e museus',
  nature: 'Natureza e parques',
  beach: 'Praia',
  gastronomy: 'Gastronomia',
  nightlife: 'Vida noturna',
  shopping: 'Compras',
  adventure: 'Aventura',
  history: 'História',
}

/** Converte um mapa de rótulos em opções para <select>. */
export function toOptions<T extends string>(labels: Record<T, string>) {
  return (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }))
}
