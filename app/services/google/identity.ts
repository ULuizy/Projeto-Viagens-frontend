/**
 * Obtém um ID token do Google para enviar à nossa API, que é quem o valida. O token vive só em memória: não é
 * guardado, registrado em log nem colocado em URL. Cada tentativa usa um nonce emitido pelo backend.
 *
 * - Navegador: Google Identity Services (botão oficial do Google).
 * - App Android/iOS: SDK nativo (Credential Manager / Google Sign-In). O Google não permite login dentro de WebView.
 */
import { t } from '../../i18n'
import { Capacitor } from '@capacitor/core'

export interface GoogleCredential {
  credential: string
  nonce: string
}

interface GoogleIds {
  web: string
  ios: string
}

interface GoogleIdentity {
  initialize(config: Record<string, unknown>): void
  renderButton(parent: HTMLElement, options: Record<string, unknown>): void
}

const SCRIPT = 'https://accounts.google.com/gsi/client?hl=pt-BR'
let loading: Promise<GoogleIdentity> | null = null

/** Há como entrar com o Google aqui? (No app, só nas versões instaladas que já trazem o plugin nativo.) */
export function googleSignInAvailable(ids: GoogleIds): boolean {
  if (!ids.web) return false
  if (!Capacitor.isNativePlatform()) return true
  if (!Capacitor.isPluginAvailable('SocialLogin')) return false
  return Capacitor.getPlatform() !== 'ios' || Boolean(ids.ios)
}

export function loadGoogleIdentity(): Promise<GoogleIdentity> {
  loading ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => resolve((window as unknown as { google: { accounts: { id: GoogleIdentity } } }).google.accounts.id)
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error(t('Não foi possível carregar o login do Google.')))
    }
    document.head.appendChild(script)
  })
  return loading
}

/** Abre o seletor de contas do sistema e devolve o ID token; `null` se o usuário desistir. */
export async function nativeGoogleToken(ids: GoogleIds, nonce: string): Promise<string | null> {
  const { SocialLogin } = await import('@capgo/capacitor-social-login')
  await SocialLogin.initialize({
    google: { webClientId: ids.web, iOSClientId: ids.ios || undefined, iOSServerClientId: ids.web, mode: 'online' },
  })
  try {
    const { result } = await SocialLogin.login({ provider: 'google', options: { nonce } })
    return 'idToken' in result ? result.idToken : null
  }
  catch (error) {
    if (/cancel/i.test(String((error as Error)?.message ?? error))) return null
    throw new Error(t('Não foi possível entrar com o Google neste aparelho.'))
  }
  finally {
    // A sessão é a nossa: o aparelho não precisa continuar "logado no Google" dentro do app.
    await SocialLogin.logout({ provider: 'google' }).catch(() => undefined)
  }
}
