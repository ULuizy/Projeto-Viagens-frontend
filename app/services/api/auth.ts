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
  googleNonce: () => client.post<{ nonce: string }>('/auth/google/nonce/'),
  google: (body: { credential: string, nonce: string }) => client.post<AuthResponse>('/auth/google/', body),
  googleConnect: (body: { credential: string, nonce: string, password: string }) => client.post<User>('/auth/google/connect/', body),
  googleDisconnect: (body: { password: string }) => client.post<User>('/auth/google/disconnect/', body),
  me: () => client.get<User>('/auth/me/'),
  forgotPassword: (email: string) => client.post<{ message: string }>('/auth/password/forgot/', { email }),
  resetPassword: (body: { uid: string, token: string, password: string }) => client.post<void>('/auth/password/reset/', body),
  verifyEmail: (token: string) => client.post<void>('/auth/email/verify/', { token }),
  resendVerification: () => client.post<void>('/auth/email/resend/'),
  deleteAccount: () => client.delete('/auth/me/'),
  /** Foto de perfil: multipart; o servidor valida, reprocessa (WebP 96/256/512) e devolve o usuário atualizado. */
  uploadAvatar: (file: Blob) => {
    const form = new FormData()
    form.append('file', file, file.type === 'image/webp' ? 'avatar.webp' : 'avatar')
    return client.post<User>('/auth/me/avatar/', form)
  },
  removeAvatar: () => client.delete<User>('/auth/me/avatar/'),
})
