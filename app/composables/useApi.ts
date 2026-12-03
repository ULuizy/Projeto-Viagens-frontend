import { t } from '../i18n'
import { authApi } from '~/services/api/auth'
import { billingApi } from '~/services/api/billing'
import { createApiClient } from '~/services/api/client'
import { favoritesApi } from '~/services/api/favorites'
import { itinerariesApi } from '~/services/api/itineraries'
import { notificationsApi } from '~/services/api/notifications'
import { plansApi } from '~/services/api/plans'
import { platformHeaders } from '~/services/api/platformHeaders'
import { searchApi } from '~/services/api/search'
import { tripsApi } from '~/services/api/trips'

/**
 * Ponto único de acesso à API autenticada.
 * Em HTTP 401 tenta renovar a sessão uma vez; se falhar, leva ao login.
 */
export function useApi() {
  const { apiBase } = useRuntimeConfig().public
  const auth = useAuthStore()

  const client = createApiClient({
    baseURL: apiBase,
    getToken: () => auth.accessToken,
    headers: platformHeaders(),
    onUnauthorized: async () => {
      const renewed = await auth.refresh()
      if (!renewed) {
        useNotificationsStore().notify(t('Sua sessão expirou. Entre novamente.'), 'warning')
        await navigateTo({ path: '/entrar', query: { next: useRoute().fullPath } })
      }
      return renewed
    },
  })

  return {
    auth: authApi(client),
    trips: tripsApi(client),
    search: searchApi(client),
    itineraries: itinerariesApi(client),
    favorites: favoritesApi(client),
    notifications: notificationsApi(client),
    plans: plansApi(client),
    billing: billingApi(client),
  }
}
