import { defineStore } from 'pinia'

export type NotificationLevel = 'success' | 'info' | 'warning' | 'error'

export interface AppNotification {
  id: number
  level: NotificationLevel
  message: string
}

/** Mensagens rápidas (toasts) exibidas pelo layout, com retorno tátil no app nativo. */
export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref<AppNotification[]>([])
  let nextId = 1

  function dismiss(id: number) {
    items.value = items.value.filter(item => item.id !== id)
  }

  function notify(message: string, level: NotificationLevel = 'success', timeout = 4500) {
    const id = nextId++
    items.value.push({ id, level, message })
    const haptics = useHaptics()
    if (level === 'success') void haptics.success()
    else if (level !== 'info') void haptics.warning()
    if (timeout > 0 && import.meta.client) setTimeout(() => dismiss(id), timeout)
  }

  return { items, notify, dismiss }
})
