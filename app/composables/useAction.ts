import { type ApiError, toApiError } from '~/services/api/client'

interface ActionOptions {
  /** Exibe o erro como notificação (para ações sem formulário). */
  notifyError?: boolean
}

/**
 * Executa uma ação assíncrona (salvar, excluir...) controlando carregamento e erro.
 * Retorna `undefined` quando a ação falha; o erro fica em `error`.
 */
export function useAction<Args extends unknown[], Result>(
  fn: (...args: Args) => Promise<Result>,
  { notifyError = false }: ActionOptions = {},
) {
  const pending = ref(false)
  const error = ref<ApiError | null>(null)

  async function run(...args: Args): Promise<Result | undefined> {
    pending.value = true
    error.value = null
    try {
      return await fn(...args)
    }
    catch (e) {
      error.value = toApiError(e)
      if (notifyError) useNotificationsStore().notify(error.value.message, 'error')
      return undefined
    }
    finally {
      pending.value = false
    }
  }

  return { run, pending, error }
}
