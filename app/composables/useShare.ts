import { t } from '../i18n'
import { Share } from '@capacitor/share'

/**
 * Compartilhar texto: menu nativo no app (Capacitor), Web Share API no celular
 * e, no computador, cópia para a área de transferência.
 */
export function useShare() {
  return useAction(async (title: string, text: string, url?: string) => {
    if (isNativeApp()) {
      await Share.share({ title, text, url, dialogTitle: t('Compartilhar') })
      return
    }
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title, text, url })
        return
      }
      catch (error) {
        if ((error as DOMException).name === 'AbortError') return // usuário cancelou
      }
    }
    await navigator.clipboard.writeText([title, text, url].filter(Boolean).join('\n\n'))
    useNotificationsStore().notify(url ? t('Link copiado. É só colar onde quiser.') : t('Resumo copiado. É só colar onde quiser.'), 'info')
  }, { notifyError: true })
}
