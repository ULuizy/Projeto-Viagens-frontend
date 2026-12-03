<script setup lang="ts">
import { t } from '~/i18n'
import { BellRing, ChevronDown } from '~/icons'
import type { ItineraryAlert } from '~/types'

const props = defineProps<{ alerts: ItineraryAlert[] }>()
const order = { danger: 0, warning: 1, info: 2 }
const sorted = computed(() => [...props.alerts].sort((a, b) => order[a.level] - order[b.level]))
const important = computed(() => props.alerts.filter(a => a.level !== 'info').length)
</script>

<template>
  <UiCard v-if="alerts.length" :padded="false">
    <details class="group" :open="important > 0">
      <summary class="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-3">
        <span class="flex size-8 items-center justify-center rounded-lg bg-warning-soft text-warning">
          <BellRing class="size-4" aria-hidden="true" />
        </span>
        <span class="flex-1 font-bold">{{ t('Alertas') }} <span class="font-semibold text-muted">({{ alerts.length }})</span></span>
        <ChevronDown class="size-5 text-muted transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul class="space-y-2 px-5 pb-5">
        <li v-for="(alert, index) in sorted" :key="index">
          <UiAlert :level="alert.level">{{ alert.message }}</UiAlert>
        </li>
      </ul>
    </details>
  </UiCard>
</template>
