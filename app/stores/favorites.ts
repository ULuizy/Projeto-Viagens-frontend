import { t } from '../i18n'
import { defineStore } from 'pinia'

/**
 * IDs das ofertas favoritadas (para os corações em todo o app).
 * A lista completa vem da API na página Favoritos; aqui guardamos só o necessário.
 */
export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref(new Set<number>())
  const loaded = ref(false)

  async function load(force = false) {
    if (loaded.value && !force) return
    const { offer_ids } = await useApi().favorites.ids()
    ids.value = new Set(offer_ids)
    loaded.value = true
  }

  function has(offerId: number) {
    return ids.value.has(offerId)
  }

  /** Alterna o favorito com atualização otimista (desfaz se a API falhar). */
  async function toggle(offerId: number) {
    const api = useApi().favorites
    const was = has(offerId)
    const next = new Set(ids.value)
    if (was) next.delete(offerId)
    else next.add(offerId)
    ids.value = next
    try {
      if (was) await api.remove(offerId)
      else await api.add(offerId)
      if (!was) useNotificationsStore().notify(t('Salvo nos favoritos.'))
    }
    catch (error) {
      const rollback = new Set(ids.value)
      if (was) rollback.add(offerId)
      else rollback.delete(offerId)
      ids.value = rollback
      throw error
    }
  }

  function reset() {
    ids.value = new Set()
    loaded.value = false
  }

  return { ids, loaded, load, has, toggle, reset }
})
