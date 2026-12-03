import { t } from '../i18n'
import { toApiError } from '~/services/api/client'
import type { ItineraryDetail, Offer, OfferCategory, OfferSort } from '~/types'

/** Ordenação usada em cada bloco do painel (destaques reais calculados pelo backend). */
const SECTION_SORT: Record<OfferCategory, OfferSort> = {
  transport: 'price',
  accommodation: 'best_value',
  restaurant: '-rating',
  attraction: '-rating',
}

/**
 * Dados do painel de uma viagem: viagem, última pesquisa, ofertas por categoria e o
 * roteiro mais recente (com resumo de custos e alertas calculados no backend).
 */
export function useTripDashboard(tripId: Ref<number | null | undefined>) {
  const api = useApi()

  return useAsyncData(
    () => `trip-dashboard-${tripId.value ?? 'none'}`,
    async () => {
      if (!tripId.value) return null
      const id = tripId.value
      const [trip, itineraries, job] = await Promise.all([
        api.trips.get(id),
        api.itineraries.listByTrip(id),
        api.search.latest(id).catch((e) => {
          if (toApiError(e).status === 404) return null
          throw e
        }),
      ])
      const offers: Record<OfferCategory, Offer[]> = { transport: [], accommodation: [], restaurant: [], attraction: [] }
      if (job) {
        const categories = Object.keys(offers) as OfferCategory[]
        const searched = categories.filter(category => !job.pending_categories.includes(category))
        const lists = await Promise.all(searched.map(category => api.search.offers(job.id, { category, sort: SECTION_SORT[category] })))
        searched.forEach((category, index) => (offers[category] = lists[index]!.results))
      }
      const first = itineraries.results[0]
      const itinerary: ItineraryDetail | null = first ? await api.itineraries.get(first.id) : null
      return { trip, job, offers, itinerary, itineraries: itineraries.results }
    },
    { server: false, watch: [tripId] },
  )
}

/** Adicionar uma oferta a um dia do roteiro (usado no painel e na comparação). */
export function useAddToItinerary(onDone?: () => void) {
  const api = useApi()
  return useAction(async (offer: Offer, itineraryId: number, dayId: number) => {
    await api.itineraries.addItem(itineraryId, { offer: offer.id, day: dayId })
    useNotificationsStore().notify(t('“{a}” entrou no roteiro! ✅', { a: offer.title }))
    onDone?.()
  }, { notifyError: true })
}
