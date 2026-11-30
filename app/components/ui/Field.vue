<script setup lang="ts">
/** Envolve um campo com rótulo, ajuda e mensagem de erro acessíveis. */
defineProps<{
  label: string
  id: string
  error?: string
  hint?: string
}>()
</script>

<template>
  <div>
    <label :for="id" class="field-label">{{ label }}</label>
    <slot :invalid="Boolean(error)" :describedby="error ? `${id}-error` : hint ? `${id}-hint` : undefined" />
    <p v-if="hint && !error" :id="`${id}-hint`" class="mt-1.5 text-xs text-muted">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="mt-1.5 text-xs font-semibold text-danger">{{ error }}</p>
  </div>
</template>
