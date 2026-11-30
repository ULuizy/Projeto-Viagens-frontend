import { defineStore } from 'pinia'
import type { AppNotice } from '~/types'

const MIN_INTERVAL = 60_000

/** Notificações do sino (ex.: pesquisa concluída). Atualiza ao navegar, no máximo 1x por minuto. */
export const useInboxStore = defineStore('inbox', () => {
  const items = ref<AppNotice[]>([])
  const unread = ref(0)
  let lastFetch = 0

  async function refresh(force = false) {
    if (!force && Date.now() - lastFetch < MIN_INTERVAL) return
    lastFetch = Date.now()
    const data = await useApi().notifications.list()
    items.value = data.results
    unread.value = data.unread_count
  }

  async function markAllRead() {
    if (!unread.value) return
    unread.value = 0
    items.value = items.value.map(item => ({ ...item, is_read: true }))
    await useApi().notifications.markAllRead()
  }

  function reset() {
    items.value = []
    unread.value = 0
    lastFetch = 0
  }

  return { items, unread, refresh, markAllRead, reset }
})
