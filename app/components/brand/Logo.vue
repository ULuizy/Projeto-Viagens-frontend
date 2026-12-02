<script setup lang="ts">
/**
 * Logotipo oficial do TripRoteiro (pin com montanhas, avião e rastro + "TripRoteiro").
 * - `onDark`: sobre fundo escuro fixo (barra azul-marinho, fotos): versão com texto branco;
 * - sem `onDark`: versão colorida no tema claro e a versão para fundo escuro no tema escuro do app;
 * - `markOnly`: só o símbolo.
 * Arquivos gerados por `npm run assets:brand` a partir de resources/brand/logo-master.png.
 */
withDefaults(defineProps<{ onDark?: boolean, size?: 'sm' | 'md' | 'lg', markOnly?: boolean }>(), { size: 'md' })

// Altura por tamanho; a largura segue a proporção do arquivo (3,75:1 o logotipo, 1,27:1 o símbolo).
const heights = { sm: 'h-9', md: 'h-10 md:h-12', lg: 'h-16' }
</script>

<template>
  <span class="inline-flex items-center">
    <template v-if="markOnly">
      <img v-if="onDark" src="/brand/mark-on-dark.webp" :alt="BRAND.name" width="256" height="201" :class="['w-auto', heights[size]]">
      <template v-else>
        <img src="/brand/mark.webp" :alt="BRAND.name" width="256" height="201" :class="['w-auto dark:hidden', heights[size]]">
        <img src="/brand/mark-on-dark.webp" alt="" aria-hidden="true" width="256" height="201" :class="['hidden w-auto dark:block', heights[size]]">
      </template>
    </template>
    <template v-else>
      <img v-if="onDark" src="/brand/logo-on-dark.webp" :alt="BRAND.name" width="720" height="192" :class="['w-auto', heights[size]]">
      <template v-else>
        <img src="/brand/logo.webp" :alt="BRAND.name" width="720" height="192" :class="['w-auto dark:hidden', heights[size]]">
        <img src="/brand/logo-on-dark.webp" alt="" aria-hidden="true" width="720" height="192" :class="['hidden w-auto dark:block', heights[size]]">
      </template>
    </template>
  </span>
</template>
