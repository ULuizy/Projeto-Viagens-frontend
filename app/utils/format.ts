import { currentLocale, t } from '../i18n'

/** Formatação para pt-BR. Funções puras (testadas em tests/format.test.ts). */

/** Nos Estados Unidos o mês vem antes do dia. */
const dayMonth = (day: string, month: string) => currentLocale() === 'en-US' ? `${month}/${day}` : `${day}/${month}`

export function formatMoney(value: string | number | null | undefined, currency = 'BRL', locale = currentLocale()): string {
  if (value === null || value === undefined || value === '') return '—'
  const amount = typeof value === 'string' ? Number(value) : value
  if (Number.isNaN(amount)) return '—'
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount)
}

/** "2027-01-10" → "10/01/2027" (sem conversão de fuso). */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const [year, month, day] = value.slice(0, 10).split('-')
  return `${dayMonth(day!, month!)}/${year}`
}

/** Data longa com dia da semana: "domingo, 10/01". */
export function formatWeekday(value: string): string {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year!, month! - 1, day!)
  const weekday = new Intl.DateTimeFormat(currentLocale(), { weekday: 'long' }).format(date)
  return `${weekday}, ${dayMonth(value.slice(8, 10), value.slice(5, 7))}`
}

/** Data e hora no fuso do navegador: "10/01 07:30". */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat(currentLocale(), {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value)).replace(',', '')
}

/** Horário informado no aeroporto, sem convertê-lo para o fuso do navegador. */
export function formatLocalDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}:\d{2})/.exec(value)
  return match ? `${dayMonth(match[3]!, match[2]!)} ${match[4]}` : '—'
}

/** "07:30:00" → "07:30". */
export function formatTime(value: string | null | undefined): string {
  return value ? value.slice(0, 5) : ''
}

/** 135 → "2h15"; 45 → "45 min". */
export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes) return ''
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (!hours) return `${rest} min`
  return rest ? `${hours}h${String(rest).padStart(2, '0')}` : `${hours}h`
}

/** "Direto", "1 escala", "2 escalas"; vazio quando a fonte não informa. */
export function formatStops(stops: number | null | undefined): string {
  if (stops === null || stops === undefined) return ''
  return stops === 0 ? t('Direto') : `${stops} ${t(stops === 1 ? 'escala' : 'escalas')}`
}

const MONTHS = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']

/** "2025-04-10", "2025-04-13" → "10 a 13 de abr. de 2025". */
export function formatDateRange(start: string, end: string): string {
  const [y1, m1, d1] = start.split('-').map(Number)
  const [y2, m2, d2] = end.split('-').map(Number)
  if (y1 !== y2) return t('{a} de {b} de {c} a {d} de {e} de {f}', { a: d1, b: t(MONTHS[m1! - 1]!), c: y1, d: d2, e: t(MONTHS[m2! - 1]!), f: y2 })
  if (m1 !== m2) return t('{a} de {b} a {c} de {d} de {e}', { a: d1, b: t(MONTHS[m1! - 1]!), c: d2, d: t(MONTHS[m2! - 1]!), e: y2 })
  return t('{a} a {b} de {c} de {d}', { a: d1, b: d2, c: t(MONTHS[m2! - 1]!), d: y2 })
}

/** "2025-04-10" → "10/04"; com dia da semana curto: "Qui, 10/04". */
export function formatShortDay(value: string, withWeekday = false): string {
  const [year, month, day] = value.split('-').map(Number)
  const short = dayMonth(String(day).padStart(2, '0'), String(month).padStart(2, '0'))
  if (!withWeekday) return short
  const weekday = new Intl.DateTimeFormat(currentLocale(), { weekday: 'short' }).format(new Date(year!, month! - 1, day!))
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1, 3)}, ${short}`
}

/** Número de noites entre duas datas ISO (ou null se inválido). */
export function nightsBetween(start?: string, end?: string): number | null {
  if (!start || !end) return null
  const diff = (Date.parse(end) - Date.parse(start)) / 86_400_000
  return diff >= 0 ? diff : null
}

/** Valor compacto para destaques: 1098.5 → "R$ 1.099". */
export function formatMoneyShort(value: string | number | null | undefined, currency = 'BRL'): string {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat(currentLocale(), { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value))
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${t(count === 1 ? singular : plural)}`
}
