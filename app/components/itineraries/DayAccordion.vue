<script setup lang="ts">
import { currentLocale, t } from '~/i18n'
/**
 * Dia do roteiro (modelo "Seu roteiro"): pílula colorida "Dia 1", data, seta para recolher
 * e atividades com ícone. Restaurantes aparecem como "Restaurante sugerido" (pêssego) e
 * passeios com valor como "Passeio opcional" (verde). Tocar num item abre as ações.
 */
import { ChevronDown, Plus } from '~/icons'
import type { ItineraryDay, ItineraryItem } from '~/types'

const props = withDefaults(defineProps<{ day: ItineraryDay, addHref: string, defaultOpen?: boolean }>(), { defaultOpen: true })
defineEmits<{ select: [ItineraryItem] }>()

const open = ref(props.defaultOpen)
const tone = computed(() => dayTone(props.day.number))
const dateLabel = computed(() => {
  const [y, m, d] = props.day.date.split('-').map(Number)
  const date = new Date(y!, m! - 1, d!)
  const weekday = new Intl.DateTimeFormat(currentLocale(), { weekday: 'short' }).format(date).replace('.', '')
  const month = new Intl.DateTimeFormat(currentLocale(), { month: 'short' }).format(date).replace('.', '')
  return t('{a}{b}, {c} de {d}.', { a: weekday.charAt(0).toUpperCase(), b: weekday.slice(1), c: d, d: month })
})

function kindOf(item: ItineraryItem) {
  const { category, price } = item.offer
  if (category === 'restaurant') return 'restaurant'
  if (category === 'accommodation') return 'stay'
  if (category === 'attraction' && price !== null && Number(price) > 0) return 'optional'
  return 'plain'
}
</script>

<template>
  <section class="relative pl-5">
    <span :class="['absolute top-6 left-0 size-3 rounded-full ring-4', tone.dot, tone.ring]" aria-hidden="true" />
    <span class="absolute top-10 bottom-0 left-[0.3rem] w-0.5 bg-line" aria-hidden="true" />
    <div class="card overflow-hidden">
      <button
        type="button"
        class="flex min-h-14 w-full items-center gap-3 px-3.5 py-2.5 text-left"
        :aria-expanded="open"
        :aria-controls="`day-${day.id}`"
        @click="open = !open"
      >
        <span :class="['rounded-xl px-3 py-1 font-display text-base font-extrabold', tone.pill]">{{ t('Dia {a}', { a: day.number }) }}</span>
        <span class="flex-1 text-[0.95rem] text-muted">{{ dateLabel }}</span>
        <ChevronDown :class="['size-5 text-muted transition-transform', open && 'rotate-180']" aria-hidden="true" />
      </button>

      <ul v-show="open" :id="`day-${day.id}`" class="space-y-1 px-2.5 pb-3">
        <li v-for="item in day.items" :key="item.id">
          <button
            type="button"
            :class="['tap flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-[0.95rem] transition-colors',
                     kindOf(item) === 'restaurant' ? 'bg-accent-soft' : kindOf(item) === 'optional' ? 'bg-go-soft' : 'hover:bg-surface-2']"
            @click="$emit('select', item)"
          >
            <component
              :is="offerIcon(item.offer.category, item.offer.kind)"
              :class="['mt-0.5 size-5 shrink-0', CATEGORY_META[item.offer.category].text]"
              aria-hidden="true"
            />
            <span class="min-w-0 flex-1">
              <template v-if="kindOf(item) === 'restaurant'">
                <span class="font-semibold">{{ t('Restaurante sugerido:') }} </span>
                <strong class="text-accent">{{ item.offer.title }}</strong>
                <span v-if="item.offer.cuisine" class="block text-xs text-accent-soft-fg">{{ item.offer.cuisine }}<template v-if="item.start_time"> · {{ formatTime(item.start_time) }}</template></span>
              </template>
              <template v-else-if="kindOf(item) === 'stay'">
                <strong>{{ t('Hospedagem:') }}</strong> {{ item.offer.title }}
              </template>
              <template v-else-if="kindOf(item) === 'optional'">
                <span class="text-go-soft-fg"><strong>{{ t('Passeio opcional:') }}</strong> {{ item.offer.title }}</span>
              </template>
              <template v-else-if="item.offer.category === 'transport'">
                {{ item.offer.direction === 'return' ? t('Volta') : t('Chegada') }}: {{ item.offer.title }}
                <span class="text-muted">({{ KIND_LABELS[item.offer.kind].toLowerCase() }})</span>
              </template>
              <template v-else>{{ item.offer.title }}</template>
              <span v-if="item.start_time && kindOf(item) !== 'restaurant'" class="ml-1 text-xs text-muted">· {{ formatTime(item.start_time) }}</span>
            </span>
          </button>
        </li>
        <li v-if="!day.items.length" class="px-2.5 py-2 text-sm text-muted">{{ t('Dia livre.') }}</li>
        <li>
          <NuxtLink :to="addHref" class="flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-sm font-semibold text-brand hover:bg-brand-soft">
            <Plus class="size-4" aria-hidden="true" /> {{ t('Adicionar atividade') }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>
