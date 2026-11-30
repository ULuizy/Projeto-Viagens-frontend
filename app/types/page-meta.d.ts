// Opções de layout por página (definePageMeta).
declare module '#app' {
  interface PageMeta {
    /** Barra superior no celular: transparente sobre o hero ou branca. Padrão: 'solid'. */
    topBar?: 'overlay' | 'solid'
    /** Rota do botão voltar no celular (sem valor: mostra o menu). */
    back?: string | ((route: import('vue-router').RouteLocationNormalizedLoaded) => string)
  }
}

export {}
