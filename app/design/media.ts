/**
 * Imagens do app: fotos com licença livre (créditos em photo-credits.json / página /creditos)
 * e ilustrações vetoriais de reserva.
 *
 * Regras (para não enganar o usuário):
 * - Foto enviada pelo fornecedor (Offer.image_url) tem prioridade e é a foto real do lugar.
 * - Sem foto do fornecedor, usamos apenas uma ilustração vetorial de reserva.
 */
import type { Offer } from '~/types'

export type SceneVariant = 'city' | 'lighthouse' | 'hotel' | 'pousada' | 'food' | 'attraction' | 'flight' | 'bus'

export function destinationKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s*\(.*\)\s*/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function destinationPhoto(_name?: string | null): string | undefined {
  return undefined
}

export interface OfferImage {
  src?: string
  /** true quando a foto não é do lugar ofertado (exibir "Imagem ilustrativa"). */
  illustrative: boolean
}

/** Imagem a exibir para uma oferta (ver regras no topo do arquivo). */
export function offerImage(
  offer: Pick<Offer, 'category' | 'kind' | 'title' | 'image_url' | 'cuisine'>,
  _destination?: string | null,
): OfferImage {
  return { src: offer.image_url || undefined, illustrative: false }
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
