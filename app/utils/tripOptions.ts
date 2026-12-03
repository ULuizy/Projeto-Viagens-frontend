/** Opções visuais (rótulo + ícone) dos campos de preferência da viagem. */
import { t } from '../i18n'
import {
  Building2, Bus, Castle, House, Landmark, Mountain, Music, Palette, Plane, Route,
  ShoppingBag, Sparkles, Tent, TreePalm, Trees, UsersRound, UserRound, UtensilsCrossed,
} from '~/icons'
import type { AccommodationType, BudgetType, Interest, TransportPreference } from '~/types'

export const TRANSPORT_OPTIONS: { value: TransportPreference, label: string, icon: typeof Plane }[] = [
  { value: 'any', get label() { return t('Tanto faz') }, icon: Route },
  { value: 'plane', get label() { return t('Avião') }, icon: Plane },
  { value: 'bus', get label() { return t('Ônibus') }, icon: Bus },
]

export const BUDGET_TYPE_OPTIONS: { value: BudgetType, label: string, icon: typeof Plane }[] = [
  { value: 'total', get label() { return t('Para o grupo') }, icon: UsersRound },
  { value: 'per_person', get label() { return t('Por pessoa') }, icon: UserRound },
]

export const ACCOMMODATION_OPTIONS: { value: AccommodationType, label: string, icon: typeof Plane }[] = [
  { value: 'any', get label() { return t('Tanto faz') }, icon: Sparkles },
  { value: 'hotel', get label() { return t('Hotel') }, icon: Building2 },
  { value: 'pousada', get label() { return t('Pousada') }, icon: House },
  { value: 'hostel', get label() { return t('Hostel') }, icon: Tent },
  { value: 'apartment', get label() { return t('Apartamento') }, icon: Landmark },
]

export const INTEREST_OPTIONS: { value: Interest, label: string, icon: typeof Plane }[] = [
  { value: 'beach', get label() { return t('Praia') }, icon: TreePalm },
  { value: 'nature', get label() { return t('Natureza') }, icon: Trees },
  { value: 'culture', get label() { return t('Cultura') }, icon: Palette },
  { value: 'history', get label() { return t('História') }, icon: Castle },
  { value: 'gastronomy', get label() { return t('Gastronomia') }, icon: UtensilsCrossed },
  { value: 'nightlife', get label() { return t('Vida noturna') }, icon: Music },
  { value: 'shopping', get label() { return t('Compras') }, icon: ShoppingBag },
  { value: 'adventure', get label() { return t('Aventura') }, icon: Mountain },
]
