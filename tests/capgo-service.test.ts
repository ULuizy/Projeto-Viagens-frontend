import { afterEach, describe, expect, it, vi } from 'vitest'

const plugin = vi.hoisted(() => ({
  notifyAppReady: vi.fn(),
  getLatest: vi.fn(),
  current: vi.fn(),
  download: vi.fn(),
  set: vi.fn(),
  addListener: vi.fn(),
}))
vi.mock('@capgo/capacitor-updater', () => ({ CapacitorUpdater: plugin }))

const { applyBundle, downloadBundle, fetchLatest, notifyReady } = await import('~/services/updater/capgo')

afterEach(() => Object.values(plugin).forEach(fn => fn.mockReset()))

describe('notifyReady (evita rollback indevido)', () => {
  it('confirma ao plugin que o pacote carregou', async () => {
    plugin.notifyAppReady.mockResolvedValue({ bundle: {} })
    await notifyReady()
    expect(plugin.notifyAppReady).toHaveBeenCalledTimes(1)
  })

  it('nunca impede o app de abrir, mesmo se o plugin falhar', async () => {
    plugin.notifyAppReady.mockRejectedValue(new Error('boom'))
    await expect(notifyReady()).resolves.toBeUndefined()
  })
})

describe('fetchLatest', () => {
  const current = { bundle: { version: '1.0.0' } }

  it('devolve a versão nova com o necessário para baixar', async () => {
    plugin.getLatest.mockResolvedValue({ version: '1.0.1', url: 'https://cdn/b.zip', checksum: 'c', sessionKey: 's' })
    plugin.current.mockResolvedValue(current)
    expect(await fetchLatest('1.0.0')).toEqual({ version: '1.0.1', url: 'https://cdn/b.zip', checksum: 'c', sessionKey: 's' })
  })

  it.each([
    ['já está atualizado', { version: '1.0.0', kind: 'up_to_date', error: 'no_new_version_available' }],
    ['atualização bloqueada', { version: '1.0.1', url: 'u', kind: 'blocked' }],
    ['falha do servidor', { version: '1.0.1', url: 'u', kind: 'failed' }],
    ['incompatível com o app instalado (exige novo APK)', { version: '2.0.0', url: 'u', breaking: true }],
    ['sem arquivo para baixar', { version: '1.0.1' }],
  ])('devolve null quando %s', async (_nome, resposta) => {
    plugin.getLatest.mockResolvedValue(resposta)
    plugin.current.mockResolvedValue(current)
    expect(await fetchLatest('1.0.0')).toBeNull()
  })

  it('não volta para um pacote mais antigo que o código do APK', async () => {
    plugin.getLatest.mockResolvedValue({ version: '1.0.8', url: 'u' })
    expect(await fetchLatest('1.0.9')).toBeNull()
  })

  it('devolve null se a versão já é a instalada', async () => {
    plugin.getLatest.mockResolvedValue({ version: '1.0.0', url: 'u' })
    plugin.current.mockResolvedValue(current)
    expect(await fetchLatest('1.0.0')).toBeNull()
  })
})

describe('download e aplicação', () => {
  it('baixa com checksum, relata o progresso, remove o ouvinte e devolve o id do pacote', async () => {
    const remove = vi.fn()
    let listener: (e: { percent: number }) => void = () => {}
    plugin.addListener.mockImplementation(async (_name: string, fn: typeof listener) => {
      listener = fn
      return { remove }
    })
    plugin.download.mockImplementation(async () => {
      listener({ percent: 55.4 })
      return { id: 'abc' }
    })
    const progress = vi.fn()
    const id = await downloadBundle({ version: '1.0.1', url: 'u', checksum: 'c' }, progress)
    expect(id).toBe('abc')
    expect(progress).toHaveBeenCalledWith(55)
    expect(plugin.download).toHaveBeenCalledWith({ url: 'u', version: '1.0.1', checksum: 'c', sessionKey: undefined })
    expect(remove).toHaveBeenCalled()
  })

  it('remove o ouvinte mesmo se o download falhar', async () => {
    const remove = vi.fn()
    plugin.addListener.mockResolvedValue({ remove })
    plugin.download.mockRejectedValue(new Error('network'))
    await expect(downloadBundle({ version: '1', url: 'u' }, () => {})).rejects.toThrow('network')
    expect(remove).toHaveBeenCalled()
  })

  it('aplica o pacote baixado', async () => {
    await applyBundle('abc')
    expect(plugin.set).toHaveBeenCalledWith({ id: 'abc' })
  })
})
