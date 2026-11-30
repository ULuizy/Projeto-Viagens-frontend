import type { components } from '~/types/api'
import type { Paginated } from '~/types'
import type { ApiClient } from './client'

type Favorite = components['schemas']['Favorite']

export const favoritesApi = (client: ApiClient) => ({
  list: (page = 1) => client.get<Paginated<Favorite>>('/favorites/', { page, page_size: 100 }),
  ids: () => client.get<{ offer_ids: number[] }>('/favorites/ids/'),
  add: (offer: number) => client.post<Favorite>('/favorites/', { offer }),
  remove: (offer: number) => client.delete(`/favorites/${offer}/`),
})
