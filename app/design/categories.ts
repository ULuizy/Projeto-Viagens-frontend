/**
 * Cores e ícones por categoria, iguais em todo o app (cards, chips, linha do tempo, custos).
 * Usa apenas tokens semânticos, que têm contraste AA nos temas claro e escuro.
 */
import { t } from '../i18n'
import { BedDouble, Bus, Camera, Plane, UtensilsCrossed } from '~/icons'
import type { Component } from 'vue'
import type { OfferCategory, OfferKind } from '~/types'

export interface CategoryMeta {
  label: string
  icon: Component
  /** Fundo suave + texto (chips, ícones em quadrado). */
  tone: string
  /** Só a cor do texto/ícone. */
  text: string
  /** Cor sólida (barras, pontos). */
  dot: string
}

export const CATEGORY_META: Record<OfferCategory, CategoryMeta> = {
  transport: { get label() { return t('Transporte') }, icon: Plane, tone: 'bg-brand-soft text-brand-soft-fg', text: 'text-brand', dot: 'bg-brand' },
  accommodation: { get label() { return t('Hospedagem') }, icon: BedDouble, tone: 'bg-purple-soft text-purple-soft-fg', text: 'text-purple', dot: 'bg-purple' },
  restaurant: { get label() { return t('Alimentação') }, icon: UtensilsCrossed, tone: 'bg-accent-soft text-accent-soft-fg', text: 'text-accent', dot: 'bg-accent' },
  attraction: { get label() { return t('Passeios') }, icon: Camera, tone: 'bg-go-soft text-go-soft-fg', text: 'text-go', dot: 'bg-go' },
}

/** Ícone mais específico para o tipo de oferta (ônibus x avião). */
export function offerIcon(category: OfferCategory, kind?: OfferKind): Component {
  if (kind === 'bus') return Bus
  return CATEGORY_META[category].icon
}

/** Cores dos dias do roteiro (Dia 1 azul, Dia 2 verde, Dia 3 laranja...), em ciclo. */
const DAY_TONES = [
  { pill: 'bg-brand text-on-brand', dot: 'bg-brand', ring: 'ring-brand/20' },
  { pill: 'bg-go text-on-go', dot: 'bg-go', ring: 'ring-go/20' },
  { pill: 'bg-accent text-surface', dot: 'bg-accent', ring: 'ring-accent/20' },
  { pill: 'bg-purple text-surface', dot: 'bg-purple', ring: 'ring-purple/20' },
]

export function dayTone(number: number) {
  return DAY_TONES[(number - 1) % DAY_TONES.length]!
}

/** Matiz estável por destino (identidade visual de cada viagem). */
export function destinationHue(destination: string): number {
  let hash = 0
  for (const char of destination.toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}
