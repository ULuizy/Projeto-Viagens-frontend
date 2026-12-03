import { defineStore } from 'pinia'
import { authApi } from '~/services/api/auth'
import { createApiClient, toApiError } from '~/services/api/client'
import { platformHeaders } from '~/services/api/platformHeaders'
import { getRefreshTokenStore } from '~/services/session/refreshTokenStore'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '~/types'

/**
 * Sessão do usuário.
 *
 * O access token (curta duração) fica apenas em memória. O refresh token fica em
 * cookie HttpOnly (navegador) ou no Keychain/Keystore (app nativo); nunca em localStorage.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)
  const isAuthenticated = computed(() => accessToken.value !== null)

  let initPromise: Promise<void> | null = null
  let refreshPromise: Promise<boolean> | null = null

  function api() {
    const { apiBase } = useRuntimeConfig().public
    return authApi(createApiClient({ baseURL: apiBase, getToken: () => accessToken.value, headers: platformHeaders() }))
  }

  async function setSession(response: AuthResponse) {
    accessToken.value = response.access
    user.value = response.user
    if (response.refresh) await getRefreshTokenStore().set(response.refresh)
  }

  async function clearSession() {
    accessToken.value = null
    user.value = null
    await getRefreshTokenStore().clear()
  }

  /**
   * Renova o access token; chamadas simultâneas compartilham a mesma renovação.
   * Só descarta a sessão quando o servidor a recusa (401). Sem internet, com limite de
   * requisições ou erro do servidor, mantém o refresh token guardado para tentar depois
   * (essencial no app: abrir sem sinal não pode apagar a sessão do Keychain/Keystore).
   */
  function refresh(): Promise<boolean> {
    refreshPromise ??= (async () => {
      try {
        const stored = await getRefreshTokenStore().get()
        await setSession(await api().refresh(stored))
        return true
      }
      catch (error) {
        if (toApiError(error).status === 401) await clearSession()
        else accessToken.value = null
        return false
      }
      finally {
        refreshPromise = null
      }
    })()
    return refreshPromise
  }

  /** Restaura a sessão ao abrir o app (uma única vez). */
  function init(): Promise<void> {
    initPromise ??= refresh().then(() => undefined)
    return initPromise
  }

  async function login(body: LoginRequest) {
    await setSession(await api().login(body))
  }

  async function register(body: RegisterRequest) {
    await setSession(await api().register(body))
  }

  async function googleLogin(body: { credential: string, nonce: string }) {
    await setSession(await api().google(body))
  }

  /** Relê os dados da conta (ex.: depois de confirmar o e-mail). */
  async function reloadUser() {
    if (accessToken.value) user.value = await api().me()
  }

  async function logout() {
    try {
      await api().logout(await getRefreshTokenStore().get())
    }
    finally {
      await clearSession()
    }
  }

  async function deleteAccount() {
    await api().deleteAccount()
    await clearSession()
  }

  return { user, accessToken, isAuthenticated, init, refresh, login, register, googleLogin, logout, deleteAccount, clearSession, reloadUser }
})
