<script setup lang="ts">
import type { Component } from 'vue'

withDefaults(defineProps<{
  tone?: 'neutral' | 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'info'
  icon?: Component
}>(), { tone: 'neutral' })

const tones = {
  neutral: 'bg-surface-2 text-muted',
  brand: 'bg-brand-soft text-brand-soft-fg',
  accent: 'bg-accent-soft text-accent-soft-fg',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}
</script>

<template>
  <span :class="['inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap', tones[tone]]">
    <component :is="icon" v-if="icon" class="size-3.5" aria-hidden="true" />
    <slot />
  </span>
</template>
