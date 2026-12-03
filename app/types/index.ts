/**
 * Tipos do contrato REST, derivados de `api.d.ts`.
 * `api.d.ts` é gerado a partir do OpenAPI do backend (npm run generate:types); não edite à mão.
 */
import type { components } from './api'

type Schemas = components['schemas']

export type User = Schemas['User']
export type AuthResponse = Schemas['AuthResponse']
export type LoginRequest = Schemas['LoginRequest']
export type RegisterRequest = Schemas['RegisterRequest']

export type Trip = Schemas['Trip']
export type TripRequest = Schemas['TripRequest']
export type BudgetType = Schemas['BudgetTypeEnum']
export type TransportPreference = Schemas['TransportPreferenceEnum']
export type AccommodationType = Schemas['AccommodationTypeEnum']
export type Interest = Schemas['InterestsEnum']

export type SearchJob = Schemas['SearchJob']
export type SearchStatus = Schemas['SearchStatusEnum']
export type ProviderResult = Schemas['ProviderResult']
export type Offer = Schemas['Offer']
export type OfferList = Schemas['OfferList']
export type BookingLink = Schemas['BookingLink']
export type PriceComparison = Schemas['PriceComparison']
export type FlightOptions = Schemas['FlightOptions']
export type ManualBusOffer = Schemas['ManualBusOfferRequest']
export type OfferCategory = Schemas['OfferCategoryEnum']
export type OfferKind = Schemas['OfferKindEnum']
export type DataKind = Schemas['DataKindEnum']
export type PriceUnit = Schemas['PriceUnitEnum']
export type Direction = Schemas['DirectionEnum']
export type Highlight = Schemas['HighlightsEnum']

export type Itinerary = Schemas['Itinerary']
export type ItineraryDetail = Schemas['ItineraryDetail']
export type AiResponse = Schemas['AiResponse']
export type AiSuggestion = Schemas['AiSuggestion']
export type AiAction = Schemas['AiAction']
export type SharedItinerary = Schemas['SharedItinerary']
export type Plans = Schemas['Plans']
export type PlanLimits = Schemas['PlanLimits']
export type MyPlan = Schemas['MyPlan']
export type BillingInfo = Schemas['BillingInfo']
export type BillingOverview = Schemas['BillingOverview']
export type Payment = Schemas['Payment']
export type PaidPlan = BillingInfo['prices'][number]['plan']
export type Currency = 'brl' | 'usd' | 'eur'
export type ItineraryDay = Schemas['ItineraryDay']
export type ItineraryItem = Schemas['ItineraryItem']
export type ItineraryItemCreate = Schemas['ItineraryItemCreateRequest']
export type ItineraryItemPatch = Schemas['PatchedItineraryItemRequest']
export type CostSummary = Schemas['CostSummary']
export type ItineraryAlert = Schemas['Alert']
export type Favorite = Schemas['Favorite']
export type AppNotice = Schemas['Notification']

export type OfferSort = 'best_value' | 'price' | '-rating' | 'duration' | 'stops' | 'departure'

export interface OfferFilters {
  category: OfferCategory
  sort?: OfferSort
  kind?: OfferKind
  direction?: Direction
  max_price?: string
  min_rating?: string
  /** Voos: máximo de escalas (0 = só diretos). */
  max_stops?: number
  /** Voos: parte do nome da companhia. */
  airline?: string
  /** Transporte: duração máxima, em minutos. */
  max_duration?: number
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

/** Formato único de erro da API (common/exceptions.py no backend). */
export interface ApiErrorBody {
  code: string
  message: string
  fields: Record<string, string[]>
}
