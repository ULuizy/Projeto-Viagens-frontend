<script setup lang="ts">
import { t } from '~/i18n'
import { ArrowUpDown, CalendarDays, Heart, MapPin, Settings2, Users, Wallet } from '~/icons'
import type { ApiError } from '~/services/api/client'
import type { Interest, Trip, TripRequest } from '~/types'

const props = defineProps<{
  initial?: Trip
  pending?: boolean
  error?: ApiError | null
  submitLabel?: string
}>()
const emit = defineEmits<{ submit: [TripRequest] }>()

const form = reactive({
  origin: props.initial?.origin ?? '',
  destination: props.initial?.destination ?? '',
  start_date: props.initial?.start_date ?? '',
  end_date: props.initial?.end_date ?? '',
  travelers: props.initial?.travelers ?? 1,
  budget: props.initial?.budget ?? '',
  budget_type: props.initial?.budget_type ?? 'total',
  transport_preference: props.initial?.transport_preference ?? 'any',
  accommodation_type: props.initial?.accommodation_type ?? 'any',
  interests: [...(props.initial?.interests ?? [])] as Interest[],
})

const localError = ref('')
const fieldError = (name: string) => props.error?.fieldError(name)
const today = new Date().toISOString().slice(0, 10)

const nights = computed(() => {
  if (!form.start_date || !form.end_date) return null
  const diff = (Date.parse(form.end_date) - Date.parse(form.start_date)) / 86_400_000
  return diff >= 0 ? diff : null
})

function swap() {
  ;[form.origin, form.destination] = [form.destination, form.origin]
}

function submit() {
  localError.value = ''
  if (form.start_date && form.end_date && form.end_date < form.start_date) {
    localError.value = t('A data de volta não pode ser anterior à data de ida.')
    return
  }
  emit('submit', { ...form, budget: String(form.budget) })
}
</script>

<template>
  <form class="grid grid-cols-1 gap-4 lg:grid-cols-2" novalidate @submit.prevent="submit">
    <UiAlert v-if="localError || fieldError('non_field_errors')" level="error" class="lg:col-span-2">
      {{ localError || fieldError('non_field_errors') }}
    </UiAlert>

    <UiCard :title="t('Para onde?')" :icon="MapPin">
      <div class="grid gap-1">
        <UiField id="origin" :label="t('Saindo de')" :error="fieldError('origin')">
          <template #default="{ invalid, describedby }">
            <input id="origin" v-model.trim="form.origin" class="field-control" required maxlength="120" :placeholder="t('Ex.: São Paulo')" autocomplete="address-level2" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
          </template>
        </UiField>
        <div class="flex items-center gap-2">
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
          <UiIconButton :icon="ArrowUpDown" variant="soft" :label="t('Inverter origem e destino')" class="size-10!" @click="swap" />
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
        </div>
        <UiField id="destination" :label="t('Indo para')" :error="fieldError('destination')">
          <template #default="{ invalid, describedby }">
            <input id="destination" v-model.trim="form.destination" class="field-control" required maxlength="120" :placeholder="t('Ex.: Salvador')" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
          </template>
        </UiField>
      </div>
    </UiCard>

    <UiCard :title="t('Quando?')" :icon="CalendarDays">
      <div class="grid grid-cols-2 gap-3">
        <UiField id="start_date" :label="t('Ida')" :error="fieldError('start_date')">
          <template #default="{ invalid, describedby }">
            <input id="start_date" v-model="form.start_date" type="date" class="field-control" required :min="initial ? undefined : today" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
          </template>
        </UiField>
        <UiField id="end_date" :label="t('Volta')" :error="fieldError('end_date')">
          <template #default="{ invalid, describedby }">
            <input id="end_date" v-model="form.end_date" type="date" class="field-control" required :min="form.start_date || today" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
          </template>
        </UiField>
      </div>
      <p v-if="nights !== null" class="mt-3 text-sm font-semibold text-brand" aria-live="polite">
        {{ pluralize(nights + 1, t('dia')) }} · {{ pluralize(nights, t('noite')) }}
      </p>
    </UiCard>

    <div class="grid gap-4 md:grid-cols-2 lg:col-span-2">
      <UiCard :title="t('Quem vai?')" :icon="Users">
        <UiStepper id="travelers" v-model="form.travelers" :label="t('Viajantes')" :min="1" :max="20" />
        <p v-if="fieldError('travelers')" class="mt-1.5 text-xs font-semibold text-danger">{{ fieldError('travelers') }}</p>
      </UiCard>

      <UiCard :title="t('Orçamento')" :icon="Wallet">
        <UiField id="budget" :label="t('Quanto quer gastar?')" :error="fieldError('budget')">
          <template #default="{ invalid, describedby }">
            <div class="relative">
              <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-bold text-muted">R$</span>
              <input id="budget" v-model="form.budget" type="number" min="0.01" step="0.01" inputmode="decimal" class="field-control pl-11 text-lg font-bold tabular-nums" required placeholder="0,00" :aria-invalid="invalid || undefined" :aria-describedby="describedby">
            </div>
          </template>
        </UiField>
        <UiSegmented v-model="form.budget_type" class="mt-3" :legend="t('O valor é')" name="budget_type" :options="BUDGET_TYPE_OPTIONS" />
      </UiCard>
    </div>

    <UiCard :title="t('Preferências')" :icon="Settings2">
      <div class="space-y-4">
        <UiSegmented v-model="form.transport_preference" :legend="t('Como prefere ir?')" name="transport" :options="TRANSPORT_OPTIONS" />
        <UiSegmented v-model="form.accommodation_type" :legend="t('Onde prefere ficar?')" name="accommodation" :options="ACCOMMODATION_OPTIONS" />
      </div>
    </UiCard>

    <UiCard :title="t('O que você curte?')" :icon="Heart">
      <UiChipGroup v-model="form.interests" :legend="t('Usamos seus interesses para priorizar passeios no roteiro.')" :options="INTEREST_OPTIONS" :error="fieldError('interests')" />
    </UiCard>

    <!-- Barra de ação fixa no celular (acima da barra de abas) -->
    <div class="sticky bottom-[calc(var(--sab)+4.5rem)] z-20 flex gap-2 lg:col-span-2 rounded-2xl border border-line/70 bg-surface p-2 shadow-card md:static md:border-0 md:bg-transparent md:p-0 md:shadow-none">
      <slot name="actions" />
      <UiButton type="submit" size="lg" class="flex-1 md:flex-none" :loading="pending">{{ submitLabel ?? t('Salvar') }}</UiButton>
    </div>
  </form>
</template>
