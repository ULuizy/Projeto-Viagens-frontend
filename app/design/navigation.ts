/** Itens de navegação (iguais aos modelos). Todos levam a funcionalidades existentes. */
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
  { to: '/inicio', label: 'Início', icon: House, match: p => p === '/inicio' || p === '/viagens/nova' },
  { to: '/explorar', label: 'Explorar', icon: Compass, match: p => p.startsWith('/explorar') },
  { to: '/viagens', label: 'Minhas viagens', icon: Luggage, match: isTripArea },
  { to: '/favoritos', label: 'Favoritos', icon: Heart, match: p => p.startsWith('/favoritos') },
  { to: '/conta', label: 'Perfil', icon: UserRound, match: p => p.startsWith('/conta') },
]

/** Menu superior do computador: Início, Planejar Viagem, Minhas Viagens, Descobrir Destinos, Planos. */
export const TOP_NAV: Omit<NavItem, 'icon'>[] = [
  { to: '/inicio', label: 'Início', match: p => p === '/inicio' },
  { to: '/viagens/nova', label: 'Planejar Viagem', match: p => p === '/viagens/nova' },
  { to: '/viagens', label: 'Minhas Viagens', match: isTripArea },
  { to: '/explorar', label: 'Descobrir Destinos', match: p => p.startsWith('/explorar') },
  { to: '/planos', label: 'Planos', match: p => p.startsWith('/planos') },
]
