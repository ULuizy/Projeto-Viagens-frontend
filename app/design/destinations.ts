/**
 * Destinos em destaque (página Explorar e selo do hero). Conteúdo editorial estático:
 * descrições curtas e gerais, sem preços (os preços vêm sempre das pesquisas).
 * As fotos ficam em public/images/destinos/ (créditos em public/images/CREDITOS.md).
 */
import { t } from '../i18n'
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
  { key: 'salvador', name: 'Salvador', state: 'BA', region: 'Nordeste', get text() { return t('Praias, história, cultura e muita energia baiana.') }, interests: ['beach', 'history', 'culture', 'gastronomy'] },
  { key: 'rio-de-janeiro', name: 'Rio de Janeiro', state: 'RJ', region: 'Sudeste', get text() { return t('Praias famosas, mirantes e natureza dentro da cidade.') }, interests: ['beach', 'nature', 'culture', 'nightlife'] },
  { key: 'gramado', name: 'Gramado', state: 'RS', region: 'Sul', get text() { return t('Serra gaúcha, clima de montanha e boa gastronomia.') }, interests: ['gastronomy', 'nature', 'shopping'] },
  { key: 'fernando-de-noronha', name: 'Fernando de Noronha', state: 'PE', region: 'Nordeste', get text() { return t('Arquipélago de mar transparente, trilhas e mergulho.') }, interests: ['beach', 'nature', 'adventure'] },
  { key: 'foz-do-iguacu', name: 'Foz do Iguaçu', state: 'PR', region: 'Sul', get text() { return t('Cataratas impressionantes e passeios na natureza.') }, interests: ['nature', 'adventure'] },
  { key: 'florianopolis', name: 'Florianópolis', state: 'SC', region: 'Sul', get text() { return t('Ilha com dezenas de praias, lagoas e trilhas.') }, interests: ['beach', 'nature', 'adventure', 'gastronomy'] },
  { key: 'ouro-preto', name: 'Ouro Preto', state: 'MG', region: 'Sudeste', get text() { return t('Cidade histórica com igrejas barrocas e ladeiras de pedra.') }, interests: ['history', 'culture'] },
  { key: 'lencois-maranhenses', name: 'Lençóis Maranhenses', state: 'MA', region: 'Nordeste', get text() { return t('Dunas brancas e lagoas de água doce.') }, interests: ['nature', 'adventure'] },
  { key: 'sao-paulo', name: 'São Paulo', state: 'SP', region: 'Sudeste', get text() { return t('Metrópole de museus, gastronomia e vida cultural o ano todo.') }, interests: ['culture', 'gastronomy', 'shopping', 'nightlife'] },
  { key: 'recife', name: 'Recife', state: 'PE', region: 'Nordeste', get text() { return t('Centro histórico, frevo, arrecifes e a praia de Boa Viagem.') }, interests: ['history', 'culture', 'beach', 'gastronomy'] },
  { key: 'fortaleza', name: 'Fortaleza', state: 'CE', region: 'Nordeste', get text() { return t('Praias urbanas, barracas, passeios de buggy e forró.') }, interests: ['beach', 'gastronomy', 'nightlife'] },
  { key: 'jericoacoara', name: 'Jericoacoara', state: 'CE', region: 'Nordeste', get text() { return t('Dunas, lagoas e o pôr do sol mais famoso do Ceará.') }, interests: ['beach', 'nature', 'adventure'] },
  { key: 'maceio', name: 'Maceió', state: 'AL', region: 'Nordeste', get text() { return t('Piscinas naturais, jangadas e águas mornas.') }, interests: ['beach', 'nature', 'gastronomy'] },
  { key: 'curitiba', name: 'Curitiba', state: 'PR', region: 'Sul', get text() { return t('Parques, boa mobilidade e um centro cultural bem cuidado.') }, interests: ['culture', 'nature', 'gastronomy'] },
  { key: 'paraty', name: 'Paraty', state: 'RJ', region: 'Sudeste', get text() { return t('Casarões coloniais, cachoeiras e passeios de barco.') }, interests: ['history', 'beach', 'nature'] },
  { key: 'brasilia', name: 'Brasília', state: 'DF', region: 'Centro-Oeste', get text() { return t('Arquitetura modernista de Niemeyer e céu aberto.') }, interests: ['culture', 'history'] },
  { key: 'bonito', name: 'Bonito', state: 'MS', region: 'Centro-Oeste', get text() { return t('Rios cristalinos, flutuação, grutas e ecoturismo.') }, interests: ['nature', 'adventure'] },
]

export function findDestination(name?: string | null): Destination | undefined {
  if (!name) return undefined
  const key = destinationKey(name)
  return DESTINATIONS.find(d => d.key === key)
}
