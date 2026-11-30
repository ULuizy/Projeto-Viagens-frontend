/**
 * Onde o refresh token fica guardado.
 *
 * - Navegador: em cookie HttpOnly definido pelo backend; o JavaScript nunca o acessa.
 * - App Android/iOS: no Keychain (iOS) / Keystore (Android), via armazenamento seguro.
 *   Nunca em localStorage.
 */
import { SecureStorage } from '@aparajita/capacitor-secure-storage'
import { isNativeApp } from '~/utils/platform'

const KEY = 'refresh_token'

export interface RefreshTokenStore {
  get(): Promise<string | null>
  set(token: string): Promise<void>
  clear(): Promise<void>
}

const cookieStore: RefreshTokenStore = {
  get: async () => null,
  set: async () => {},
  clear: async () => {},
}

const secureStore: RefreshTokenStore = {
  async get() {
    try {
      const value = await SecureStorage.get(KEY)
      return typeof value === 'string' ? value : null
    }
    catch {
      return null
    }
  },
  async set(token) {
    await SecureStorage.set(KEY, token)
  },
  async clear() {
    await SecureStorage.remove(KEY).catch(() => false)
  },
}

export function getRefreshTokenStore(): RefreshTokenStore {
  return isNativeApp() ? secureStore : cookieStore
}
