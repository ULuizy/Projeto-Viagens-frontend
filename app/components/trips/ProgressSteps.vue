<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Etapas do planejamento (Pesquisar → Comparar → Roteiro): concluída, atual (a fazer agora) ou futura.
 * Não depende só de cor: cada estado tem ícone ou número e texto para leitores de tela.
 */
import { Check } from '~/icons'
import type { TripStep } from '~/utils/tripProgress'

defineProps<{ steps: TripStep[], dark?: boolean }>()
</script>

<template>
  <ol class="flex items-center" :aria-label="t('Etapas do planejamento')">
    <li v-for="(step, index) in steps" :key="step.id" :class="['flex items-start min-[400px]:items-center', index < steps.length - 1 && 'flex-1']" :aria-current="step.current ? 'step' : undefined">
      <span class="flex flex-col items-center gap-1 min-[400px]:flex-row min-[400px]:gap-1.5 sm:gap-2">
        <span
          :class="['flex size-6 shrink-0 items-center sm:size-7 justify-center rounded-full text-xs font-extrabold',
                   step.done ? 'bg-go text-on-go' : step.current ? 'bg-brand text-on-brand ring-4 ring-brand/20' : dark ? 'bg-white/20 text-white' : 'bg-surface-2 text-muted']"
        >
          <Check v-if="step.done" class="size-4" aria-hidden="true" />
          <template v-else>{{ index + 1 }}</template>
        </span>
        <span :class="['text-xs font-bold sm:text-sm', step.current ? (dark ? 'text-white' : 'text-fg') : step.done ? (dark ? 'text-white/90' : 'text-fg') : dark ? 'text-white/70' : 'text-muted']">
          {{ step.label }}<span class="sr-only">{{ step.done ? t(' (concluída)') : step.current ? t(' (etapa atual)') : ' (pendente)' }}</span>
        </span>
      </span>
      <span v-if="index < steps.length - 1" :class="['mx-1.5 mt-3 h-0.5 min-w-2 flex-1 rounded-full min-[400px]:mt-0 sm:mx-3', step.done ? 'bg-go' : dark ? 'bg-white/25' : 'bg-line']" aria-hidden="true" />
    </li>
  </ol>
</template>
