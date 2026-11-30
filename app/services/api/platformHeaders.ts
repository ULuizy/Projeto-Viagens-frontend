import { isNativeApp } from '~/utils/platform'

/** Identifica o app Android/iOS para o backend devolver o refresh token no corpo. */
export function platformHeaders(): Record<string, string> {
  return isNativeApp() ? { 'X-Client-Platform': 'native' } : {}
}
