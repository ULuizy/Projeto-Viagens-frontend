/**
 * "Está logado?" seguro para SSR: começa falso no servidor e na hidratação (igual ao HTML
 * gerado) e só reflete a sessão depois de montado — evita divergências de hidratação
 * nas páginas públicas renderizadas no servidor.
 */
export function useSignedIn() {
  const auth = useAuthStore()
  const mounted = useState('app-mounted', () => false)
  onMounted(() => (mounted.value = true))
  return computed(() => mounted.value && auth.isAuthenticated)
}
