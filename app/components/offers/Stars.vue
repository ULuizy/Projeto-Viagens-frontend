<script setup lang="ts">
import { currentLocale, t } from '~/i18n'
/** Nota em estrelas (0–5) + número e total de avaliações, como nos cards do modelo. */
import { Star } from '~/icons'

const props = defineProps<{ rating?: string | number | null, count?: number | null, size?: 'sm' | 'md' }>()
const value = computed(() => Number(props.rating ?? 0))
</script>

<template>
  <span v-if="rating" class="inline-flex flex-wrap items-center gap-x-1.5" :aria-label="t('Nota {a} de 5{b}', { a: value.toFixed(1), b: count ? t(', {a} avaliações', { a: count }) : '' })">
    <span class="flex" aria-hidden="true">
      <span v-for="n in 5" :key="n" class="relative">
        <Star :class="[size === 'md' ? 'size-4' : 'size-3.5', 'text-line']" />
        <span class="absolute inset-0 overflow-hidden" :style="{ width: `${Math.max(0, Math.min(1, value - n + 1)) * 100}%` }">
          <Star :class="[size === 'md' ? 'size-4' : 'size-3.5', 'text-star']" />
        </span>
      </span>
    </span>
    <span :class="['font-semibold whitespace-nowrap tabular-nums', size === 'md' ? 'text-sm' : 'text-[0.7rem]']" aria-hidden="true">
      {{ value.toFixed(1).replace('.', ',') }}<span v-if="count" class="font-normal text-muted"> ({{ count.toLocaleString(currentLocale()) }})</span>
    </span>
  </span>
</template>
