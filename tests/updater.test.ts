import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'

// Auto-imports do Nuxt usados pela store.
vi.stubGlobal('ref', ref)
vi.stubGlobal('computed', computed)
vi.stubGlobal('useRuntimeConfig', () => ({ public: { appVersion: '1.0.0' } }))

const native = vi.hoisted(() => ({ value: true }))
const capgo = vi.hoisted(() => ({
  fetchLatest: vi.fn(),
  downloadBundle: vi.fn(),
  applyBundle: vi.fn(),
}))
vi.mock('~/utils/platform', () => ({ isNativeApp: () => native.value }))
vi.mock('~/services/updater/capgo', () => capgo)

const policy = await import('~/utils/updatePolicy')
const { useUpdaterStore } = await import('~/stores/updater')

const NEW = { version: '1.0.1', url: 'https://cdn/bundle.zip', checksum: 'abc' }

const storage = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => storage.get(k) ?? null,
  setItem: (k: string, v: string) => void storage.set(k, v),
  removeItem: (k: string) => void storage.delete(k),
})

beforeEach(() => {
  setActivePinia(createPinia())
  storage.clear()
  native.value = true
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-01T12:00:00Z'))
})
afterEach(() => {
  vi.useRealTimers()
  Object.values(capgo).forEach(fn => fn.mockReset())
})

describe('política de verificação', () => {
  it('verifica na primeira vez e depois só após o intervalo', () => {
    expect(policy.shouldCheck(1000, 0)).toBe(true)
    expect(policy.shouldCheck(1000 + policy.CHECK_INTERVAL_MS - 1, 1000)).toBe(false)
    expect(policy.shouldCheck(1000 + policy.CHECK_INTERVAL_MS, 1000)).toBe(true)
  })

  it('adia só a mesma versão e só até o prazo', () => {
    const snooze = { version: '1.0.1', until: 5000 }
    expect(policy.isSnoozed(4999, snooze, '1.0.1')).toBe(true)
    expect(policy.isSnoozed(5000, snooze, '1.0.1')).toBe(false)
    expect(policy.isSnoozed(4999, snooze, '1.0.2')).toBe(false) // versão mais nova pergunta de novo
    expect(policy.isSnoozed(1, null, '1.0.1')).toBe(false)
  })

  it('ignora dados corrompidos do armazenamento', () => {
    expect(policy.parseSnooze('{quebrado')).toBeNull()
    expect(policy.parseSnooze('{"version":1}')).toBeNull()
    expect(policy.parseSnooze(null)).toBeNull()
    expect(policy.parseSnooze('{"version":"1.0.1","until":9}')).toEqual({ version: '1.0.1', until: 9 })
  })

  it('traduz erros de rede e de verificação para mensagens claras', () => {
    expect(policy.describeUpdateError(new Error('Unable to resolve host'))).toMatch(/conexão/)
    expect(policy.describeUpdateError(new Error('checksum mismatch'))).toMatch(/segurança/)
    expect(policy.describeUpdateError(new Error('xyz'))).toMatch(/instalar/)
  })
})

describe('verificação e modal', () => {
  it('abre o modal quando há versão nova', async () => {
    capgo.fetchLatest.mockResolvedValue(NEW)
    const updater = useUpdaterStore()
    await updater.check(true)
    expect(updater.promptOpen).toBe(true)
    expect(updater.status).toBe('available')
    expect(updater.update?.version).toBe('1.0.1')
  })

  it('não mostra nada quando o app já está atualizado ou a consulta falha', async () => {
    const updater = useUpdaterStore()
    capgo.fetchLatest.mockResolvedValueOnce(null)
    await updater.check(true)
    expect(updater.promptOpen).toBe(false)
    expect(updater.status).toBe('idle')

    capgo.fetchLatest.mockRejectedValueOnce(new Error('network'))
    await updater.check(true)
    expect(updater.promptOpen).toBe(false)
    expect(updater.status).toBe('idle')
  })

  it('no navegador não consulta nada', async () => {
    native.value = false
    const updater = useUpdaterStore()
    await updater.check(true)
    expect(capgo.fetchLatest).not.toHaveBeenCalled()
  })

  it('respeita o intervalo entre verificações, exceto quando forçada', async () => {
    capgo.fetchLatest.mockResolvedValue(null)
    const updater = useUpdaterStore()
    await updater.check(true)
    await updater.check()
    expect(capgo.fetchLatest).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(policy.CHECK_INTERVAL_MS)
    await updater.check()
    expect(capgo.fetchLatest).toHaveBeenCalledTimes(2)
  })
})

describe('"Atualizar mais tarde"', () => {
  it('fecha o modal e não pergunta de novo da mesma versão até o prazo', async () => {
    capgo.fetchLatest.mockResolvedValue(NEW)
    const updater = useUpdaterStore()
    await updater.check(true)
    updater.later()
    expect(updater.promptOpen).toBe(false)

    await updater.check(true) // volta ao app logo depois
    expect(updater.promptOpen).toBe(false)

    vi.advanceTimersByTime(policy.SNOOZE_MS)
    await updater.check(true)
    expect(updater.promptOpen).toBe(true)
  })

  it('uma versão ainda mais nova pergunta imediatamente', async () => {
    capgo.fetchLatest.mockResolvedValueOnce(NEW)
    const updater = useUpdaterStore()
    await updater.check(true)
    updater.later()
    capgo.fetchLatest.mockResolvedValueOnce({ ...NEW, version: '1.0.2' })
    await updater.check(true)
    expect(updater.promptOpen).toBe(true)
  })
})

describe('"Atualizar agora"', () => {
  it('baixa mostrando o progresso e depois aplica o pacote baixado', async () => {
    capgo.fetchLatest.mockResolvedValue(NEW)
    capgo.downloadBundle.mockImplementation(async (_update, onProgress: (p: number) => void) => {
      onProgress(40)
      return 'bundle-id-1'
    })
    capgo.applyBundle.mockResolvedValue(undefined)
    const updater = useUpdaterStore()
    await updater.check(true)
    await updater.install()
    expect(capgo.downloadBundle).toHaveBeenCalledWith(NEW, expect.any(Function))
    expect(capgo.applyBundle).toHaveBeenCalledWith('bundle-id-1')
    expect(updater.progress).toBe(100)
  })

  it('mostra erro claro se o download falhar e permite tentar de novo, sem aplicar nada', async () => {
    capgo.fetchLatest.mockResolvedValue(NEW)
    capgo.downloadBundle.mockRejectedValueOnce(new Error('network error'))
    const updater = useUpdaterStore()
    await updater.check(true)
    await updater.install()
    expect(updater.status).toBe('error')
    expect(updater.error).toMatch(/conexão/)
    expect(updater.promptOpen).toBe(true)
    expect(capgo.applyBundle).not.toHaveBeenCalled()

    capgo.downloadBundle.mockResolvedValueOnce('bundle-id-2')
    await updater.install()
    expect(capgo.applyBundle).toHaveBeenCalledWith('bundle-id-2')
    expect(updater.error).toBeNull()
  })

  it('não deixa adiar nem iniciar outro download enquanto baixa', async () => {
    capgo.fetchLatest.mockResolvedValue(NEW)
    let release!: (id: string) => void
    capgo.downloadBundle.mockReturnValue(new Promise<string>((resolve) => { release = resolve }))
    capgo.applyBundle.mockResolvedValue(undefined)
    const updater = useUpdaterStore()
    await updater.check(true)
    const running = updater.install()
    updater.later()
    void updater.install()
    expect(updater.status).toBe('downloading')
    expect(updater.promptOpen).toBe(true)
    expect(capgo.downloadBundle).toHaveBeenCalledTimes(1)
    release('x')
    await running
  })
})
