<script setup lang="ts">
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
      <label :for="`${uid}-day`" class="field-label">Dia</label>
      <select :id="`${uid}-day`" v-model="form.day" class="field-control">
        <option v-for="d in days" :key="d.id" :value="d.id">Dia {{ d.number }} · {{ formatWeekday(d.date) }}</option>
      </select>
    </div>
    <div class="grid grid-cols-2 gap-3">
      <div>
        <label :for="`${uid}-start`" class="field-label">Início</label>
        <input :id="`${uid}-start`" v-model="form.start_time" type="time" class="field-control">
      </div>
      <div>
        <label :for="`${uid}-end`" class="field-label">Fim</label>
        <input :id="`${uid}-end`" v-model="form.end_time" type="time" class="field-control">
      </div>
    </div>
    <UiStepper :id="`${uid}-qty`" v-model="form.quantity" label="Quantidade" :min="1" :max="999" />
    <p class="-mt-2 text-xs text-muted">
      Multiplica o preço {{ PRICE_UNIT_LABELS[item.offer.price_unit ?? 'per_person'] }} (ex.: pessoas ou diárias).
    </p>
    <div>
      <label :for="`${uid}-notes`" class="field-label">Observações</label>
      <input :id="`${uid}-notes`" v-model="form.notes" maxlength="255" class="field-control" placeholder="Ex.: reservar com antecedência">
    </div>
    <div class="flex gap-2">
      <UiButton variant="secondary" class="flex-1" @click="emit('cancel')">Cancelar</UiButton>
      <UiButton type="submit" class="flex-1" :loading="pending">Salvar</UiButton>
    </div>
  </form>
</template>
