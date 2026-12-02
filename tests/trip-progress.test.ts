import { describe, expect, it } from 'vitest'
import { daysUntil, tripProgress } from '~/utils/tripProgress'

const job = (over = {}) => ({ status: 'completed', offers_count: 40, is_finished: true, ...over }) as never

describe('progresso da viagem', () => {
  it('sem pesquisa: o próximo passo é pesquisar e nada está concluído', () => {
    const p = tripProgress(null, 0)
    expect(p.next.kind).toBe('search')
    expect(p.steps.map(s => s.done)).toEqual([false, false, false])
    expect(p.steps[0]!.current).toBe(true)
    expect(p.percent).toBe(0)
  })

  it('pesquisa em andamento: acompanha, sem marcar a pesquisa como concluída', () => {
    const p = tripProgress(job({ is_finished: false, status: 'running', offers_count: 3 }), 0)
    expect(p.next.kind).toBe('watch')
    expect(p.steps[0]!.done).toBe(false)
  })

  it('pesquisa com opções e sem roteiro: monta o roteiro', () => {
    const p = tripProgress(job(), 0)
    expect(p.next.kind).toBe('generate')
    expect(p.steps.map(s => s.done)).toEqual([true, true, false])
    expect(p.steps[2]!.current).toBe(true)
  })

  it('pesquisa sem nenhuma opção: não finge que há o que comparar', () => {
    const p = tripProgress(job({ offers_count: 0 }), 0)
    expect(p.next.kind).toBe('search')
    expect(p.steps.map(s => s.done)).toEqual([true, false, false])
  })

  it('com roteiro: abre o roteiro e tudo concluído', () => {
    const p = tripProgress(job(), 1)
    expect(p.next.kind).toBe('itinerary')
    expect(p.percent).toBe(100)
    expect(p.steps.every(s => !s.current)).toBe(true)
  })
})

describe('roteiro criado sem pesquisa (vazio)', () => {
  it('não deixa etapas anteriores pendentes depois do roteiro', () => {
    const p = tripProgress(null, 1)
    expect(p.steps.map(s => s.done)).toEqual([true, true, true])
    expect(p.next.kind).toBe('itinerary')
  })
})

describe('dias até a viagem', () => {
  it('conta dias de calendário', () => {
    expect(daysUntil('2027-01-10', '2027-01-01')).toBe(9)
    expect(daysUntil('2027-01-01', '2027-01-01')).toBe(0)
    expect(daysUntil('2026-12-30', '2027-01-01')).toBe(-2)
  })
})
