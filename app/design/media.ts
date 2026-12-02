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

/**
 * Destinos com foto própria (public/images/destinos/<chave>.webp, 1920 px, e as versões -640, -1024 e -2880, para telas de alta densidade).
 * Créditos e licenças em photo-credits.json (exibidos em /creditos). Destino fora da lista: ilustração de reserva.
 */
const PHOTO_KEYS = new Set([
  'rio-de-janeiro', 'salvador', 'gramado', 'fernando-de-noronha', 'foz-do-iguacu', 'florianopolis', 'ouro-preto',
  'lencois-maranhenses', 'sao-paulo', 'recife', 'fortaleza', 'jericoacoara', 'curitiba', 'paraty', 'bonito', 'maceio',
  'brasilia',
])
const PHOTO_ALIASES: Record<string, string> = {
  rio: 'rio-de-janeiro', floripa: 'florianopolis', foz: 'foz-do-iguacu', noronha: 'fernando-de-noronha',
  lencois: 'lencois-maranhenses', jeri: 'jericoacoara', sampa: 'sao-paulo',
}

/** Chave da foto para um texto livre como "Salvador (BA)", "Rio de Janeiro, RJ" ou "salvador - ba". */
export function photoKey(name?: string | null): string | undefined {
  if (!name) return undefined
  const key = destinationKey(name.split(/[,(–—]|\s-\s/)[0] ?? '')
  const resolved = PHOTO_ALIASES[key] ?? key
  return PHOTO_KEYS.has(resolved) ? resolved : undefined
}

export interface PhotoSet {
  src: string
  srcset: string
}

export function destinationPhotoSet(name?: string | null): PhotoSet | undefined {
  const key = photoKey(name)
  if (!key) return undefined
  const src = `/images/destinos/${key}.webp`
  return { src, srcset: `/images/destinos/${key}-640.webp 640w, /images/destinos/${key}-1024.webp 1024w, ${src} 1920w, /images/destinos/${key}-2880.webp 2880w` }
}

export function destinationPhoto(name?: string | null): string | undefined {
  return destinationPhotoSet(name)?.src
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

/** Tamanhos usados nos banners (iguais aos do HeroBanner, para o navegador reaproveitar o arquivo já baixado). */
export const HERO_SIZES = '(min-width: 1536px) 1536px, 100vw'

/**
 * Baixa e decodifica a foto de um destino antes de ela aparecer (só no navegador).
 * Evita o "pisca" da troca de banners: a imagem só entra em cena quando já está pronta.
 */
export async function preloadDestinationPhoto(name?: string | null, sizes = HERO_SIZES): Promise<void> {
  const set = destinationPhotoSet(name)
  if (!set || !import.meta.client) return
  const img = new Image()
  img.sizes = sizes
  img.srcset = set.srcset
  img.src = set.src
  try {
    await img.decode()
  }
  catch {
    // Falhou ao baixar: o banner cai na ilustração, como antes.
  }
}
