/**
 * Imagens do app: fotos com licença livre (créditos em photo-credits.json / página /creditos)
 * e ilustrações vetoriais de reserva.
 *
 * Regras (para não enganar o usuário):
 * - Foto enviada pelo fornecedor (Offer.image_url) tem prioridade e é a foto real do lugar.
 * - Sem foto do fornecedor, usamos uma foto ILUSTRATIVA genérica da categoria (avião, ônibus,
 *   piscina, pratos), sempre sinalizada como "Imagem ilustrativa".
 * - Fotos de pontos turísticos específicos só aparecem em viagens para a própria cidade.
 * - Para adicionar a foto de um destino: salve em public/images/destinos/<chave>.webp,
 *   registre em DESTINATION_PHOTOS e inclua o crédito em photo-credits.json.
 */
import type { Offer } from '~/types'

export type SceneVariant = 'city' | 'lighthouse' | 'hotel' | 'pousada' | 'food' | 'attraction' | 'flight' | 'bus'

const DESTINATION_PHOTOS: Record<string, string> = {
  'salvador': '/images/destinos/salvador.webp',
  'rio-de-janeiro': '/images/destinos/rio-de-janeiro.webp',
  'gramado': '/images/destinos/gramado.webp',
  'fernando-de-noronha': '/images/destinos/fernando-de-noronha.webp',
  'foz-do-iguacu': '/images/destinos/foz-do-iguacu.webp',
  'florianopolis': '/images/destinos/florianopolis.webp',
  'ouro-preto': '/images/destinos/ouro-preto.webp',
  'lencois-maranhenses': '/images/destinos/lencois-maranhenses.webp',
}

const photo = (name: string) => `/images/ofertas/${name}.webp`

/** Fotos genéricas, válidas para qualquer destino. */
const GENERIC = {
  flight: [photo('aviao')],
  bus: [photo('onibus')],
  hotel: [photo('hotel-piscina'), photo('hotel-praia'), photo('hotel-piscina-2')],
  pousada: [photo('pousada')],
  food: [photo('moqueca'), photo('acaraje'), photo('frutos-do-mar'), photo('barraca-praia')],
}

/** Pontos turísticos de Salvador: só para viagens com destino Salvador. */
const SALVADOR_ATTRACTIONS: [RegExp, string][] = [
  [/praia|porto/i, photo('porto-da-barra')],
  [/farol|mirante/i, photo('farol-da-barra')],
  [/barco|baía|baia/i, photo('baia-todos-os-santos')],
  [/mercado|feira|artesanato/i, photo('mercado-modelo')],
  [/elevador/i, photo('elevador-lacerda')],
  [/hist[óo]ric|museu|igreja|centro|boêmio/i, '/images/destinos/salvador.webp'],
]

export function destinationKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s*\(.*\)\s*/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function destinationPhoto(name?: string | null): string | undefined {
  return name ? DESTINATION_PHOTOS[destinationKey(name)] : undefined
}

function pick(list: string[], seed: string) {
  let hash = 0
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return list[hash % list.length]
}

export interface OfferImage {
  src?: string
  /** true quando a foto não é do lugar ofertado (exibir "Imagem ilustrativa"). */
  illustrative: boolean
}

/** Imagem a exibir para uma oferta (ver regras no topo do arquivo). */
export function offerImage(
  offer: Pick<Offer, 'category' | 'kind' | 'title' | 'image_url' | 'cuisine'>,
  destination?: string | null,
): OfferImage {
  if (offer.image_url) return { src: offer.image_url, illustrative: false }
  const seed = offer.title
  let src: string | undefined
  if (offer.kind === 'flight') src = pick(GENERIC.flight, seed)
  else if (offer.kind === 'bus') src = pick(GENERIC.bus, seed)
  else if (offer.kind === 'pousada' || offer.kind === 'hostel') src = pick(GENERIC.pousada, seed)
  else if (offer.category === 'accommodation') src = pick(GENERIC.hotel, seed)
  else if (offer.category === 'restaurant') {
    const cuisine = offer.cuisine ?? ''
    src = /frutos do mar/i.test(cuisine) ? photo('frutos-do-mar')
      : /regional|brasileira/i.test(cuisine) ? photo('moqueca')
        : /lanchonete/i.test(cuisine) ? photo('acaraje')
          : pick(GENERIC.food, seed)
  }
  else if (destination && destinationKey(destination) === 'salvador') {
    src = SALVADOR_ATTRACTIONS.find(([pattern]) => pattern.test(offer.title))?.[1]
  }
  return { src, illustrative: true }
}

/** Ilustração vetorial de reserva para cada tipo de oferta. */
export function offerScene(offer: Pick<Offer, 'category' | 'kind'>): SceneVariant {
  if (offer.kind === 'flight') return 'flight'
  if (offer.kind === 'bus') return 'bus'
  if (offer.kind === 'pousada' || offer.kind === 'hostel') return 'pousada'
  if (offer.category === 'accommodation') return 'hotel'
  if (offer.category === 'restaurant') return 'food'
  return 'attraction'
}
