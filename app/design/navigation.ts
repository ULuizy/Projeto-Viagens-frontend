/** Itens de navegação (iguais aos modelos). Todos levam a funcionalidades existentes. */
import { t } from '../i18n'
import { Compass, Heart, House, Luggage, UserRound } from '~/icons'
import type { Component } from 'vue'

export interface NavItem {
  to: string
  label: string
  icon: Component
  match: (path: string) => boolean
}

const isTripArea = (p: string) => (p.startsWith('/viagens') && p !== '/viagens/nova') || p.startsWith('/roteiros')

/** Barra inferior do celular: Início, Explorar, Minhas viagens, Favoritos, Perfil. */
export const BOTTOM_NAV: NavItem[] = [
  { to: '/inicio', get label() { return t('Início') }, icon: House, match: p => p === '/inicio' || p === '/viagens/nova' },
  { to: '/explorar', get label() { return t('Explorar') }, icon: Compass, match: p => p.startsWith('/explorar') },
  { to: '/viagens', get label() { return t('Minhas viagens') }, icon: Luggage, match: isTripArea },
  { to: '/favoritos', get label() { return t('Favoritos') }, icon: Heart, match: p => p.startsWith('/favoritos') },
  { to: '/conta', get label() { return t('Perfil') }, icon: UserRound, match: p => p.startsWith('/conta') },
]

/** Menu superior do computador: Início, Planejar Viagem, Minhas Viagens, Descobrir Destinos, Planos. */
export const TOP_NAV: Omit<NavItem, 'icon'>[] = [
  { to: '/inicio', get label() { return t('Início') }, match: p => p === '/inicio' },
  { to: '/viagens/nova', get label() { return t('Planejar Viagem') }, match: p => p === '/viagens/nova' },
  { to: '/viagens', get label() { return t('Minhas Viagens') }, match: isTripArea },
  { to: '/explorar', get label() { return t('Descobrir Destinos') }, match: p => p.startsWith('/explorar') },
  { to: '/planos', get label() { return t('Planos') }, match: p => p.startsWith('/planos') },
]
