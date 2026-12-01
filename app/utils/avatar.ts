/** Funções puras da foto de perfil (testáveis sem navegador). */

export const AVATAR_MAX_EDGE = 1024 // lado máximo enviado: o servidor gera 96/256/512 px
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024 // mesmo limite do servidor
export const AVATAR_ACCEPT = 'image/jpeg,image/png,image/webp'

/** Reduz mantendo a proporção até o lado maior caber em `max`; nunca amplia. */
export function scaleToFit(width: number, height: number, max = AVATAR_MAX_EDGE): { width: number, height: number } {
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height }
  const ratio = max / longest
  return { width: Math.max(1, Math.round(width * ratio)), height: Math.max(1, Math.round(height * ratio)) }
}

/** Iniciais para o avatar sem foto: "marina silva" -> "MS", "luiz" -> "L". */
export function initialsOf(name: string | null | undefined): string {
  const parts = (name ?? '').trim().split(/[\s._-]+/).filter(Boolean)
  if (!parts.length) return '?'
  const letters = parts.length === 1 ? parts[0]!.slice(0, 1) : parts[0]!.slice(0, 1) + parts[parts.length - 1]!.slice(0, 1)
  return letters.toLocaleUpperCase('pt-BR')
}

/** Índice estável (0..count-1) a partir do nome: o mesmo usuário sempre tem a mesma cor. */
export function colorIndex(name: string | null | undefined, count: number): number {
  let hash = 0
  for (const char of name ?? '') hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash % count
}

/** URLs relativas (armazenamento local em desenvolvimento) viram absolutas na origem da API. */
export function resolveMediaUrl(url: string, apiBase: string): string {
  if (!url.startsWith('/')) return url
  try {
    return new URL(apiBase).origin + url
  }
  catch {
    return url
  }
}

export interface AvatarUrls { [size: string]: string }

/** `srcset`/`src` para o <img>: o navegador escolhe 96, 256 ou 512 px conforme o tamanho e a densidade da tela. */
export function avatarSources(avatar: AvatarUrls | null | undefined, apiBase: string): { src: string, srcset: string } | null {
  if (!avatar) return null
  const sizes = Object.keys(avatar).map(Number).filter(Number.isFinite).sort((a, b) => a - b)
  if (!sizes.length) return null
  const url = (size: number) => resolveMediaUrl(avatar[String(size)]!, apiBase)
  const middle = sizes.find(size => size >= 256) ?? sizes[sizes.length - 1]!
  return { src: url(middle), srcset: sizes.map(size => `${url(size)} ${size}w`).join(', ') }
}
