<script setup lang="ts">
// Tema claro por padrão; o botão sol/lua do topo alterna para o escuro.
useThemeHead()
const { region } = useRegion()
useHead({ htmlAttrs: { lang: computed(() => region.value.language) } })
</script>

<template>
  <!-- Trocar a região remonta a tela, para atualizar também textos calculados uma única vez. -->
  <div :key="region.code" class="contents">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
