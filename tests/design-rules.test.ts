import { describe, expect, it } from 'vitest'
import { planFromInclude, validateDraft, emptyDraft } from '~/composables/useTripPlanner'
import { destinationKey, destinationPhoto, destinationPhotoSet, offerImage, photoKey } from '~/design/media'
import { formatStops } from '~/utils/format'
import type { Offer } from '~/types'

const offer = (over: Partial<Offer>) => ({ category: 'attraction', kind: 'attraction', title: 'X', image_url: '', cuisine: '', ...over }) as Offer

describe('fotos (regras para não enganar o usuário)', () => {
  it('usa a foto real do fornecedor quando existe', () => {
    expect(offerImage(offer({ image_url: 'https://cdn.exemplo.com/a.jpg' }), 'Gramado')).toEqual({ src: 'https://cdn.exemplo.com/a.jpg', illustrative: false })
  })

  it('não usa foto genérica quando o fornecedor não devolve imagem', () => {
    const image = offerImage(offer({ category: 'accommodation', kind: 'hotel', title: 'Hotel Exemplo' }), 'Gramado')
    expect(image.src).toBeUndefined()
  })

  it('não usa fotos locais para ofertas de atrações', () => {
    const farol = offer({ title: 'Mirante Exemplo' })
    expect(offerImage(farol, 'Salvador (BA)').src).toBeUndefined()
    expect(offerImage(farol, 'Gramado').src).toBeUndefined()
  })

  it('normaliza nomes de destino', () => {
    expect(destinationKey('Florianópolis (SC)')).toBe('florianopolis')
    expect(destinationPhoto('Salvador (BA)')).toBe('/images/destinos/salvador.webp')
    expect(destinationPhoto('rio de janeiro, RJ')).toBe('/images/destinos/rio-de-janeiro.webp')
    expect(destinationPhoto('Cidade Sem Foto')).toBeUndefined()
  })
})

describe('planejador: "O que incluir no seu roteiro?"', () => {
  it('traduz os chips em preferência de transporte e categorias pesquisadas', () => {
    expect(planFromInclude(['plane', 'accommodation'])).toEqual({ transport: 'plane', categories: ['transport', 'accommodation'] })
    expect(planFromInclude(['bus'])).toEqual({ transport: 'bus', categories: ['transport'] })
    expect(planFromInclude(['plane', 'bus', 'restaurant', 'attraction'])).toEqual({ transport: 'any', categories: ['transport', 'restaurant', 'attraction'] })
    expect(planFromInclude(['accommodation']).categories).not.toContain('transport')
  })

  it('valida os campos obrigatórios', () => {
    const draft = emptyDraft()
    expect(validateDraft(draft)).toMatch(/origem/)
    Object.assign(draft, { origin: 'São Paulo', destination: 'Salvador', start_date: '2027-04-10', end_date: '2027-04-09' })
    expect(validateDraft(draft)).toMatch(/volta/)
    Object.assign(draft, { end_date: '2027-04-13', budget: '2000' })
    expect(validateDraft(draft)).toBeNull()
    expect(validateDraft({ ...draft, include: [] })).toMatch(/pelo menos um/)
  })
})

describe('fotos de destinos e voos', () => {
  it('resolve apelidos e sufixos de estado para a foto do destino', () => {
    expect(photoKey('Floripa')).toBe('florianopolis')
    expect(photoKey('São Paulo, SP')).toBe('sao-paulo')
    expect(photoKey('Cidade Sem Foto')).toBeUndefined()
    expect(destinationPhotoSet('Recife (PE)')?.srcset).toContain('recife-640.webp 640w')
    expect(destinationPhotoSet('Recife')?.srcset).toContain('recife-1024.webp 1024w')
  })

  it('descreve escalas', () => {
    expect([formatStops(0), formatStops(1), formatStops(2), formatStops(null)]).toEqual(['Direto', '1 escala', '2 escalas', ''])
  })
})

describe('explorar destinos', () => {
  it('cada categoria do filtro tem pelo menos um destino e todo destino tem foto', async () => {
    const { DESTINATIONS } = await import('~/design/destinations')
    for (const interest of ['beach', 'nature', 'history', 'gastronomy', 'adventure', 'culture'] as const) {
      expect(DESTINATIONS.some(d => d.interests.includes(interest))).toBe(true)
    }
    for (const d of DESTINATIONS) expect(destinationPhoto(d.name)).toBeDefined()
  })
})
