/** Aplica a região salva. Em páginas vindas do servidor (em português), só depois da hidratação. */
import { applyRegion, findRegion } from '../i18n'

export default defineNuxtPlugin(async (nuxtApp) => {
  const region = findRegion(useRegionCookie().value)
  if (region.code === 'BR') return
  if (nuxtApp.payload.serverRendered) nuxtApp.hook('app:suspense:resolve', () => void applyRegion(region))
  else await applyRegion(region)
})
