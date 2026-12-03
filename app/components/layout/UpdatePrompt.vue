<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Modal de atualização do app (Capgo): "Atualizar agora" baixa e aplica; "Atualizar mais tarde" adia.
 * Só aparece no app nativo, quando há versão nova. Usa o mesmo painel (UiSheet) e botões dos demais diálogos.
 */
import { RotateCw, Sparkles } from '~/icons'

const updater = useUpdaterStore()
const downloading = computed(() => updater.status === 'downloading')
// Fechar o painel (X, Esc, toque fora) equivale a "mais tarde"; durante o download ele não pode ser fechado.
const remount = ref(0)
const open = computed({
  get: () => updater.promptOpen,
  set: (value) => {
    if (value) return
    if (downloading.value) remount.value++
    else updater.later()
  },
})
</script>

<template>
  <UiSheet
    :key="remount"
    v-model="open"
    :title="t('Nova versão disponível')"
    :description="t('Melhorias e correções para você planejar melhor.')"
  >
    <div class="space-y-4">
      <div class="flex items-center gap-3.5 rounded-2xl bg-brand-soft p-4">
        <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-surface text-brand shadow-sm">
          <Sparkles class="size-6" aria-hidden="true" />
        </span>
        <div class="min-w-0">
          <p class="font-display font-extrabold text-brand-soft-fg">{{ t('TripRoteiro {a}', { a: updater.update?.version }) }}</p>
          <p class="text-sm text-muted">{{ t('O app reinicia em instantes. Você continua conectado e nada é perdido.') }}</p>
        </div>
      </div>

      <div v-if="downloading" class="space-y-1.5" aria-live="polite">
        <div
          class="h-2 overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          :aria-label="t('Download da atualização')"
          :aria-valuenow="updater.progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div class="h-full rounded-full bg-gradient-to-r from-brand to-go transition-[width] duration-300" :style="{ width: `${updater.progress}%` }" />
        </div>
        <p class="text-sm font-semibold text-muted">{{ updater.progress < 100 ? t('Baixando… {a}%', { a: updater.progress }) : t('Instalando…') }}</p>
      </div>

      <UiAlert v-if="updater.error" level="error">{{ updater.error }}</UiAlert>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <UiButton variant="secondary" :disabled="downloading" @click="updater.later()">{{ t('Atualizar mais tarde') }}</UiButton>
        <UiButton variant="go" autofocus :icon="updater.error ? RotateCw : undefined" :loading="downloading" @click="updater.install()">
          {{ updater.error ? t('Tentar novamente') : t('Atualizar agora') }}
        </UiButton>
      </div>
    </div>
  </UiSheet>
</template>
