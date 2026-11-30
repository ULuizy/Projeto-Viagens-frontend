import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Apps Android e iOS (Capacitor).
 *
 * ATENÇÃO: `appId` é o identificador permanente nas lojas (Google Play e App Store).
 * Troque pelo domínio da sua empresa ANTES da primeira publicação; depois não pode mudar.
 */
const config: CapacitorConfig = {
  appId: 'br.com.planejadorviagens.app',
  appName: 'TripRoteiro',
  webDir: '.output/public',
  backgroundColor: '#0b2b5c',
  android: {
    allowMixedContent: false, // a API em produção deve usar HTTPS
  },
  ios: {
    contentInset: 'never',
    preferredContentMode: 'mobile',
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
    },
    SplashScreen: {
      launchAutoHide: false, // escondida pelo app depois de restaurar a sessão
      backgroundColor: '#0b2b5c',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    Keyboard: {
      resizeOnFullScreen: true,
    },
  },
}

export default config
