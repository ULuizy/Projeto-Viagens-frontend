<script setup lang="ts">
import { t } from '~/i18n'
const dialogs = useDialogsStore()
const open = computed({
  get: () => dialogs.current !== null,
  set: (value) => {
    if (!value) dialogs.answer(false)
  },
})
</script>

<template>
  <UiSheet v-model="open" :title="dialogs.current?.title ?? ''" :description="dialogs.current?.message">
    <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <UiButton variant="secondary" @click="dialogs.answer(false)">{{ dialogs.current?.cancelLabel ?? t('Cancelar') }}</UiButton>
      <UiButton :variant="dialogs.current?.danger ? 'danger' : 'primary'" @click="dialogs.answer(true)">
        {{ dialogs.current?.confirmLabel ?? t('Confirmar') }}
      </UiButton>
    </div>
  </UiSheet>
</template>
