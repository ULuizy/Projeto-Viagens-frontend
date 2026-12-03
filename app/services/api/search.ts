import type { FlightOptions, ManualBusOffer, Offer, OfferCategory, OfferFilters, OfferList, PriceComparison, SearchJob } from '~/types'
import type { ApiClient } from './client'

export const searchApi = (client: ApiClient) => ({
  /** Inicia uma pesquisa assíncrona (HTTP 202). */
  start: (tripId: number, categories?: OfferCategory[]) =>
    client.post<SearchJob>(`/trips/${tripId}/search/`, categories ? { categories } : {}),
  /** Última pesquisa da viagem (erro 404 se nunca houve pesquisa). */
  latest: (tripId: number) => client.get<SearchJob>(`/trips/${tripId}/search/`),
  status: (jobId: number) => client.get<SearchJob>(`/search/${jobId}/`),
  offers: (jobId: number, filters: OfferFilters) =>
    client.get<OfferList>(`/search/${jobId}/offers/`, { ...filters }),
  /** Pesquisa categorias deixadas para depois (mesma pesquisa: não consome cota). */
  fetchCategories: (jobId: number, categories: OfferCategory[]) =>
    client.post<SearchJob>(`/search/${jobId}/categories/`, { categories }),
  /** Carrega a próxima página de hospedagens (uma consulta à fonte). */
  more: (jobId: number) => client.post<SearchJob>(`/search/${jobId}/more/`, {}),
  /** Preço e link de cada site para uma hospedagem (uma consulta à fonte). */
  compare: (offerId: number) => client.post<PriceComparison>(`/offers/${offerId}/deals/`, {}),
  /** Vendedores e link direto de um voo (uma consulta à fonte). */
  flightOptions: (offerId: number) => client.post<FlightOptions>(`/offers/${offerId}/flight-options/`, {}),
  /** Passagem de ônibus que o próprio usuário encontrou. */
  addBusOffer: (tripId: number, body: ManualBusOffer) => client.post<Offer>(`/trips/${tripId}/bus-offers/`, body),
  removeManualOffer: (offerId: number) => client.delete(`/offers/${offerId}/`),
})
