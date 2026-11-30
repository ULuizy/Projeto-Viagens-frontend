import { beforeEach, describe, expect, it, vi } from 'vitest'

const native = vi.hoisted(() => ({ value: false }))
const secure = vi.hoisted(() => {
  const data = new Map<string, unknown>()
  return {
    data,
    SecureStorage: {
      get: vi.fn(async (key: string) => data.get(key) ?? null),
      set: vi.fn(async (key: string, value: unknown) => void data.set(key, value)),
      remove: vi.fn(async (key: string) => data.delete(key)),
    },
  }
})

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => native.value, getPlatform: () => (native.value ? 'android' : 'web') },
}))
vi.mock('@aparajita/capacitor-secure-storage', () => ({ SecureStorage: secure.SecureStorage }))

const { platformHeaders } = await import('~/services/api/platformHeaders')
const { getRefreshTokenStore } = await import('~/services/session/refreshTokenStore')

beforeEach(() => {
  secure.data.clear()
  vi.clearAllMocks()
})

describe('sessão no navegador', () => {
  beforeEach(() => (native.value = false))

  it('não envia header de plataforma (refresh fica no cookie HttpOnly)', () => {
    expect(platformHeaders()).toEqual({})
  })

  it('nunca grava o refresh token no JavaScript', async () => {
    const store = getRefreshTokenStore()
    await store.set('segredo')
    expect(await store.get()).toBeNull()
    expect(secure.SecureStorage.set).not.toHaveBeenCalled()
  })
})

describe('sessão no app nativo', () => {
  beforeEach(() => (native.value = true))

  it('identifica o app para receber o refresh no corpo', () => {
    expect(platformHeaders()).toEqual({ 'X-Client-Platform': 'native' })
  })

  it('guarda, lê e apaga o refresh token no armazenamento seguro (Keychain/Keystore)', async () => {
    const store = getRefreshTokenStore()
    await store.set('refresh-123')
    expect(secure.SecureStorage.set).toHaveBeenCalledWith('refresh_token', 'refresh-123')
    expect(await store.get()).toBe('refresh-123')
    await store.clear()
    expect(await store.get()).toBeNull()
  })

  it('trata falha de leitura como sessão ausente', async () => {
    secure.SecureStorage.get.mockRejectedValueOnce(new Error('keystore indisponível'))
    expect(await getRefreshTokenStore().get()).toBeNull()
  })
})
