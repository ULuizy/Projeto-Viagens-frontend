import { applyRegion, currentRegion, findRegion, type RegionCode } from '../i18n'

/** Cookie de preferência (não é dado pessoal). Só o navegador o aplica. */
export const useRegionCookie = () => useCookie<RegionCode>('region', { default: () => 'BR', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })

/** Região escolhida: idioma do app e moeda dos planos. */
export function useRegion() {
  const cookie = useRegionCookie()
  const region = computed(() => currentRegion())

  async function select(code: RegionCode) {
    cookie.value = code
    await applyRegion(findRegion(code))
  }

  return { region, select }
}
