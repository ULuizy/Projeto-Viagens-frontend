/**
 * Destinos em destaque (página Explorar e selo do hero). Conteúdo editorial estático:
 * descrições curtas e gerais, sem preços (os preços vêm sempre das pesquisas).
 * As fotos ficam em public/images/destinos/ (créditos em public/images/CREDITOS.md).
 */
import type { Interest } from '~/types'

export interface Destination {
  key: string
  name: string
  state: string
  region: 'Nordeste' | 'Sudeste' | 'Sul' | 'Centro-Oeste' | 'Norte'
  text: string
  interests: Interest[]
}

export const DESTINATIONS: Destination[] = [
  { key: 'salvador', name: 'Salvador', state: 'BA', region: 'Nordeste', text: 'Praias, história, cultura e muita energia baiana.', interests: ['beach', 'history', 'culture', 'gastronomy'] },
  { key: 'rio-de-janeiro', name: 'Rio de Janeiro', state: 'RJ', region: 'Sudeste', text: 'Praias famosas, mirantes e natureza dentro da cidade.', interests: ['beach', 'nature', 'culture', 'nightlife'] },
  { key: 'gramado', name: 'Gramado', state: 'RS', region: 'Sul', text: 'Serra gaúcha, clima de montanha e boa gastronomia.', interests: ['gastronomy', 'nature', 'shopping'] },
  { key: 'fernando-de-noronha', name: 'Fernando de Noronha', state: 'PE', region: 'Nordeste', text: 'Arquipélago de mar transparente, trilhas e mergulho.', interests: ['beach', 'nature', 'adventure'] },
  { key: 'foz-do-iguacu', name: 'Foz do Iguaçu', state: 'PR', region: 'Sul', text: 'Cataratas impressionantes e passeios na natureza.', interests: ['nature', 'adventure'] },
  { key: 'florianopolis', name: 'Florianópolis', state: 'SC', region: 'Sul', text: 'Ilha com dezenas de praias, lagoas e trilhas.', interests: ['beach', 'nature', 'adventure', 'gastronomy'] },
  { key: 'ouro-preto', name: 'Ouro Preto', state: 'MG', region: 'Sudeste', text: 'Cidade histórica com igrejas barrocas e ladeiras de pedra.', interests: ['history', 'culture'] },
  { key: 'lencois-maranhenses', name: 'Lençóis Maranhenses', state: 'MA', region: 'Nordeste', text: 'Dunas brancas e lagoas de água doce.', interests: ['nature', 'adventure'] },
]

export function findDestination(name?: string | null): Destination | undefined {
  if (!name) return undefined
  const key = destinationKey(name)
  return DESTINATIONS.find(d => d.key === key)
}
