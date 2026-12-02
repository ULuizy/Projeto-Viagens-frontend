/** Parada exibida no mapa do roteiro (item com coordenadas informadas pelo fornecedor). */
export interface MapStop {
  id: number
  lat: number
  lng: number
  title: string
  /** Número exibido no marcador (ordem no roteiro). */
  label: number
  day: number
}
