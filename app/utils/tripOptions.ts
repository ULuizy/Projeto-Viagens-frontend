/** Opções visuais (rótulo + ícone) dos campos de preferência da viagem. */
import {
  Building2, Bus, Castle, House, Landmark, Mountain, Music, Palette, Plane, Route,
  ShoppingBag, Sparkles, Tent, TreePalm, Trees, UsersRound, UserRound, UtensilsCrossed,
} from '~/icons'
import type { AccommodationType, BudgetType, Interest, TransportPreference } from '~/types'

export const TRANSPORT_OPTIONS: { value: TransportPreference, label: string, icon: typeof Plane }[] = [
  { value: 'any', label: 'Tanto faz', icon: Route },
  { value: 'plane', label: 'Avião', icon: Plane },
  { value: 'bus', label: 'Ônibus', icon: Bus },
]

export const BUDGET_TYPE_OPTIONS: { value: BudgetType, label: string, icon: typeof Plane }[] = [
  { value: 'total', label: 'Para o grupo', icon: UsersRound },
  { value: 'per_person', label: 'Por pessoa', icon: UserRound },
]

export const ACCOMMODATION_OPTIONS: { value: AccommodationType, label: string, icon: typeof Plane }[] = [
  { value: 'any', label: 'Tanto faz', icon: Sparkles },
  { value: 'hotel', label: 'Hotel', icon: Building2 },
  { value: 'pousada', label: 'Pousada', icon: House },
  { value: 'hostel', label: 'Hostel', icon: Tent },
  { value: 'apartment', label: 'Apartamento', icon: Landmark },
]

export const INTEREST_OPTIONS: { value: Interest, label: string, icon: typeof Plane }[] = [
  { value: 'beach', label: 'Praia', icon: TreePalm },
  { value: 'nature', label: 'Natureza', icon: Trees },
  { value: 'culture', label: 'Cultura', icon: Palette },
  { value: 'history', label: 'História', icon: Castle },
  { value: 'gastronomy', label: 'Gastronomia', icon: UtensilsCrossed },
  { value: 'nightlife', label: 'Vida noturna', icon: Music },
  { value: 'shopping', label: 'Compras', icon: ShoppingBag },
  { value: 'adventure', label: 'Aventura', icon: Mountain },
]
