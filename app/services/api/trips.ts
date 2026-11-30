import type { Paginated, Trip, TripRequest } from '~/types'
import type { ApiClient } from './client'

export const tripsApi = (client: ApiClient) => ({
  list: (page = 1) => client.get<Paginated<Trip>>('/trips/', { page }),
  get: (id: number) => client.get<Trip>(`/trips/${id}/`),
  create: (body: TripRequest) => client.post<Trip>('/trips/', body),
  update: (id: number, body: Partial<TripRequest>) => client.patch<Trip>(`/trips/${id}/`, body),
  remove: (id: number) => client.delete(`/trips/${id}/`),
})
