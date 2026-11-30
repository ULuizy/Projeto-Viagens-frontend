/**
 * Protege rotas privadas no navegador. Não substitui as permissões da API:
 * o backend valida o token e o dono de cada recurso em todas as requisições.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return // páginas privadas são renderizadas apenas no cliente
  const auth = useAuthStore()
  await auth.init()
  if (!auth.isAuthenticated) {
    return navigateTo({ path: '/entrar', query: { next: to.fullPath } })
  }
})
