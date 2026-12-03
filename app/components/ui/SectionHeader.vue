<script setup lang="ts">
import { t } from '~/i18n'
/** Cabeçalho de seção: título, ícone opcional e link "Ver mais". */
import { ChevronRight } from '~/icons'
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ title: string, icon?: Component, to?: RouteLocationRaw, linkLabel?: string, id?: string }>()
</script>

<template>
  <div class="flex items-center justify-between gap-3">
    <h2 :id="id" class="flex items-center gap-2 font-display text-xl font-extrabold md:text-2xl">
      <component :is="icon" v-if="icon" class="size-6 text-accent" aria-hidden="true" />
      {{ title }}
    </h2>
    <NuxtLink v-if="to" :to="to" class="flex min-h-11 items-center gap-0.5 text-sm font-bold text-brand hover:underline">
      {{ linkLabel ?? t('Ver mais') }} <ChevronRight class="size-4" aria-hidden="true" />
    </NuxtLink>
  </div>
</template>
