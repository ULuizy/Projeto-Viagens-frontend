/**
 * Tema claro (padrão) ou escuro, escolhido pelo botão sol/lua no topo.
 * A escolha fica num cookie (preferência visual, não é dado pessoal), lido também
 * no servidor: a página já chega no tema certo, sem "piscar".
 */
export type Theme = 'light' | 'dark'

const THEME_COLOR: Record<Theme, string> = { light: '#0b2b5c', dark: '#07172f' }

export function useTheme() {
  const theme = useCookie<Theme>('theme', {
    default: () => 'light',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  const isDark = computed(() => theme.value === 'dark')

  function toggle() {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  return { theme, isDark, toggle }
}

/** Aplica o tema ao <html> (chamado uma vez em app.vue). */
export function useThemeHead() {
  const { isDark } = useTheme()
  useHead({
    htmlAttrs: { class: computed(() => (isDark.value ? 'dark' : '')) },
    meta: [{ name: 'theme-color', content: computed(() => THEME_COLOR[isDark.value ? 'dark' : 'light']) }],
  })
}
