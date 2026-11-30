import { onScopeDispose, ref } from 'vue'
import type { SearchJob } from '~/types'

export interface PollingOptions {
  /** Intervalo inicial em ms. */
  interval?: number
  /** Intervalo máximo em ms (o intervalo cresce aos poucos para não sobrecarregar a API). */
  maxInterval?: number
}

/**
 * Acompanha uma pesquisa assíncrona com polling moderado.
 * Para sozinho quando a pesquisa termina e ao desmontar o componente.
 */
export function useSearchPolling(
  fetchJob: () => Promise<SearchJob>,
  { interval = 1500, maxInterval = 6000 }: PollingOptions = {},
) {
  const job = ref<SearchJob | null>(null)
  const error = ref<unknown>(null)
  const active = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let delay = interval

  function stop() {
    active.value = false
    clearTimeout(timer)
  }

  async function tick() {
    try {
      job.value = await fetchJob()
      error.value = null
    }
    catch (e) {
      error.value = e
    }
    if (!active.value) return
    if (job.value?.is_finished) return stop()
    delay = Math.min(Math.round(delay * 1.5), maxInterval)
    timer = setTimeout(tick, delay)
  }

  function start() {
    stop()
    active.value = true
    delay = interval
    return tick()
  }

  onScopeDispose(stop)

  return { job, error, active, start, stop }
}
