import { describe, expect, it } from 'vitest'
import { describeVersion } from '../app/utils/version'

describe('describeVersion', () => {
  it('mostra só a versão do código no navegador', () => {
    expect(describeVersion('1.0.1', null)).toBe('Versão 1.0.1')
  })

  it('mostra a versão e a build do app instalado e a da interface', () => {
    expect(describeVersion('1.0.1', { version: '1.0.0', build: '1' })).toBe('Versão 1.0.0 (build 1) · interface 1.0.1')
  })
})
