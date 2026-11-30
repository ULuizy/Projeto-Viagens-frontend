import type { components } from '~/types/api'
import type { ApiClient } from './client'

export const notificationsApi = (client: ApiClient) => ({
  list: () => client.get<components['schemas']['NotificationList']>('/notifications/'),
  markAllRead: () => client.post<void>('/notifications/read/'),
})
