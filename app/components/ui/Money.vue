<script setup lang="ts">
/** Valor monetário. Valores desconhecidos aparecem como tal, nunca como zero. */
defineProps<{
  value: string | number | null | undefined
  currency?: string
  unknownLabel?: string
}>()
</script>

<template>
  <span v-if="value === null || value === undefined" class="font-medium text-muted">{{ unknownLabel ?? 'Preço não informado' }}</span>
  <span v-else class="tabular-nums">{{ formatMoney(value, currency) }}</span>
</template>
