<script setup lang="ts">
import { t } from '~/i18n'
defineProps<{ title: string, updatedAt: string }>()
</script>

<template>
  <article class="space-y-5">
    <UiPageTitle :title="title" :subtitle="t('Última atualização: {a}', { a: updatedAt })" />
    <UiCard>
      <div class="legal space-y-4 text-[0.95rem] leading-relaxed">
        <slot />
      </div>
    </UiCard>
  </article>
</template>

<style scoped>
.legal :deep(h2) {
  margin-top: 1.5rem;
  font-size: 1.1rem;
  font-weight: 800;
}

.legal :deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
}

.legal :deep(li) + :deep(li) {
  margin-top: 0.25rem;
}

.legal :deep(mark) {
  border-radius: 0.375rem;
  background: var(--warning-soft);
  color: var(--warning);
  padding: 0 0.25rem;
  font-weight: 700;
}
</style>
