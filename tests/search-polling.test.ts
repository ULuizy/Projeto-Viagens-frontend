import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { useSearchPolling } from '~/composables/useSearchPolling'
import type { SearchJob } from '~/types'

function job(status: SearchJob['status']): SearchJob {
  return { id: 1, status, is_finished: ['completed', 'partial', 'failed'].includes(status) } as SearchJob
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useSearchPolling', () => {
  it('consulta até a pesquisa terminar e então para', async () => {
    const fetchJob = vi.fn()
      .mockResolvedValueOnce(job('pending'))
      .mockResolvedValueOnce(job('running'))
      .mockResolvedValueOnce(job('partial'))
    const scope = effectScope()
    const polling = scope.run(() => useSearchPolling(fetchJob, { interval: 100, maxInterval: 200 }))!

    await polling.start()
    expect(polling.job.value?.status).toBe('pending')
    await vi.runAllTimersAsync()

    expect(fetchJob).toHaveBeenCalledTimes(3)
    expect(polling.job.value?.status).toBe('partial')
    expect(polling.active.value).toBe(false)
    scope.stop()
  })

  it('cancela o polling ao sair da página (escopo destruído)', async () => {
    const fetchJob = vi.fn().mockResolvedValue(job('running'))
    const scope = effectScope()
    const polling = scope.run(() => useSearchPolling(fetchJob, { interval: 100 }))!

    await polling.start()
    scope.stop()
    await vi.advanceTimersByTimeAsync(10_000)

    expect(fetchJob).toHaveBeenCalledOnce()
    expect(polling.active.value).toBe(false)
  })

  it('continua tentando após erro temporário', async () => {
    const fetchJob = vi.fn().mockRejectedValueOnce(new Error('rede')).mockResolvedValueOnce(job('completed'))
    const scope = effectScope()
    const polling = scope.run(() => useSearchPolling(fetchJob, { interval: 100 }))!

    await polling.start()
    expect(polling.error.value).toBeTruthy()
    await vi.runAllTimersAsync()

    expect(polling.job.value?.status).toBe('completed')
    expect(polling.error.value).toBeNull()
    scope.stop()
  })
})
