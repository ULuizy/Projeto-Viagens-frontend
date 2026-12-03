import type {
  AiResponse,
  Itinerary,
  ItineraryDetail,
  ItineraryItem,
  ItineraryItemCreate,
  ItineraryItemPatch,
  Paginated,
  SharedItinerary,
} from '~/types'
import type { ApiClient } from './client'

export const itinerariesApi = (client: ApiClient) => ({
  listByTrip: (tripId: number) => client.get<Paginated<Itinerary>>(`/trips/${tripId}/itineraries/`),
  create: (tripId: number, body: { name?: string, generate: boolean }) =>
    client.post<ItineraryDetail>(`/trips/${tripId}/itineraries/`, body),
  get: (id: number) => client.get<ItineraryDetail>(`/itineraries/${id}/`),
  rename: (id: number, name: string) => client.patch<Itinerary>(`/itineraries/${id}/`, { name }),
  remove: (id: number) => client.delete(`/itineraries/${id}/`),
  /** Link público (sem dados pessoais) e revogação dele. */
  share: (id: number) => client.post<{ share_url: string }>(`/itineraries/${id}/share/`),
  unshare: (id: number) => client.delete(`/itineraries/${id}/share/`),
  shared: (token: string) => client.get<SharedItinerary>(`/shared/${encodeURIComponent(token)}/`),
  /** Sugestões da IA: não alteram o roteiro (o usuário decide o que aplicar). */
  aiSuggestions: (id: number, message = '') =>
    client.post<AiResponse>(`/itineraries/${id}/ai-suggestions/`, { message }),
  addItem: (id: number, body: ItineraryItemCreate) => client.post<ItineraryItem>(`/itineraries/${id}/items/`, body),
  updateItem: (itemId: number, body: ItineraryItemPatch) =>
    client.patch<ItineraryItem>(`/itinerary-items/${itemId}/`, body),
  moveItem: (itemId: number, direction: 'up' | 'down') =>
    client.post<ItineraryItem>(`/itinerary-items/${itemId}/move/`, { direction }),
  removeItem: (itemId: number) => client.delete(`/itinerary-items/${itemId}/`),
})
