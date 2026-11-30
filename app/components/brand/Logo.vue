<script setup lang="ts">
/** Logotipo TripRoteiro: avião de papel com rastro + "Trip" (cor do texto) e "Roteiro" (verde). */
withDefaults(defineProps<{ onDark?: boolean, size?: 'sm' | 'md' | 'lg', markOnly?: boolean }>(), { size: 'md' })
const uid = useId()
const sizes = { sm: 'text-lg', md: 'text-xl md:text-2xl', lg: 'text-3xl' }
</script>

<template>
  <span :class="['inline-flex items-center gap-2 font-display font-extrabold tracking-tight', sizes[size], onDark ? 'text-white' : 'text-navy dark:text-fg']">
    <svg viewBox="0 0 48 48" class="size-[1.45em] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient :id="`${uid}-p`" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3ee0a1" />
          <stop offset="1" stop-color="#1aa7d9" />
        </linearGradient>
      </defs>
      <path d="M7 34c6-9 16-12 25-9" fill="none" :stroke="`url(#${uid}-p)`" stroke-width="4.5" stroke-linecap="round" />
      <path d="M8 21 44 6 31 41l-7-13z" :fill="`url(#${uid}-p)`" />
      <path d="M24 28 44 6 20 24z" fill="#0f7c8f" opacity=".55" />
    </svg>
    <span v-if="!markOnly">{{ BRAND.wordmark[0] }}<span :class="onDark ? 'text-go-bright' : 'text-go'">{{ BRAND.wordmark[1] }}</span></span>
  </span>
</template>
