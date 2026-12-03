<script setup lang="ts">
import { t } from '~/i18n'
/** Barra inferior do celular/app (5 itens, ativo em azul), como no modelo. */
const route = useRoute()
const haptics = useHaptics()
</script>

<template>
  <nav class="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface md:hidden" :aria-label="t('Navegação do app')">
    <ul class="mx-auto grid max-w-lg grid-cols-[repeat(5,minmax(max-content,1fr))]">
      <li v-for="item in BOTTOM_NAV" :key="item.to">
        <NuxtLink
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          :class="['tap flex min-h-15 flex-col items-center justify-center gap-1 px-0.5 text-[clamp(0.6rem,2.8vw,0.66rem)] leading-tight font-semibold tracking-tight whitespace-nowrap',
                   item.match(route.path) ? 'text-brand' : 'text-muted']"
          @click="haptics.tap()"
        >
          <component :is="item.icon" class="size-6" :stroke-width="item.match(route.path) ? 2.5 : 2" aria-hidden="true" />
          {{ t(item.label) }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
