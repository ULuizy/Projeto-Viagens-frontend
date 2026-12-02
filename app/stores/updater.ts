import { defineStore } from 'pinia'
import { applyBundle, downloadBundle, fetchLatest, type AvailableUpdate } from '~/services/updater/capgo'
import { isNativeApp } from '~/utils/platform'
import { SNOOZE_KEY, SNOOZE_MS, describeUpdateError, isSnoozed, parseSnooze, shouldCheck } from '~/utils/updatePolicy'

export type UpdateStatus = 'idle' | 'checking' | 'available' | 'downloading' | 'error'

/**
 * Atualização remota do app (Capgo): verifica, avisa com um modal, baixa e aplica.
 * No navegador não faz nada. A verificação é silenciosa: sem internet ou sem versão nova, o usuário não vê nada.
 */
export const useUpdaterStore = defineStore('updater', () => {
  const status = ref<UpdateStatus>('idle')
  const update = ref<AvailableUpdate | null>(null)
  const progress = ref(0)
  const error = ref<string | null>(null)
  /** O modal está aberto. */
  const promptOpen = ref(false)
  let lastCheckAt = 0

  const busy = computed(() => status.value === 'checking' || status.value === 'downloading')

  function readSnooze() {
    try {
      return parseSnooze(localStorage.getItem(SNOOZE_KEY))
    }
    catch {
      return null
    }
  }

  function writeSnooze(version: string) {
    try {
      localStorage.setItem(SNOOZE_KEY, JSON.stringify({ version, until: Date.now() + SNOOZE_MS }))
    }
    catch {
      // Sem armazenamento: só perguntará de novo na próxima verificação.
    }
  }

  /** `force` ignora o intervalo mínimo (abertura do app). Versão adiada não reabre o modal até passar o prazo. */
  async function check(force = false) {
    if (!isNativeApp() || busy.value || promptOpen.value) return
    const now = Date.now()
    if (!force && !shouldCheck(now, lastCheckAt)) return
    lastCheckAt = now
    status.value = 'checking'
    try {
      const found = await fetchLatest(String(useRuntimeConfig().public.appVersion))
      update.value = found
      status.value = found ? 'available' : 'idle'
      if (found && !isSnoozed(now, readSnooze(), found.version)) promptOpen.value = true
    }
    catch {
      status.value = 'idle'
    }
  }

  /** "Atualizar mais tarde": fecha o modal e só volta a perguntar dessa versão depois do prazo. */
  function later() {
    if (status.value === 'downloading') return
    if (update.value) writeSnooze(update.value.version)
    promptOpen.value = false
    error.value = null
    status.value = update.value ? 'available' : 'idle'
  }

  /** "Atualizar agora": baixa e aplica. Em caso de sucesso o app recarrega com a versão nova. */
  async function install() {
    const target = update.value
    if (!target || status.value === 'downloading') return
    status.value = 'downloading'
    progress.value = 0
    error.value = null
    try {
      const id = await downloadBundle(target, (percent) => {
        progress.value = percent
      })
      progress.value = 100
      await applyBundle(id)
    }
    catch (e) {
      status.value = 'error'
      error.value = describeUpdateError(e)
    }
  }

  return { status, update, progress, error, promptOpen, busy, check, later, install }
})
