import { describe, expect, it } from 'vitest'
import { avatarSources, colorIndex, initialsOf, resolveMediaUrl, scaleToFit } from '~/utils/avatar'

describe('scaleToFit', () => {
  it('reduz mantendo a proporção até o lado maior caber', () => {
    expect(scaleToFit(4000, 3000)).toEqual({ width: 1024, height: 768 })
    expect(scaleToFit(3000, 6000, 1000)).toEqual({ width: 500, height: 1000 })
  })

  it('nunca amplia imagens pequenas', () => {
    expect(scaleToFit(300, 200)).toEqual({ width: 300, height: 200 })
  })

  it('nunca zera um lado em imagens muito alongadas', () => {
    expect(scaleToFit(100000, 10).height).toBeGreaterThanOrEqual(1)
  })
})

describe('initialsOf e colorIndex', () => {
  it('gera iniciais do nome', () => {
    expect(initialsOf('marina silva')).toBe('MS')
    expect(initialsOf('luiz')).toBe('L')
    expect(initialsOf('ana.maria_souza')).toBe('AS')
    expect(initialsOf('')).toBe('?')
    expect(initialsOf(null)).toBe('?')
  })

  it('dá sempre a mesma cor para o mesmo usuário, dentro do intervalo', () => {
    const index = colorIndex('marina', 5)
    expect(index).toBe(colorIndex('marina', 5))
    expect(index).toBeGreaterThanOrEqual(0)
    expect(index).toBeLessThan(5)
  })
})

describe('avatarSources', () => {
  const urls = { 96: 'https://cdn.x/a-96.webp', 256: 'https://cdn.x/a-256.webp', 512: 'https://cdn.x/a-512.webp' }

  it('monta srcset com os três tamanhos e usa o de 256 px como padrão', () => {
    const result = avatarSources(urls, 'http://localhost:8010/api/v1')
    expect(result?.src).toBe(urls[256])
    expect(result?.srcset).toBe('https://cdn.x/a-96.webp 96w, https://cdn.x/a-256.webp 256w, https://cdn.x/a-512.webp 512w')
  })

  it('sem foto não devolve nada', () => {
    expect(avatarSources(null, 'http://x')).toBeNull()
    expect(avatarSources({}, 'http://x')).toBeNull()
  })

  it('URL relativa (armazenamento local) vira absoluta na origem da API', () => {
    expect(resolveMediaUrl('/media/avatars/1/a-96.webp', 'http://localhost:8010/api/v1')).toBe('http://localhost:8010/media/avatars/1/a-96.webp')
    expect(resolveMediaUrl('https://cdn.x/a.webp', 'http://localhost:8010/api/v1')).toBe('https://cdn.x/a.webp')
  })
})
