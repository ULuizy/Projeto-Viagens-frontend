<script setup lang="ts">
import { currentLocale, t } from '~/i18n'
/** Nota compacta (★ 4,9). Só aparece quando existe avaliação real. */
import { Star } from '~/icons'

const props = defineProps<{ rating?: string | number | null, count?: number | null, onPhoto?: boolean }>()
const value = computed(() => (props.rating ? Number(props.rating) : null))
</script>

<template>
  <span
    v-if="value"
    :class="['inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-bold tabular-nums', onPhoto ? 'bg-black/45 text-white' : 'bg-surface-2 text-fg']"
    :aria-label="t('Nota {a} de 5{b}', { a: value.toFixed(1), b: count ? t(', {a} avaliações', { a: count }) : '' })"
  >
    <Star class="size-4 text-star" aria-hidden="true" />
    {{ value.toFixed(1).replace('.', ',') }}
    <span v-if="count" class="font-normal opacity-80">({{ count.toLocaleString(currentLocale()) }})</span>
  </span>
</template>
