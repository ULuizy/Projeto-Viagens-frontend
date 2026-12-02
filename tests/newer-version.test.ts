import { describe, expect, it } from 'vitest'
import { isNewerVersion } from '../app/utils/updatePolicy'

describe('isNewerVersion', () => {
  it('só aceita pacote mais novo que o código em uso', () => {
    expect(isNewerVersion('1.0.9', '1.0.8')).toBe(true)
    expect(isNewerVersion('1.0.10', '1.0.9')).toBe(true)
    expect(isNewerVersion('1.0.8', '1.0.8')).toBe(false)
    expect(isNewerVersion('1.0.7', '1.0.8')).toBe(false)
  })
})
