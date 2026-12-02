/**
 * Atualizações remotas (Capgo). O prefixo `00.` faz este plugin rodar antes dos demais.
 *
 * 1. `notifyAppReady()` é a PRIMEIRA coisa: confirma que este pacote abriu e evita o rollback automático.
 * 2. Depois da abertura estabilizar, verifica se há versão nova (e de novo cada vez que o app volta ao primeiro plano).
 */
import { App } from '@capacitor/app'
import { notifyReady } from '~/services/updater/capgo'

const FIRST_CHECK_DELAY_MS = 4000

export default defineNuxtPlugin(() => {
  if (!isNativeApp()) return

  void notifyReady()

  const updater = useUpdaterStore()
  window.setTimeout(() => void updater.check(true), FIRST_CHECK_DELAY_MS)
  void App.addListener('resume', () => void updater.check())
})
