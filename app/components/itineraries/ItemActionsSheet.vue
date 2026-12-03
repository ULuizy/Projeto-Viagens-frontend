<script setup lang="ts">
import { t } from '~/i18n'
/** Ações de um item do roteiro: detalhes, editar, mover, remover e reservar. */
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Trash2 } from '~/icons'
import type { ItineraryDay, ItineraryItem, ItineraryItemPatch } from '~/types'

const props = defineProps<{
  item: ItineraryItem | null
  days: Pick<ItineraryDay, 'id' | 'number' | 'date'>[]
  dayItems: ItineraryItem[]
  destination?: string | null
  busy?: boolean
}>()
const emit = defineEmits<{ close: [], move: ['up' | 'down'], remove: [], save: [ItineraryItemPatch] }>()

const open = computed({ get: () => props.item !== null, set: v => !v && emit('close') })
const editing = ref(false)
watch(() => props.item, () => (editing.value = false))
const index = computed(() => props.dayItems.findIndex(i => i.id === props.item?.id))
</script>

<template>
  <UiSheet v-model="open" :title="item?.offer.title ?? ''" :description="item ? `${CATEGORY_META[item.offer.category].label}${item.start_time ? ` · ${formatTime(item.start_time)}` : ''}` : ''">
    <div v-if="item" class="space-y-4">
      <ItinerariesItemEditForm v-if="editing" :item="item" :days="days" :pending="busy" @save="p => emit('save', p)" @cancel="editing = false" />
      <template v-else>
        <div class="flex gap-3">
          <OffersPhoto :offer="item.offer" :destination="destination" favorite class="h-24 w-32 shrink-0 rounded-xl" />
          <div class="min-w-0 text-sm">
            <p v-if="item.cost === null" class="font-semibold text-warning">{{ t('Preço não informado — fora do total') }}</p>
            <p v-else-if="Number(item.cost) === 0" class="font-display text-xl font-extrabold text-go">{{ t('Gratuito') }}</p>
            <template v-else>
              <p class="font-display text-xl font-extrabold">{{ formatMoney(item.cost, item.offer.currency) }}</p>
              <p class="text-muted">{{ formatMoney(item.offer.price, item.offer.currency) }} {{ PRICE_UNIT_LABELS[item.offer.price_unit ?? 'per_person'] }} × {{ item.quantity }}</p>
            </template>
            <p v-if="item.offer.address" class="mt-1 truncate text-muted">{{ item.offer.address }}</p>
            <p v-if="item.notes" class="mt-1 italic">“{{ item.notes }}”</p>
            <SearchDataKindBadge :kind="item.offer.data_kind" :priced="item.offer.price !== null" class="mt-1.5" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <UiButton variant="secondary" :icon="ArrowUp" :disabled="busy || index <= 0" @click="emit('move', 'up')">{{ t('Subir') }}</UiButton>
          <UiButton variant="secondary" :icon="ArrowDown" :disabled="busy || index === dayItems.length - 1" @click="emit('move', 'down')">{{ t('Descer') }}</UiButton>
          <UiButton variant="soft" :icon="Pencil" :disabled="busy" @click="editing = true">{{ t('Editar') }}</UiButton>
          <UiButton variant="danger" :icon="Trash2" :disabled="busy" @click="emit('remove')">{{ t('Remover') }}</UiButton>
        </div>
        <a
          v-if="item.offer.booking_url"
          :href="item.offer.booking_url"
          target="_blank"
          rel="noopener noreferrer nofollow"
          class="tap flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-brand font-bold text-brand hover:bg-brand-soft"
        >{{ item.offer.provider === 'serpapi_flights' ? t('Ver pesquisa no Google Flights') : t('Reservar no fornecedor') }} <ExternalLink class="size-4" aria-hidden="true" /></a>
      </template>
    </div>
  </UiSheet>
</template>
