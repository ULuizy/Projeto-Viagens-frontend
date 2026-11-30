import { Capacitor } from '@capacitor/core'

/** Rodando como app Android/iOS (Capacitor), e não no navegador. */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform()
}

export function nativePlatform(): 'ios' | 'android' | 'web' {
  return Capacitor.getPlatform() as 'ios' | 'android' | 'web'
}
