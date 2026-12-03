/**
 * Idiomas e regiões. O texto em português é a chave: o que não estiver traduzido aparece em português.
 * Nova região: acrescente em REGIONS (e um dicionário, se for um idioma novo).
 */
import { shallowRef } from 'vue'
import type { Currency } from '../types'

export type Language = 'pt-BR' | 'en' | 'es'
export type RegionCode = 'BR' | 'US' | 'EU'

export interface Region {
  code: RegionCode
  name: string
  languageName: string
  /** Também é o `locale` da página de pagamento do Stripe. */
  language: Language
  /** Formato de datas e valores. */
  locale: string
  currency: Currency
  symbol: string
}

export const REGIONS: Region[] = [
  { code: 'BR', name: 'Brasil', languageName: 'Português', language: 'pt-BR', locale: 'pt-BR', currency: 'brl', symbol: 'R$' },
  { code: 'US', name: 'United States', languageName: 'English', language: 'en', locale: 'en-US', currency: 'usd', symbol: 'US$' },
  { code: 'EU', name: 'Europa', languageName: 'Español', language: 'es', locale: 'es-ES', currency: 'eur', symbol: '€' },
]

type Foreign = Exclude<Language, 'pt-BR'>

/** Preenchido sob demanda: quem usa o app em português não baixa nenhum dicionário. */
export const DICTIONARIES: Partial<Record<Foreign, Record<string, string>>> = {}

const LOADERS: Record<Foreign, () => Promise<Record<string, string>>> = {
  en: async () => (await import('./en')).en,
  es: async () => (await import('./es')).es,
}

export async function loadDictionary(language: Language) {
  if (language !== 'pt-BR') DICTIONARIES[language] ??= await LOADERS[language]()
}

export function findRegion(code: string | null | undefined): Region {
  return REGIONS.find(r => r.code === code) ?? REGIONS[0]!
}

export type Params = Record<string, string | number | null | undefined>

export type Translate = (text: string, params?: Params) => string

export function translate(language: Language, text: string, params: Params = {}): string {
  const found = language === 'pt-BR' ? text : DICTIONARIES[language]?.[text] ?? text
  return found.replace(/\{(\w+)\}/g, (match, name: string) => name in params ? String(params[name] ?? '') : match)
}

/**
 * Idioma em uso. Só muda no navegador/app (plugin `region.client.ts`): o servidor sempre gera as páginas em português,
 * sem custo extra e sem misturar idiomas entre requisições.
 */
const current = shallowRef<Region>(REGIONS[0]!)

export async function applyRegion(region: Region) {
  await loadDictionary(region.language)
  current.value = region
}

export const currentRegion = () => current.value
export const currentLocale = () => current.value.locale

/** Traduz para o idioma em uso. O texto em português é a chave. */
export const t: Translate = (text, params) => translate(current.value.language, text, params)
