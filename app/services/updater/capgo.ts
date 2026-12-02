/**
 * Camada fina sobre o plugin `@capgo/capacitor-updater` (atualizações remotas do frontend, sem nova instalação).
 * Só é chamada no app nativo; no navegador nada aqui roda. A lógica de quando perguntar fica em `stores/updater.ts`.
 *
 * Modo manual (`autoUpdate: 'off'` em capacitor.config.ts): o app consulta, mostra o modal e só então baixa e aplica.
 */
import { CapacitorUpdater } from '@capgo/capacitor-updater'
import { isNewerVersion } from '~/utils/updatePolicy'

export interface AvailableUpdate {
  version: string
  url: string
  checksum?: string
  sessionKey?: string
}

/**
 * Confirma ao plugin que o pacote atual carregou. Sem isso, em até `appReadyTimeout` o plugin entende que a
 * atualização falhou e volta ao pacote anterior (rollback). Chamar o mais cedo possível, antes de qualquer rede.
 */
export async function notifyReady(): Promise<void> {
  try {
    await CapacitorUpdater.notifyAppReady()
  }
  catch {
    // Nunca deve impedir o app de abrir.
  }
}

/** Consulta o canal configurado e devolve a atualização, ou `null` se o app já está na versão mais nova. */
export async function fetchLatest(runningVersion: string): Promise<AvailableUpdate | null> {
  const latest = await CapacitorUpdater.getLatest()
  if (latest.error || latest.kind === 'up_to_date' || latest.kind === 'blocked' || latest.kind === 'failed') return null
  // Marcada como incompatível com o app instalado: exige novo APK/IPA, não pode ser aplicada por aqui.
  if (latest.breaking || latest.major) return null
  if (!latest.url || !latest.version) return null
  // `runningVersion` é a do código em execução (a do APK ou a do último pacote aplicado).
  if (!isNewerVersion(latest.version, runningVersion)) return null
  return { version: latest.version, url: latest.url, checksum: latest.checksum, sessionKey: latest.sessionKey }
}

/** Baixa o pacote (sem aplicar) e relata o progresso de 0 a 100. */
export async function downloadBundle(update: AvailableUpdate, onProgress: (percent: number) => void): Promise<string> {
  const handle = await CapacitorUpdater.addListener('download', event => onProgress(Math.round(event.percent)))
  try {
    const bundle = await CapacitorUpdater.download({
      url: update.url,
      version: update.version,
      checksum: update.checksum,
      sessionKey: update.sessionKey,
    })
    return bundle.id
  }
  finally {
    await handle.remove()
  }
}

/**
 * Passa a usar o pacote baixado e recarrega o WebView (o contexto JavaScript atual é destruído, então nada roda depois).
 * A sessão e as preferências ficam: o refresh token está no Keychain/Keystore e o localStorage pertence à mesma origem.
 */
export async function applyBundle(id: string): Promise<void> {
  await CapacitorUpdater.set({ id })
}
