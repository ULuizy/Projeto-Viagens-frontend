import { t } from '../../i18n'
import { $fetch, FetchError } from 'ofetch'
import type { ApiErrorBody } from '~/types'

/** Erro normalizado de qualquer chamada à API. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string[]> = {},
    /** Corpo completo do erro: erros de negócio trazem dados extras (ex.: `new_amount`). */
    public data: Record<string, unknown> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }

  /** Primeira mensagem de um campo, para exibir junto ao input. */
  fieldError(field: string): string | undefined {
    return this.fields[field]?.[0]
  }
}

const NETWORK_MESSAGE = 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof FetchError || (error && typeof error === 'object' && 'status' in error)) {
    const { status, data } = error as { status?: number, data?: Partial<ApiErrorBody> }
    if (!status) return new ApiError(0, 'network_error', t(NETWORK_MESSAGE))
    return new ApiError(
      status,
      data?.code ?? 'error',
      data?.message ?? t('Ocorreu um erro inesperado. Tente novamente.'),
      data?.fields ?? {},
      (data ?? {}) as Record<string, unknown>,
    )
  }
  return new ApiError(0, 'network_error', t(NETWORK_MESSAGE))
}

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE'

interface RequestOptions {
  body?: object
  query?: Record<string, unknown>
}

export interface ApiClientOptions {
  baseURL: string
  getToken?: () => string | null
  /** Headers enviados em todas as requisições (ex.: identificação do app nativo). */
  headers?: Record<string, string>
  /** Chamado em HTTP 401; deve renovar a sessão e retornar se deu certo. */
  onUnauthorized?: () => Promise<boolean>
}

/** Compartilhado entre clientes: `useApi()` cria um cliente por uso, e o mesmo GET pode partir de componentes diferentes. */
const inFlight = new Map<string, Promise<unknown>>()

export function createApiClient({ baseURL, getToken, headers = {}, onUnauthorized }: ApiClientOptions) {
  async function request<T>(method: Method, path: string, options: RequestOptions = {}, retry = true): Promise<T> {
    const token = getToken?.()
    try {
      return await $fetch<T>(path, {
        baseURL,
        method,
        body: options.body,
        query: options.query,
        // Envia o cookie HttpOnly do refresh token nas rotas de autenticação.
        credentials: 'include',
        headers: token ? { ...headers, Authorization: `Bearer ${token}` } : headers,
      })
    }
    catch (error) {
      const apiError = toApiError(error)
      if (apiError.status === 401 && retry && onUnauthorized && (await onUnauthorized())) {
        return request<T>(method, path, options, false)
      }
      throw apiError
    }
  }

  /**
   * GETs idênticos feitos ao mesmo tempo (ex.: a página e o painel pedindo a mesma viagem) compartilham UMA requisição.
   * Só vale enquanto a resposta não chega: depois disso a próxima chamada busca dado novo.
   */
  function get<T>(path: string, query?: RequestOptions['query']): Promise<T> {
    const key = `${baseURL}|${getToken?.() ?? ''}|${path}|${JSON.stringify(query ?? {})}`
    const existing = inFlight.get(key)
    if (existing) return existing as Promise<T>
    const promise = request<T>('GET', path, { query }).finally(() => inFlight.delete(key))
    inFlight.set(key, promise)
    return promise
  }

  return {
    get,
    post: <T>(path: string, body?: object) => request<T>('POST', path, { body }),
    patch: <T>(path: string, body: object) => request<T>('PATCH', path, { body }),
    delete: <T = void>(path: string) => request<T>('DELETE', path),
  }
}

export type ApiClient = ReturnType<typeof createApiClient>
