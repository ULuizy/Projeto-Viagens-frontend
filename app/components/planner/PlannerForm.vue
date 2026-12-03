<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Planejador responsivo:
 * - celular: cartão vertical com campos em linhas + "O que incluir" + botão "Montar roteiro";
 * - computador: barra horizontal (Origem ⇄ Destino · Datas · Orçamento · Planejar Viagem).
 */
import { ArrowLeftRight, CalendarDays, Coins, MapPin, Search, Users } from '~/icons'
import type { PlannerDraft } from '~/composables/useTripPlanner'

const props = withDefaults(defineProps<{ initial?: Partial<PlannerDraft>, layout?: 'bar' | 'card', preferences?: boolean, wide?: boolean }>(), { layout: 'card' })
const draft = reactive<PlannerDraft>({ ...emptyDraft(), ...props.initial })
const emit = defineEmits<{ 'update:destination': [value: string] }>()
watch(() => draft.destination, value => emit('update:destination', value))
const error = ref('')
const datesOpen = ref(false)
const budgetOpen = ref(false)
const travelersOpen = ref(false)
const travelersLabel = computed(() => pluralize(draft.travelers, 'pessoa'))
const { run: plan, pending } = useTripPlanner()

const nights = computed(() => nightsBetween(draft.start_date, draft.end_date))
const datesLabel = computed(() => {
  if (!draft.start_date || !draft.end_date || nights.value === null) return ''
  return `${formatDateRange(draft.start_date, draft.end_date)} (${pluralize(nights.value, 'noite')})`
})
const datesShort = computed(() =>
  draft.start_date && draft.end_date ? `${formatShortDay(draft.start_date)} – ${formatShortDay(draft.end_date)}` : '',
)
const budgetLabel = computed(() =>
  Number(draft.budget) > 0
    ? t('Até {a}{b}', { a: formatMoneyShort(draft.budget), b: draft.budget_type === 'per_person' ? t(' por pessoa') : t(' no total') })
    : '',
)
const today = new Date().toISOString().slice(0, 10)

function swap() {
  ;[draft.origin, draft.destination] = [draft.destination, draft.origin]
}

function submit() {
  error.value = validateDraft(draft) ?? ''
  if (error.value) return
  void plan({ ...draft, include: [...draft.include] })
}
</script>

<template>
  <form novalidate @submit.prevent="submit">
    <!-- Computador: barra horizontal -->
    <div v-if="layout === 'bar'" class="flex items-end gap-2.5 rounded-2xl bg-surface p-3.5 text-fg shadow-float">
      <div class="min-w-0 flex-[1.1]">
        <label for="pl-origin-d" class="field-label">{{ t('Origem') }}</label>
        <div class="relative">
          <MapPin class="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-brand" aria-hidden="true" />
          <input id="pl-origin-d" v-model="draft.origin" class="field-control pl-10" :placeholder="t('De onde sai?')" autocomplete="address-level2">
        </div>
      </div>
      <UiIconButton :icon="ArrowLeftRight" :label="t('Inverter origem e destino')" class="mb-0.5 text-go" @click="swap" />
      <div class="min-w-0 flex-[1.1]">
        <label for="pl-destination-d" class="field-label">{{ t('Destino') }}</label>
        <div class="relative">
          <MapPin class="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-brand" aria-hidden="true" />
          <input id="pl-destination-d" v-model="draft.destination" class="field-control pl-10" :placeholder="t('Para onde?')">
        </div>
      </div>
      <div class="min-w-0 flex-[1.2]">
        <span class="field-label">{{ t('Datas') }}</span>
        <button type="button" class="field-control flex items-center gap-2 text-left" @click="datesOpen = true">
          <CalendarDays class="size-5 shrink-0 text-brand" aria-hidden="true" />
          <span :class="datesShort ? 'font-semibold' : 'text-muted/80'">{{ datesShort || t('Ida – volta') }}</span>
        </button>
      </div>
      <div class="min-w-0 flex-[0.8]">
        <span class="field-label">{{ t('Viajantes') }}</span>
        <button type="button" class="field-control flex items-center gap-2 text-left" @click="travelersOpen = true">
          <Users class="size-5 shrink-0 text-brand" aria-hidden="true" />
          <span class="truncate font-semibold">{{ travelersLabel }}</span>
        </button>
      </div>
      <div class="min-w-0 flex-[1.1]">
        <span class="field-label whitespace-nowrap">{{ t('Orçamento') }} <span class="font-normal text-muted">({{ draft.budget_type === 'per_person' ? t('por pessoa') : 'total' }})</span></span>
        <button type="button" class="field-control flex items-center gap-2 text-left" @click="budgetOpen = true">
          <Coins class="size-5 shrink-0 text-go" aria-hidden="true" />
          <span :class="['truncate', budgetLabel ? 'font-semibold' : 'text-muted/80']">{{ Number(draft.budget) > 0 ? t('Até {a}', { a: formatMoneyShort(draft.budget) }) : t('Quanto gastar?') }}</span>
        </button>
      </div>
      <UiButton type="submit" variant="go" size="lg" :icon="Search" :loading="pending" class="min-h-11! shrink-0 rounded-xl! px-5 text-base!">{{ t('Criar meu roteiro') }}</UiButton>
    </div>

    <!-- Celular e tablet: cartão vertical -->
    <div v-else :class="wide && 'lg:grid lg:grid-cols-2 lg:items-start lg:gap-8'">
      <div class="space-y-2.5 rounded-2xl bg-surface p-3 text-fg shadow-float">
        <PlannerFieldRow :icon="MapPin" :label="t('Origem')" as="label" for="pl-origin" :chevron="false">
          <input id="pl-origin" v-model="draft.origin" class="w-full bg-transparent text-[0.98rem] font-semibold outline-none placeholder:font-normal placeholder:text-muted/80" :placeholder="t('De onde você sai?')" autocomplete="address-level2">
        </PlannerFieldRow>
        <PlannerFieldRow :icon="MapPin" :label="t('Destino')" as="label" for="pl-destination" :chevron="false">
          <input id="pl-destination" v-model="draft.destination" class="w-full bg-transparent text-[0.98rem] font-semibold outline-none placeholder:font-normal placeholder:text-muted/80" :placeholder="t('Para onde você vai?')">
        </PlannerFieldRow>
        <PlannerFieldRow :icon="CalendarDays" :label="t('Data')" :value="datesLabel" :placeholder="t('Escolha a ida e a volta')" @click="datesOpen = true" />
        <PlannerFieldRow :icon="Users" :label="t('Viajantes')" :value="travelersLabel" @click="travelersOpen = true" />
        <PlannerFieldRow :icon="Coins" :label="t('Orçamento')" :value="budgetLabel" :placeholder="t('Quanto quer gastar?')" @click="budgetOpen = true" />
      </div>

      <div :class="wide && 'lg:rounded-2xl lg:bg-surface lg:p-5 lg:shadow-card'">
      <PlannerIncludeChips v-model="draft.include" :class="wide ? 'mt-6 lg:mt-0' : 'mt-6'" />

      <details v-if="preferences" class="group mt-5 rounded-2xl border border-line bg-surface p-4">
        <summary class="flex cursor-pointer list-none items-center justify-between font-display font-extrabold">
          {{ t('Mais preferências') }} <span class="text-sm font-semibold text-muted group-open:hidden">{{ t('opcional') }}</span>
        </summary>
        <div class="mt-4 space-y-4">
          <UiSegmented v-model="draft.accommodation_type" :legend="t('Onde prefere ficar?')" name="pl-accommodation" :options="ACCOMMODATION_OPTIONS" />
          <UiChipGroup v-model="draft.interests" :legend="t('O que você curte? (prioriza passeios no roteiro)')" :options="INTEREST_OPTIONS" />
        </div>
      </details>

      <p v-if="error" class="mt-3 rounded-xl bg-danger-soft px-4 py-2.5 text-sm font-semibold text-danger" role="alert">{{ error }}</p>
      <UiButton type="submit" variant="go" size="lg" block :icon="Search" :loading="pending" class="mt-6">
        {{ t('Criar meu roteiro') }}
      </UiButton>
      </div>
    </div>

    <p v-if="error && layout === 'bar'" class="mt-3 rounded-xl bg-danger-soft px-4 py-2.5 text-sm font-semibold text-danger" role="alert">{{ error }}</p>

    <UiSheet v-model="datesOpen" :title="t('Quando você vai?')">
      <div class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label for="pl-start" class="field-label">{{ t('Ida') }}</label>
            <input id="pl-start" v-model="draft.start_date" type="date" :min="today" class="field-control">
          </div>
          <div>
            <label for="pl-end" class="field-label">{{ t('Volta') }}</label>
            <input id="pl-end" v-model="draft.end_date" type="date" :min="draft.start_date || today" class="field-control">
          </div>
        </div>
        <p v-if="nights !== null" class="text-sm font-semibold text-brand">{{ pluralize(nights + 1, t('dia')) }} · {{ pluralize(nights, t('noite')) }}</p>
        <UiButton block @click="datesOpen = false">{{ t('Confirmar') }}</UiButton>
      </div>
    </UiSheet>

    <UiSheet v-model="travelersOpen" :title="t('Quantos viajantes?')">
      <div class="space-y-4">
        <UiStepper id="pl-travelers" v-model="draft.travelers" :label="t('Viajantes')" :min="1" :max="20" />
        <UiButton block @click="travelersOpen = false">{{ t('Confirmar') }}</UiButton>
      </div>
    </UiSheet>

    <UiSheet v-model="budgetOpen" :title="t('Qual é o seu orçamento?')">
      <div class="space-y-4">
        <div>
          <label for="pl-budget" class="field-label">{{ t('Até quanto quer gastar?') }}</label>
          <div class="relative">
            <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-bold text-muted">R$</span>
            <input id="pl-budget" v-model="draft.budget" type="number" min="1" step="1" inputmode="decimal" class="field-control pl-11 text-lg font-bold" placeholder="2.000">
          </div>
        </div>
        <UiSegmented v-model="draft.budget_type" :legend="t('O valor é')" name="pl-budget-type" :options="BUDGET_TYPE_OPTIONS" />
        <UiButton block @click="budgetOpen = false">{{ t('Confirmar') }}</UiButton>
      </div>
    </UiSheet>
  </form>
</template>
