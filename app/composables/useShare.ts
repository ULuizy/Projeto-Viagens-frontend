import { Share } from '@capacitor/share'

/**
 * Compartilhar texto: menu nativo no app (Capacitor), Web Share API no celular
 * e, no computador, cópia para a área de transferência.
 */
export function useShare() {
  return useAction(async (title: string, text: string) => {
    if (isNativeApp()) {
      await Share.share({ title, text, dialogTitle: 'Compartilhar' })
      return
    }
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title, text })
        return
      }
      catch (error) {
        if ((error as DOMException).name === 'AbortError') return // usuário cancelou
      }
    }
    await navigator.clipboard.writeText(`${title}\n\n${text}`)
    useNotificationsStore().notify('Resumo copiado. É só colar onde quiser.', 'info')
  }, { notifyError: true })
}
