/**
 * Ações do planejamento de uma viagem, compartilhadas entre o Início e a tela da viagem:
 * iniciar a pesquisa (e abrir os resultados) e montar o roteiro automático.
 */
export function useTripActions(tripId: MaybeRefOrGetter<number>) {
  const api = useApi()

  const search = useAction(async () => {
    const id = toValue(tripId)
    const job = await api.search.start(id)
    await navigateTo({ path: `/viagens/${id}/pesquisa`, query: { pesquisa: job.id } })
  }, { notifyError: true })

  const generate = useAction(async () => {
    const itinerary = await api.itineraries.create(toValue(tripId), { generate: true })
    useNotificationsStore().notify('Roteiro pronto! Revise os horários e o orçamento. ✨')
    await navigateTo(`/roteiros/${itinerary.id}`)
  }, { notifyError: true })

  return { search, generate }
}
