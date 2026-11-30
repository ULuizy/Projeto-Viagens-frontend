import type { AuthResponse, LoginRequest, RegisterRequest, User } from '~/types'
import type { ApiClient } from './client'

/**
 * Autenticação. No navegador o refresh token trafega em cookie HttpOnly;
 * no app nativo ele é enviado no corpo (`refresh`), vindo do armazenamento seguro.
 */
export const authApi = (client: ApiClient) => ({
  register: (body: RegisterRequest) => client.post<AuthResponse>('/auth/register/', body),
  login: (body: LoginRequest) => client.post<AuthResponse>('/auth/login/', body),
  refresh: (refresh?: string | null) => client.post<AuthResponse>('/auth/refresh/', refresh ? { refresh } : {}),
  logout: (refresh?: string | null) => client.post<void>('/auth/logout/', refresh ? { refresh } : {}),
  me: () => client.get<User>('/auth/me/'),
  deleteAccount: () => client.delete('/auth/me/'),
})
