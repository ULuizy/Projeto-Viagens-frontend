<script setup lang="ts">
import { t } from '~/i18n'
import { Trash2 } from '~/icons'
import type { TripRequest } from '~/types'

definePageMeta({ middleware: 'auth', topBar: 'solid', back: route => `/viagens/${route.params.id}` })
useHead({ title: t('Editar viagem') })

const api = useApi()
const notifications = useNotificationsStore()
const dialogs = useDialogsStore()
const id = Number(useRoute().params.id)
const { data: trip, pending: loading, error: loadError, refresh } = useAsyncData(`trip-${id}`, () => api.trips.get(id), {
  server: false,
})

const { run: save, pending: saving, error } = useAction(async (body: TripRequest) => {
  trip.value = await api.trips.update(id, body)
  clearNuxtData(['trips', 'home-trips', `trip-dashboard-${id}`])
  notifications.notify(t('Viagem atualizada. Refaça a pesquisa se mudou datas, destino ou viajantes.'), 'info')
  await navigateTo(`/viagens/${id}`)
})

const { run: remove } = useAction(async () => {
  const ok = await dialogs.confirm({
    title: t('Excluir esta viagem?'),
    message: t('As pesquisas e os roteiros desta viagem também serão excluídos. Não é possível desfazer.'),
    confirmLabel: t('Excluir viagem'),
    danger: true,
  })
  if (!ok) return
  await api.trips.remove(id)
  notifications.notify(t('Viagem excluída.'), 'info')
  await navigateTo('/viagens')
}, { notifyError: true })
</script>

<template>
  <div class="space-y-5">
    <UiPageTitle :title="t('Editar viagem')" :subtitle="trip ? `${trip.origin} → ${trip.destination}` : undefined" />
    <UiAsyncState :pending="loading" :error="loadError" skeleton="list" @retry="refresh">
      <TripsForm v-if="trip" :initial="trip" :pending="saving" :error="error" :submit-label="t('Salvar alterações')" @submit="save">
        <template #actions>
          <UiIconButton :icon="Trash2" variant="danger" :label="t('Excluir viagem')" class="size-13!" @click="remove()" />
        </template>
      </TripsForm>
    </UiAsyncState>
  </div>
</template>
