<script setup lang="ts">
import { t } from '~/i18n'
import type { Offer } from '~/types'

/** Preço com unidade e custo estimado da viagem: diária nunca é exibida como total. */
const props = defineProps<{ offer: Offer }>()
const isFree = computed(() => props.offer.price !== null && Number(props.offer.price) === 0)
const showTotal = computed(() =>
  props.offer.estimated_total != null && props.offer.estimated_total !== props.offer.price,
)
</script>

<template>
  <div>
    <p v-if="isFree" class="text-2xl font-extrabold text-success">{{ t('Gratuito') }}</p>
    <template v-else-if="showTotal">
      <p class="text-2xl leading-none font-extrabold tracking-tight">
        <UiMoney :value="offer.estimated_total" :currency="offer.currency" />
      </p>
      <p class="mt-1 text-xs text-muted">
        {{ t('total estimado ·') }} <UiMoney :value="offer.price" :currency="offer.currency" /> {{ PRICE_UNIT_LABELS[offer.price_unit ?? 'per_person'] }}
      </p>
    </template>
    <p v-else class="text-2xl leading-none font-extrabold tracking-tight">
      <UiMoney :value="offer.price" :currency="offer.currency" />
      <span v-if="offer.price !== null" class="ml-1 text-xs font-medium text-muted">{{ PRICE_UNIT_LABELS[offer.price_unit ?? 'per_person'] }}</span>
    </p>
  </div>
</template>
