import { t } from '../i18n'
import { toApiError } from '~/services/api/client'
import type { OfferCategory } from '~/types'

/**
 * Ações do planejamento de uma viagem, compartilhadas entre o Início e a tela da viagem:
 * iniciar a pesquisa (e abrir os resultados) e montar o roteiro automático.
 */
/**
 * Antes do roteiro automático, busca o que ficou para depois (restaurantes e passeios) e espera terminar.
 * É parte da mesma pesquisa. Se falhar, o roteiro é montado com o que já existe.
 */
export async function completeSearch(api: ReturnType<typeof useApi>, tripId: number) {
  try {
    let job = await api.search.latest(tripId)
    if (!job.is_finished || !job.pending_categories.length) return
    job = await api.search.fetchCategories(job.id, job.pending_categories as OfferCategory[])
    for (let attempt = 0; !job.is_finished && attempt < 30; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 1500))
      job = await api.search.status(job.id)
    }
  }
  catch (error) {
    const { status } = toApiError(error)
    if (status !== 404 && status !== 409) useNotificationsStore().notify(t('Não foi possível buscar restaurantes e passeios agora.'), 'warning')
  }
}

export function useTripActions(tripId: MaybeRefOrGetter<number>) {
  const api = useApi()

  const search = useAction(async () => {
    const id = toValue(tripId)
    const job = await api.search.start(id)
    await navigateTo({ path: `/viagens/${id}/pesquisa`, query: { pesquisa: job.id } })
  }, { notifyError: true })

  const generate = useAction(async () => {
    await completeSearch(api, toValue(tripId))
    const itinerary = await api.itineraries.create(toValue(tripId), { generate: true })
    useNotificationsStore().notify(t('Roteiro pronto! Revise os horários e o orçamento. ✨'))
    await navigateTo(`/roteiros/${itinerary.id}`)
  }, { notifyError: true })

  return { search, generate }
}
