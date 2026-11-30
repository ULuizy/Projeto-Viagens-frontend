<script setup lang="ts">
/** Barra inferior do celular/app (5 itens, ativo em azul), como no modelo. */
const route = useRoute()
const haptics = useHaptics()
</script>

<template>
  <nav class="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-lg md:hidden" aria-label="Navegação do app">
    <ul class="mx-auto grid max-w-lg grid-cols-5">
      <li v-for="item in BOTTOM_NAV" :key="item.to">
        <NuxtLink
          :to="item.to"
          :aria-current="item.match(route.path) ? 'page' : undefined"
          :class="['tap flex min-h-16 flex-col items-center justify-center gap-1 text-[0.66rem] leading-tight font-semibold tracking-tight whitespace-nowrap',
                   item.match(route.path) ? 'text-brand' : 'text-muted']"
          @click="haptics.tap()"
        >
          <component :is="item.icon" class="size-6" :weight="item.match(route.path) ? 'fill' : 'regular'" aria-hidden="true" />
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
