import { afterEach, describe, expect, it, vi } from 'vitest'

const fetchMock = vi.hoisted(() => vi.fn())
vi.mock('ofetch', async (importOriginal) => {
  const original = await importOriginal<typeof import('ofetch')>()
  return { ...original, $fetch: fetchMock }
})

const { ApiError, createApiClient, toApiError } = await import('~/services/api/client')

function httpError(status: number, data?: object) {
  return Object.assign(new Error('http'), { status, data })
}

afterEach(() => fetchMock.mockReset())

describe('toApiError', () => {
  it('usa o formato padrão de erro da API', () => {
    const error = toApiError(httpError(400, {
      code: 'validation_error',
      message: 'Verifique os dados informados.',
      fields: { end_date: ['Data inválida.'] },
    }))
    expect(error).toBeInstanceOf(ApiError)
    expect(error.status).toBe(400)
    expect(error.fieldError('end_date')).toBe('Data inválida.')
  })

  it('trata falhas de rede', () => {
    const error = toApiError(new TypeError('fetch failed'))
    expect(error.code).toBe('network_error')
    expect(error.status).toBe(0)
  })
})

describe('createApiClient', () => {
  it('envia o token e cookies de autenticação', async () => {
    fetchMock.mockResolvedValue({ ok: true })
    const client = createApiClient({ baseURL: 'http://api', getToken: () => 'abc' })
    await client.get('/trips/', { page: 2 })
    expect(fetchMock).toHaveBeenCalledWith('/trips/', expect.objectContaining({
      baseURL: 'http://api',
      method: 'GET',
      query: { page: 2 },
      credentials: 'include',
      headers: { Authorization: 'Bearer abc' },
    }))
  })

  it('renova a sessão uma vez em 401 e repete a requisição', async () => {
    fetchMock.mockRejectedValueOnce(httpError(401)).mockResolvedValueOnce({ id: 1 })
    const onUnauthorized = vi.fn().mockResolvedValue(true)
    const client = createApiClient({ baseURL: 'http://api', onUnauthorized })
    await expect(client.get('/trips/1/')).resolves.toEqual({ id: 1 })
    expect(onUnauthorized).toHaveBeenCalledOnce()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('não entra em laço quando a renovação falha', async () => {
    fetchMock.mockRejectedValue(httpError(401, { code: 'not_authenticated', message: 'x', fields: {} }))
    const onUnauthorized = vi.fn().mockResolvedValue(false)
    const client = createApiClient({ baseURL: 'http://api', onUnauthorized })
    await expect(client.get('/trips/')).rejects.toMatchObject({ status: 401 })
    expect(fetchMock).toHaveBeenCalledOnce()
  })
})

describe('GETs simultâneos idênticos', () => {
  it('compartilham uma única requisição e voltam a buscar depois que ela termina', async () => {
    fetchMock.mockResolvedValue({ id: 1 })
    const client = createApiClient({ baseURL: 'http://api' })
    const [a, b] = await Promise.all([client.get('/trips/1/'), client.get('/trips/1/')])
    expect(a).toEqual(b)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await client.get('/trips/1/')
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('não junta consultas diferentes nem POSTs', async () => {
    fetchMock.mockResolvedValue({})
    const client = createApiClient({ baseURL: 'http://api' })
    await Promise.all([client.get('/offers/', { page: 1 }), client.get('/offers/', { page: 2 }), client.post('/x/', {}), client.post('/x/', {})])
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })
})
