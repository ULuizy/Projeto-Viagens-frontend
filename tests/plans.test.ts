import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { chargeCurrency, INCLUDED_IN_ALL, PAID_PLANS, PLAN_QUESTIONS, planComparison, priceFor } from '../app/design/plans'
import { BOTTOM_NAV, TOP_NAV } from '../app/design/navigation'
import { DICTIONARIES, loadDictionary, translate, type Translate } from '../app/i18n'

const pt: Translate = (text, params) => translate('pt-BR', text, params)

const plans: Plans = {
  free: { searches: 3, comparisons: 3, ai: 2 },
  pass_plan: { searches: 10, comparisons: null, ai: 20 },
  agency: { searches: 80, comparisons: 80, ai: 80 },
  pass_days: 90,
  billing: { enabled: true, test_mode: true, currencies: ['brl', 'usd'], prices: [{ plan: 'pass', currency: 'usd', amount: '5.99' }] },
  email_verification_required: false,
}
const row = (label: string, data?: Plans) => planComparison(data).find(r => r.label.startsWith(label))!

describe('planComparison', () => {
  it('mostra os limites da API e não marca o PDF como incluído', () => {
    const rows = planComparison(plans, pt)
    expect(rows[0]).toMatchObject({ label: 'Pesquisas', free: '3', pass: '10', agency: '80' })
    expect(rows.at(-1)).toMatchObject({ free: '—', pass: '—', agency: 'Em breve' })
  })

  it('não inventa números sem a resposta da API', () => {
    expect(planComparison(null, pt)[0]?.free).toBe('…')
  })
})

describe('preço por região', () => {
  it('usa a moeda da região ou cai para real, sem converter', () => {
    expect(chargeCurrency(plans.billing, 'pass', 'usd')).toBe('usd')
    expect(chargeCurrency(plans.billing, 'pass', 'eur')).toBe('brl')
    expect(priceFor(plans.billing, 'pass', 'usd', 'en-US')).toContain('5.99')
  })
})

describe('traduções', () => {
  beforeAll(async () => {
    await Promise.all([loadDictionary('en'), loadDictionary('es')])
  })
  const root = fileURLToPath(new URL('../app', import.meta.url))
  const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
    .flatMap(entry => entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)])
  const used = walk(root)
    .filter(file => /\.(vue|ts)$/.test(file) && !/i18n|api\.d\.ts/.test(file))
    .flatMap(file => [...readFileSync(file, 'utf8').matchAll(/(?<![\w.])(?:t|tr)\(\s*'((?:\\.|[^'\\\n])*)'/g)])
    .map(match => match[1]!.replace(/\\(.)/g, (_, c: string) => c === 'n' ? '\n' : c))
  const data = [...PAID_PLANS.flatMap(p => [p.summary, p.period, p.action]), ...INCLUDED_IN_ALL,
    ...PLAN_QUESTIONS.flatMap(q => [q.title, ...q.items]), ...[...BOTTOM_NAV, ...TOP_NAV].map(i => i.label)]

  it.each(['en', 'es'] as const)('%s cobre todos os textos marcados', (language) => {
    expect([...used, ...data].filter(text => !(text in DICTIONARIES[language]!))).toEqual([])
  })

  it('preenche parâmetros e mantém o português quando falta tradução', () => {
    expect(translate('en', 'Renova em {date}', { date: 'x' })).toBe('Renews on x')
    expect(translate('es', 'texto novo')).toBe('texto novo')
  })
})
