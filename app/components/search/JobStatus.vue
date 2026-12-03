<script setup lang="ts">
import { t } from '~/i18n'
import { CircleCheck, CircleMinus, CircleX, LoaderCircle } from '~/icons'
import type { SearchJob } from '~/types'

const props = defineProps<{ job: SearchJob, compact?: boolean }>()

const tone = computed(() => ({
  pending: 'info', running: 'info', completed: 'success', partial: 'warning', failed: 'danger',
} as const)[props.job.status])

const failures = computed(() => props.job.provider_results.filter(r => r.status === 'error'))
const done = computed(() => props.job.provider_results.length)
// Estimativa visual de progresso (o número de fontes varia com as integrações ativas).
const progress = computed(() => (props.job.is_finished ? 100 : Math.max(12, Math.min(92, done.value * 20))))

const statusIcon = { ok: CircleCheck, error: CircleX, skipped: CircleMinus }
const statusTone = { ok: 'text-success', error: 'text-danger', skipped: 'text-muted' }
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2 text-sm">
      <UiBadge :tone="tone" :icon="job.is_finished ? undefined : LoaderCircle" :class="!job.is_finished && '[&>svg]:animate-spin'">
        {{ SEARCH_STATUS_LABELS[job.status] }}
      </UiBadge>
      <span class="font-semibold">{{ pluralize(job.offers_count, t('opção encontrada'), t('opções encontradas')) }}</span>
      <span v-if="job.finished_at" class="text-muted">· {{ formatDateTime(job.finished_at) }}</span>
    </div>

    <div
      v-if="!job.is_finished"
      class="h-2 overflow-hidden rounded-full bg-surface-2"
      role="progressbar"
      :aria-label="t('Progresso da pesquisa')"
      :aria-valuenow="progress"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div class="h-full rounded-full bg-gradient-to-r from-brand to-accent transition-[width] duration-700" :style="{ width: `${progress}%` }" />
    </div>

    <ul v-if="!compact && job.provider_results.length" class="flex flex-wrap gap-1.5" :aria-label="t('Fontes consultadas')">
      <li
        v-for="r in job.provider_results"
        :key="r.provider"
        class="animate-rise inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold"
        :title="r.message || undefined"
      >
        <component :is="statusIcon[r.status]" :class="['size-3.5', statusTone[r.status]]" aria-hidden="true" />
        {{ r.label.replace('Demonstração ', '').replace(/[()]/g, '') }}
        <span v-if="r.status === 'ok'" class="font-normal text-muted">{{ r.count }}{{ r.cached ? t(' · em cache') : '' }}</span>
        <span class="sr-only">: {{ r.status === 'ok' ? t('{a} opções{b}', { a: r.count, b: r.cached ? t(', resultado em cache') : '' }) : r.status === 'error' ? t('indisponível') : t('não se aplica') }}</span>
      </li>
    </ul>

    <p v-if="job.message" class="text-sm font-medium text-warning">{{ job.message }}</p>
    <ul v-if="!compact && failures.length" class="space-y-1 text-sm text-warning">
      <li v-for="f in failures" :key="f.provider">
        {{ t('{a}: {b} — os demais resultados continuam disponíveis.', { a: f.label, b: f.message || t('falha na consulta') }) }}
      </li>
    </ul>
  </div>
</template>
