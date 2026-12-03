import { t } from '../i18n'

/** Identidade da marca. Para renomear o produto, altere aqui (e appName em capacitor.config.ts). */
export const BRAND = {
  name: 'TripRoteiro',
  /** Partes do logotipo: a segunda aparece em verde. */
  wordmark: ['Trip', 'Roteiro'] as const,
  get tagline() { return t('Compare opções, organize seu roteiro e viaje com tranquilidade.') },
  get description() { return t('Compare passagens de avião e ônibus, hospedagens, restaurantes e passeios e monte um roteiro personalizado dentro do seu orçamento.') },
}
