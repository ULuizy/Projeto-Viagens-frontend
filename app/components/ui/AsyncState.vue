<script setup lang="ts">
import { t } from '~/i18n'
/** Estados padronizados de carregamento (skeleton), erro e vazio para conteúdo assíncrono. */
import { CloudOff, Inbox, RotateCw } from '~/icons'
import { toApiError } from '~/services/api/client'

const props = withDefaults(defineProps<{
  pending: boolean
  error?: unknown
  empty?: boolean
  emptyTitle?: string
  emptyMessage?: string
  skeleton?: 'cards' | 'list' | 'detail'
}>(), { skeleton: 'cards' })
defineEmits<{ retry: [] }>()

const message = computed(() => (props.error ? toApiError(props.error).message : ''))
</script>

<template>
  <div v-if="pending" role="status" aria-live="polite">
    <span class="sr-only">{{ t('Carregando…') }}</span>
    <div v-if="skeleton === 'cards'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      <div v-for="n in 3" :key="n" class="skeleton h-44 rounded-[var(--radius-card)]" />
    </div>
    <div v-else-if="skeleton === 'list'" class="space-y-3" aria-hidden="true">
      <div v-for="n in 4" :key="n" class="skeleton h-20 rounded-2xl" />
    </div>
    <div v-else class="space-y-4" aria-hidden="true">
      <div class="skeleton h-40 rounded-3xl" />
      <div class="grid gap-4 md:grid-cols-3">
        <div v-for="n in 3" :key="n" class="skeleton h-48 rounded-[var(--radius-card)]" />
      </div>
    </div>
  </div>

  <div v-else-if="error" class="flex flex-col items-center rounded-[var(--radius-card)] border border-danger/25 bg-danger-soft px-6 py-10 text-center" role="alert">
    <CloudOff class="mb-3 size-10 text-danger" aria-hidden="true" />
    <p class="font-semibold text-danger">{{ message }}</p>
    <UiButton class="mt-4" variant="secondary" size="sm" :icon="RotateCw" @click="$emit('retry')">{{ t('Tentar novamente') }}</UiButton>
  </div>

  <div v-else-if="empty">
    <slot name="empty">
      <UiEmptyState :icon="Inbox" :title="emptyTitle ?? t('Nada por aqui ainda')" :text="emptyMessage" />
    </slot>
  </div>

  <slot v-else />
</template>
