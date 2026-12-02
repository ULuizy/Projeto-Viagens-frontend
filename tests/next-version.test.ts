import { describe, expect, it } from 'vitest'
// @ts-expect-error script em JavaScript puro, sem tipos
import { nextVersion, publishedVersions } from '../scripts/next-version.mjs'

const LIST = `●  Uploading with CLI version 8.119.1
│  │ \u001B[1mVersion\u001B[0m │ Created              │
│  │ 1.0.2   │ 02/12/2026, 12:40:03 │
│  │ 1.0.10  │ 02/12/2026, 15:43:35 │`

describe('próxima versão do pacote', () => {
  it('lê só as versões da tabela', () => {
    expect(publishedVersions(LIST)).toEqual(['1.0.2', '1.0.10'])
  })

  it('usa o patch seguinte à maior entre a local e as publicadas, comparando números', () => {
    expect(nextVersion('1.0.3', ['1.0.2', '1.0.10'])).toBe('1.0.11')
    expect(nextVersion('1.2.0', ['1.0.10'])).toBe('1.2.1')
  })
})
