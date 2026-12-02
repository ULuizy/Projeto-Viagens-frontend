import { googleSignInAvailable } from '~/services/google/identity'

/** Client IDs (públicos) e disponibilidade do login com Google neste aparelho. */
export function useGoogleSignIn() {
  const config = useRuntimeConfig().public
  const ids = { web: String(config.googleClientId || ''), ios: String(config.googleIosClientId || '') }
  return { ids, available: import.meta.client && googleSignInAvailable(ids) }
}
