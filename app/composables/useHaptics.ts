import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { isNativeApp } from '~/utils/platform'

/** Retorno tátil sutil no app nativo; no navegador não faz nada. */
export function useHaptics() {
  const enabled = isNativeApp()
  const safe = (fn: () => Promise<void>) => (enabled ? fn().catch(() => {}) : Promise.resolve())

  return {
    tap: () => safe(() => Haptics.impact({ style: ImpactStyle.Light })),
    success: () => safe(() => Haptics.notification({ type: NotificationType.Success })),
    warning: () => safe(() => Haptics.notification({ type: NotificationType.Warning })),
  }
}
