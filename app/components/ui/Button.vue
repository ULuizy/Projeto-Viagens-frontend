<script setup lang="ts">
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/**
 * Botão do design system.
 * - primary: azul sólido · cta: degradê azul (ação principal do app) · go: verde (planejar)
 * - outline: contorno azul · soft / soft-go: fundos suaves · secondary, ghost, danger, light
 */
const props = withDefaults(defineProps<{
  variant?: 'primary' | 'cta' | 'go' | 'outline' | 'soft' | 'soft-go' | 'secondary' | 'ghost' | 'danger' | 'light'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit'
  icon?: Component
  iconRight?: Component
  loading?: boolean
  disabled?: boolean
  block?: boolean
  to?: RouteLocationRaw
}>(), { variant: 'primary', size: 'md', type: 'button' })

const variants = {
  primary: 'bg-brand text-on-brand shadow-md shadow-brand/25 hover:bg-brand-strong',
  cta: 'bg-gradient-to-r from-brand to-navy-2 text-white shadow-lg shadow-brand/30 hover:brightness-110',
  go: 'bg-go text-on-go shadow-md shadow-go/25 hover:bg-go-strong',
  outline: 'border-2 border-brand bg-surface text-brand hover:bg-brand-soft',
  soft: 'bg-brand-soft text-brand-soft-fg hover:brightness-95',
  'soft-go': 'bg-go-soft text-go-soft-fg hover:brightness-95',
  secondary: 'border border-line bg-surface text-fg hover:bg-surface-2',
  ghost: 'text-muted hover:bg-surface-2 hover:text-fg',
  danger: 'border border-danger/30 bg-danger-soft text-danger hover:brightness-95',
  light: 'bg-white text-navy shadow-lg shadow-black/10 hover:bg-white/90',
}
// Alvos de toque de 40–56 px (acessibilidade em telas de toque).
const sizes = {
  sm: 'min-h-10 px-3.5 text-sm gap-1.5 rounded-xl',
  md: 'min-h-11 px-5 text-[0.95rem] gap-2 rounded-xl',
  lg: 'min-h-14 px-6 text-lg gap-2.5 rounded-2xl',
}

const classes = computed(() => [
  'tap inline-flex select-none items-center justify-center font-bold transition',
  'disabled:pointer-events-none disabled:opacity-50',
  variants[props.variant],
  sizes[props.size],
  props.block && 'w-full',
])

const haptics = useHaptics()
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes" @click="haptics.tap()">
    <component :is="icon" v-if="icon" class="size-[1.15em] shrink-0" aria-hidden="true" />
    <slot />
    <component :is="iconRight" v-if="iconRight" class="size-[1.15em] shrink-0" aria-hidden="true" />
  </NuxtLink>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="haptics.tap()">
    <span v-if="loading" class="size-[1.1em] animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
    <component :is="icon" v-else-if="icon" class="size-[1.15em] shrink-0" aria-hidden="true" />
    <slot />
    <component :is="iconRight" v-if="iconRight" class="size-[1.15em] shrink-0" aria-hidden="true" />
  </button>
</template>
