import { describe, expect, it } from 'vitest'
import { planComparison } from '../app/design/plans'
import type { Plans } from '../app/types'

const plans: Plans = {
  free: { searches: 3, comparisons: 3, ai: 2 },
  pass_plan: { searches: 10, comparisons: null, ai: 20 },
  agency: { searches: 80, comparisons: 80, ai: 80 },
  pass_days: 90,
  email_verification_required: false,
}
const row = (label: string, data?: Plans) => planComparison(data).find(r => r.label.startsWith(label))!

describe('planComparison', () => {
  it('mostra os limites em vigor de cada plano', () => {
    expect(row('Pesquisas', plans)).toMatchObject({ free: '3 por mês', pass: '10 em 90 dias', agency: '80 por mês' })
    expect(row('Comparações', plans).pass).toBe('Sem limite')
  })

  it('não inventa números antes de a API responder e separa o que é só pago', () => {
    expect(row('Pesquisas').free).toBe('Limite mensal')
    expect(row('Roteiro em PDF')).toMatchObject({ free: false, pass: true, agency: true })
  })
})
