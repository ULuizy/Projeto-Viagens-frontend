import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'

// Auto-imports do Nuxt usados pela store.
vi.stubGlobal('ref', ref)
vi.stubGlobal('computed', computed)
vi.stubGlobal('useRuntimeConfig', () => ({ public: { apiBase: 'http://api' } }))

const tokenStore = vi.hoisted(() => ({ value: 'refresh-guardado' as string | null }))
const refreshMock = vi.hoisted(() => vi.fn())

vi.mock('~/services/session/refreshTokenStore', () => ({
  getRefreshTokenStore: () => ({
    get: async () => tokenStore.value,
    set: async (token: string) => void (tokenStore.value = token),
    clear: async () => void (tokenStore.value = null),
  }),
}))
vi.mock('~/services/api/auth', () => ({ authApi: () => ({ refresh: refreshMock }) }))
vi.mock('~/services/api/platformHeaders', () => ({ platformHeaders: () => ({}) }))

const { ApiError } = await import('~/services/api/client')
const { useAuthStore } = await import('~/stores/auth')

beforeEach(() => {
  setActivePinia(createPinia())
  tokenStore.value = 'refresh-guardado'
})
afterEach(() => refreshMock.mockReset())

describe('renovação da sessão', () => {
  it('restaura a sessão e guarda o novo refresh token (rotação)', async () => {
    refreshMock.mockResolvedValue({ access: 'a1', refresh: 'novo', user: { id: 1, username: 'ana' } })
    const auth = useAuthStore()
    expect(await auth.refresh()).toBe(true)
    expect(auth.isAuthenticated).toBe(true)
    expect(tokenStore.value).toBe('novo')
  })

  it('descarta a sessão quando o servidor a recusa (401)', async () => {
    refreshMock.mockRejectedValue(new ApiError(401, 'session_expired', 'Sessão expirada'))
    const auth = useAuthStore()
    expect(await auth.refresh()).toBe(false)
    expect(tokenStore.value).toBeNull()
  })

  it.each([
    ['sem internet', new ApiError(0, 'network_error', 'offline')],
    ['limite de requisições', new ApiError(429, 'throttled', 'muitas requisições')],
    ['erro do servidor', new ApiError(503, 'error', 'indisponível')],
  ])('mantém o refresh token guardado em caso de %s', async (_, error) => {
    refreshMock.mockRejectedValue(error)
    const auth = useAuthStore()
    expect(await auth.refresh()).toBe(false)
    expect(auth.isAuthenticated).toBe(false)
    expect(tokenStore.value).toBe('refresh-guardado')
  })

  it('compartilha uma única renovação entre chamadas simultâneas', async () => {
    refreshMock.mockResolvedValue({ access: 'a1', user: { id: 1, username: 'ana' } })
    const auth = useAuthStore()
    await Promise.all([auth.refresh(), auth.refresh(), auth.init()])
    expect(refreshMock).toHaveBeenCalledOnce()
  })
})
