<script setup lang="ts">
import { t } from '~/i18n'
/** Sino com bolinha verde quando há novidades; abre a lista e marca como lidas. */
import { Bell, BellOff, CircleAlert, CircleCheck } from '~/icons'

defineProps<{ onDark?: boolean }>()
const inbox = useInboxStore()
const open = ref(false)

async function show() {
  open.value = true
  await inbox.refresh(true).catch(() => {})
}
watch(open, (value) => {
  if (!value) void inbox.markAllRead().catch(() => {})
})
</script>

<template>
  <div class="inline-flex">
  <button
    :class="['tap relative flex size-11 items-center justify-center rounded-xl', onDark ? 'text-white hover:bg-white/10' : 'text-fg hover:bg-surface-2']"
    :aria-label="inbox.unread ? t('Notificações ({a} novas)', { a: inbox.unread }) : t('Notificações')"
    @click="show"
  >
    <Bell class="size-6" aria-hidden="true" />
    <span v-if="inbox.unread" class="absolute top-2 right-2 size-3 rounded-full bg-go-bright ring-2 ring-navy" aria-hidden="true" />
  </button>

  <UiSheet v-model="open" :title="t('Notificações')">
    <ul v-if="inbox.items.length" class="-mx-1 space-y-1">
      <li v-for="item in inbox.items" :key="item.id">
        <NuxtLink
          :to="item.link || '/viagens'"
          :class="['flex gap-3 rounded-xl p-3 hover:bg-surface-2', !item.is_read && 'bg-brand-soft/60']"
          @click="open = false"
        >
          <component
            :is="item.kind === 'search_failed' ? CircleAlert : CircleCheck"
            :class="['mt-0.5 size-5 shrink-0', item.kind === 'search_failed' ? 'text-danger' : item.kind === 'search_partial' ? 'text-warning' : 'text-go']"
            aria-hidden="true"
          />
          <span class="min-w-0 flex-1">
            <span class="block font-bold">{{ item.title }}</span>
            <span class="block text-sm text-muted">{{ item.body }}</span>
            <span class="text-xs text-muted">{{ formatDateTime(item.created_at) }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <div v-else class="flex flex-col items-center gap-2 py-8 text-center text-muted">
      <BellOff class="size-8" aria-hidden="true" />
      <p>{{ t('Nenhuma notificação por enquanto. Avisamos aqui quando suas pesquisas terminarem.') }}</p>
    </div>
  </UiSheet>
  </div>
</template>
