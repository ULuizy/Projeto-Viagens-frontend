<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Ônibus: ainda não há fonte real de preços. O viajante consulta um site de passagens e registra o que encontrou,
 * que entra na comparação, no roteiro e no orçamento como informado por ele.
 */
import { Bus, ExternalLink } from '~/icons'
import type { Direction } from '~/types'

const props = defineProps<{ tripId: number }>()
const emit = defineEmits<{ added: [] }>()

// Páginas iniciais, sem parceria nem link montado por código.
const SITES = [
  { label: 'ClickBus', url: 'https://www.clickbus.com.br' },
  { label: 'Buson', url: 'https://www.buson.com.br' },
  { label: 'Busbud', url: 'https://www.busbud.com' },
]

const api = useApi()
const open = ref(false)
const empty = () => ({ direction: 'outbound' as Direction, company: '', price: '', departure: '', arrival: '', link: '' })
const form = reactive(empty())
const toIso = (value: string) => (value ? new Date(value).toISOString() : null)

const { run: save, pending, error } = useAction(async () => {
  await api.search.addBusOffer(props.tripId, {
    direction: form.direction,
    company: form.company.trim(),
    price: String(form.price),
    departure_at: toIso(form.departure),
    arrival_at: toIso(form.arrival),
    booking_url: form.link.trim(),
  })
  Object.assign(form, empty())
  open.value = false
  useNotificationsStore().notify(t('Passagem adicionada à comparação.'))
  emit('added')
})
const fieldError = computed(() => Object.values(error.value?.fields ?? {})[0]?.[0] ?? error.value?.message)
</script>

<template>
  <section class="card space-y-2 p-4" :aria-label="t('Passagens de ônibus')">
    <h2 class="flex items-center gap-2 font-display text-lg font-extrabold"><Bus class="size-5 text-brand" aria-hidden="true" /> {{ t('Vai de ônibus?') }}</h2>
    <p class="text-sm text-muted">{{ t('Ainda não consultamos preços de ônibus. Procure em um destes sites e registre a passagem para comparar e somar no orçamento.') }}</p>
    <p class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <a v-for="site in SITES" :key="site.url" :href="site.url" target="_blank" rel="noopener noreferrer nofollow" class="inline-flex min-h-10 items-center gap-1 font-bold text-brand underline">{{ site.label }} <ExternalLink class="size-3.5" aria-hidden="true" /></a>
    </p>
    <UiButton variant="outline" size="sm" @click="open = true">{{ t('Adicionar passagem que encontrei') }}</UiButton>

    <UiSheet v-model="open" :title="t('Passagem de ônibus')" :description="t('Informe os dados que você viu no site.')">
      <form class="space-y-3" @submit.prevent="save()">
        <div>
          <label for="bus-direction" class="field-label">{{ t('Trecho') }}</label>
          <select id="bus-direction" v-model="form.direction" class="field-control">
            <option value="outbound">{{ t('Ida') }}</option>
            <option value="return">{{ t('Volta') }}</option>
          </select>
        </div>
        <div>
          <label for="bus-company" class="field-label">{{ t('Viação') }}</label>
          <input id="bus-company" v-model="form.company" required maxlength="120" class="field-control">
        </div>
        <div>
          <label for="bus-price" class="field-label">{{ t('Preço por pessoa (R$)') }}</label>
          <input id="bus-price" v-model="form.price" required type="number" min="0" step="0.01" inputmode="decimal" class="field-control">
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label for="bus-departure" class="field-label">{{ t('Partida') }} <span class="font-normal text-muted">{{ t('(opcional)') }}</span></label>
            <input id="bus-departure" v-model="form.departure" type="datetime-local" class="field-control">
          </div>
          <div>
            <label for="bus-arrival" class="field-label">{{ t('Chegada') }} <span class="font-normal text-muted">{{ t('(opcional)') }}</span></label>
            <input id="bus-arrival" v-model="form.arrival" type="datetime-local" class="field-control">
          </div>
        </div>
        <div>
          <label for="bus-link" class="field-label">{{ t('Link') }} <span class="font-normal text-muted">{{ t('(opcional)') }}</span></label>
          <input id="bus-link" v-model="form.link" type="url" maxlength="500" placeholder="https://" class="field-control">
        </div>
        <p v-if="error" class="text-sm font-semibold text-danger" role="alert">{{ fieldError }}</p>
        <UiButton type="submit" block :loading="pending">{{ t('Salvar passagem') }}</UiButton>
      </form>
    </UiSheet>
  </section>
</template>
