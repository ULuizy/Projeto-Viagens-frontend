import type { MyPlan, Plans } from '~/types'
import type { ApiClient } from './client'

export const plansApi = (client: ApiClient) => ({
  get: () => client.get<Plans>('/plans/'),
  /** Plano do usuário logado e quanto já usou no período. */
  mine: () => client.get<MyPlan>('/plans/me/'),
})
