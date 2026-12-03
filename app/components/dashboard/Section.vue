<script setup lang="ts">
import { t } from '~/i18n'
/** Bloco do painel: ícone grande colorido, título, subtítulo e link "Ver todas →". */
import { ArrowRight } from '~/icons'
import type { Component } from 'vue'

defineProps<{ icon: Component, iconClass?: string, title: string, subtitle?: string, linkTo?: string, linkLabel?: string }>()
</script>

<template>
  <section class="card flex flex-col p-4 md:p-5">
    <header class="mb-4 flex items-start gap-3">
      <component :is="icon" :class="['size-9 shrink-0', iconClass ?? 'text-brand']" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        <h2 class="font-display text-xl leading-tight font-extrabold">
          <slot name="title">{{ title }}</slot>
        </h2>
        <p v-if="subtitle" class="mt-0.5 text-sm text-muted">{{ subtitle }}</p>
      </div>
      <NuxtLink v-if="linkTo" :to="linkTo" class="mt-1 flex shrink-0 items-center gap-1 text-sm font-bold whitespace-nowrap text-go hover:underline">
        {{ linkLabel ?? t('Ver todas') }} <ArrowRight class="size-4" aria-hidden="true" />
      </NuxtLink>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>
