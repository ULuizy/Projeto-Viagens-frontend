/** Dados compartilhados da sessão: favoritos (corações) e notificações (sino). */
export default defineNuxtPlugin(() => {
  const auth = useAuthStore()
  const favorites = useFavoritesStore()
  const inbox = useInboxStore()

  watch(() => auth.isAuthenticated, (logged) => {
    if (logged) {
      void favorites.load(true).catch(() => {})
      void inbox.refresh(true).catch(() => {})
    }
    else {
      favorites.reset()
      inbox.reset()
    }
  }, { immediate: true })

  // Atualiza o sino ao navegar (limitado a 1x por minuto na store).
  useRouter().afterEach(() => {
    if (auth.isAuthenticated) void inbox.refresh().catch(() => {})
  })
})
