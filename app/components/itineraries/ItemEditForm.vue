<script setup lang="ts">
import { t } from '~/i18n'
import type { ItineraryDay, ItineraryItem, ItineraryItemPatch } from '~/types'

const props = defineProps<{ item: ItineraryItem, days: Pick<ItineraryDay, 'id' | 'number' | 'date'>[], pending?: boolean }>()
const emit = defineEmits<{ save: [ItineraryItemPatch], cancel: [] }>()

const form = reactive({
  day: props.item.day,
  start_time: formatTime(props.item.start_time),
  end_time: formatTime(props.item.end_time),
  quantity: props.item.quantity ?? 1,
  notes: props.item.notes ?? '',
})

function save() {
  emit('save', {
    day: form.day,
    start_time: form.start_time || null,
    end_time: form.end_time || null,
    quantity: form.quantity,
    notes: form.notes,
  })
}

const uid = useId()
</script>

<template>
  <form class="space-y-4" @submit.prevent="save">
    <div>
      <label :for="`${uid}-day`" class="field-label">{{ t('Dia') }}</label>
      <select :id="`${uid}-day`" v-model="form.day" class="field-control">
        <option v-for="d in days" :key="d.id" :value="d.id">{{ t('Dia {a} · {b}', { a: d.number, b: formatWeekday(d.date) }) }}</option>
      </select>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label :for="`${uid}-start`" class="field-label">{{ t('Início') }}</label>
        <input :id="`${uid}-start`" v-model="form.start_time" type="time" class="field-control">
      </div>
      <div>
        <label :for="`${uid}-end`" class="field-label">{{ t('Fim') }}</label>
        <input :id="`${uid}-end`" v-model="form.end_time" type="time" class="field-control">
      </div>
    </div>
    <UiStepper :id="`${uid}-qty`" v-model="form.quantity" :label="t('Quantidade')" :min="1" :max="999" />
    <p class="-mt-2 text-xs text-muted">
      {{ t('Multiplica o preço {a} (ex.: pessoas ou diárias).', { a: PRICE_UNIT_LABELS[item.offer.price_unit ?? 'per_person'] }) }}
    </p>
    <div>
      <label :for="`${uid}-notes`" class="field-label">{{ t('Observações') }}</label>
      <input :id="`${uid}-notes`" v-model="form.notes" maxlength="255" class="field-control" :placeholder="t('Ex.: reservar com antecedência')">
    </div>
    <div class="flex gap-2">
      <UiButton variant="secondary" class="flex-1" @click="emit('cancel')">{{ t('Cancelar') }}</UiButton>
      <UiButton type="submit" class="flex-1" :loading="pending">{{ t('Salvar') }}</UiButton>
    </div>
  </form>
</template>
