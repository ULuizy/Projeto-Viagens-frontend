import { defineStore } from 'pinia'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  /** Texto do botão que desiste (padrão "Cancelar"); use outro quando "cancelar" for a própria ação. */
  cancelLabel?: string
  danger?: boolean
}

/** Diálogo de confirmação do app (substitui o confirm() do navegador, que destoa no app nativo). */
export const useDialogsStore = defineStore('dialogs', () => {
  const current = ref<ConfirmOptions | null>(null)
  let resolver: ((value: boolean) => void) | null = null

  function confirm(options: ConfirmOptions): Promise<boolean> {
    resolver?.(false)
    current.value = options
    return new Promise((resolve) => {
      resolver = resolve
    })
  }

  function answer(value: boolean) {
    resolver?.(value)
    resolver = null
    current.value = null
  }

  return { current, confirm, answer }
})
