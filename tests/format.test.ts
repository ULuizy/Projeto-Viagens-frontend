import { describe, expect, it } from 'vitest'
import { formatDate, formatDuration, formatLocalDateTime, formatMoney, formatTime, pluralize } from '~/utils/format'

describe('formatMoney', () => {
  it('formata reais no padrão brasileiro', () => {
    expect(formatMoney('1234.5').replace(/\s/g, ' ')).toBe('R$ 1.234,50')
  })

  it('não transforma valor desconhecido em zero', () => {
    expect(formatMoney(null)).toBe('—')
    expect(formatMoney(undefined)).toBe('—')
    expect(formatMoney('')).toBe('—')
  })

  it('aceita outras moedas', () => {
    expect(formatMoney(10, 'USD')).toContain('US$')
  })
})

describe('datas e horários', () => {
  it('formata data ISO sem conversão de fuso', () => {
    expect(formatDate('2027-01-10')).toBe('10/01/2027')
    expect(formatDate(null)).toBe('—')
  })

  it('mantém o horário local informado pelo aeroporto', () => {
    expect(formatLocalDateTime('2027-01-10 07:30')).toBe('10/01 07:30')
    expect(formatLocalDateTime(null)).toBe('—')
  })

  it('formata hora e duração', () => {
    expect(formatTime('07:30:00')).toBe('07:30')
    expect(formatTime(null)).toBe('')
    expect(formatDuration(135)).toBe('2h15')
    expect(formatDuration(120)).toBe('2h')
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(null)).toBe('')
  })

  it('pluraliza', () => {
    expect(pluralize(1, 'dia')).toBe('1 dia')
    expect(pluralize(3, 'opção', 'opções')).toBe('3 opções')
  })
})
