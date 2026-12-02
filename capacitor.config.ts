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
  // O registro do Capacitor inclui o que os plugins recebem e devolvem (tokens inclusive): desligado.
  loggingBehavior: 'none',
  android: {
    allowMixedContent: false, // a API em produção deve usar HTTPS
  },
  ios: {
    contentInset: 'never',
    preferredContentMode: 'mobile',
  },
  plugins: {
    // Só o Google: os outros provedores do plugin não entram no app.
    SocialLogin: {
      providers: { google: true, facebook: false, apple: false, twitter: false },
    },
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
    /**
     * Atualizações remotas do frontend (Capgo), sem nova instalação. Veja PUBLICACAO.md.
     * Modo manual: o app consulta, mostra o modal "Atualizar agora / mais tarde" e só então baixa e aplica
     * (app/stores/updater.ts). O canal é o `production`, o padrão do Capgo: `bundle upload --channel=production`.
     */
    CapacitorUpdater: {
      autoUpdate: 'off', // quem decide é o usuário, pelo modal (nada é aplicado sozinho)
      appReadyTimeout: 15000, // o app chama notifyAppReady() ao abrir; sem isso o plugin volta ao pacote anterior
      responseTimeout: 30,
      keepUrlPathAfterReload: true, // depois de atualizar, volta para a tela em que o usuário estava
      resetWhenUpdate: true, // ao instalar um APK/IPA novo da loja, descarta pacotes remotos mais antigos
      autoDeleteFailed: true,
      autoDeletePrevious: true,
    },
  },
}

export default config
