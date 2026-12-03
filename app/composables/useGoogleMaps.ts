import { t } from '../i18n'

/**
 * Carrega a Maps JavaScript API uma única vez (script assíncrono, só no navegador).
 * A chave é de NAVEGADOR e fica pública; a proteção é a restrição por referenciador HTTP e por API no Google Cloud.
 *
 * Sem chave, ou se o Google recusar a chave/o carregamento, `enabled` vira falso e o mapa usa o Leaflet como reserva.
 * Atenção: com chave inválida o script carrega normalmente e o Google só avisa depois, por `gm_authFailure`; por isso a
 * falha é um estado compartilhado (e não só a rejeição do `load()`), e nunca se tenta de novo na mesma sessão.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
let loading: Promise<any> | undefined
const failed = ref(false)

export function useGoogleMaps() {
  const config = useRuntimeConfig().public
  /** Há chave e o Google não a recusou nesta sessão. */
  const enabled = computed(() => Boolean(config.googleMapsKey) && !failed.value)

  function load(): Promise<any> {
    if (!import.meta.client) return Promise.reject(new Error(t('Somente no navegador')))
    if (!enabled.value) return Promise.reject(new Error(t('Google Maps indisponível')))
    loading ??= new Promise((resolve, reject) => {
      const w = window as any
      const fail = (error: Error) => {
        failed.value = true
        reject(error)
      }
      w.gm_authFailure = () => fail(new Error(t('Chave do Google Maps recusada')))
      w.__initGoogleMaps = async () => {
        try {
          const [maps, marker] = await Promise.all([w.google.maps.importLibrary('maps'), w.google.maps.importLibrary('marker')])
          resolve({ ...maps, ...marker, maps: w.google.maps })
        }
        catch (e) {
          fail(e as Error)
        }
      }
      const script = document.createElement('script')
      const params = new URLSearchParams({ key: String(config.googleMapsKey), loading: 'async', callback: '__initGoogleMaps', language: 'pt-BR', region: 'BR', v: 'weekly' })
      script.src = `https://maps.googleapis.com/maps/api/js?${params}`
      script.async = true
      script.onerror = () => fail(new Error(t('Falha ao carregar o Google Maps')))
      document.head.appendChild(script)
    })
    return loading
  }

  return { enabled, load }
}
