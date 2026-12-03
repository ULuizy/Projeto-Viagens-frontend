import { t } from '../i18n'

/**
 * Regras das atualizações remotas (Capgo): quando verificar e quando voltar a perguntar.
 * Funções puras, sem Capacitor nem DOM, para serem testadas.
 */

/** Intervalo mínimo entre verificações automáticas (ao voltar para o app). A verificação da abertura ignora o intervalo. */
export const CHECK_INTERVAL_MS = 30 * 60 * 1000

/** Depois de "Atualizar mais tarde", o app só pergunta de novo da MESMA versão após este tempo. */
export const SNOOZE_MS = 4 * 60 * 60 * 1000

export const SNOOZE_KEY = 'updater:snooze'

export interface Snooze {
  version: string
  until: number
}

export function shouldCheck(now: number, lastCheckAt: number, interval = CHECK_INTERVAL_MS): boolean {
  return lastCheckAt === 0 || now - lastCheckAt >= interval
}

/** Uma versão ainda mais nova que a adiada sempre pergunta de novo. */
export function isSnoozed(now: number, snooze: Snooze | null, version: string): boolean {
  return snooze !== null && snooze.version === version && now < snooze.until
}

/** Lê o valor guardado com tolerância a dados corrompidos (nunca lança). */
export function parseSnooze(raw: string | null): Snooze | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<Snooze>
    return typeof value.version === 'string' && typeof value.until === 'number' ? { version: value.version, until: value.until } : null
  }
  catch {
    return null
  }
}

/** Mensagem em português para uma falha ao baixar ou aplicar a atualização. */
export function describeUpdateError(error: unknown): string {
  const text = String((error as { message?: string } | null)?.message ?? error ?? '').toLowerCase()
  if (/network|timeout|timed out|offline|internet|connect|unable to resolve|fetch/.test(text)) {
    return t('Não foi possível baixar a atualização. Verifique sua conexão e tente novamente.')
  }
  if (/checksum|signature|integrity/.test(text)) {
    return t('O arquivo da atualização não passou na verificação de segurança. Tente novamente em instantes.')
  }
  return t('Não foi possível instalar a atualização agora. Tente novamente em instantes.')
}

/**
 * O pacote publicado é mais novo que o código em uso? Sem isso, um APK recém-instalado seria "atualizado" para um pacote
 * antigo do canal (o Capgo só vê que o nome é diferente do pacote embutido). Para desfazer uma versão ruim, publique
 * uma nova, com número maior.
 */
export function isNewerVersion(published: string, running: string): boolean {
  const [a, b] = [published, running].map(version => version.split('.').map(part => Number.parseInt(part, 10) || 0))
  for (let i = 0; i < 3; i++) {
    const difference = (a![i] ?? 0) - (b![i] ?? 0)
    if (difference) return difference > 0
  }
  return false
}
