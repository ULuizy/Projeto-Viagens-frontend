<script setup lang="ts">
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
      <UiButton variant="secondary" @click="dialogs.answer(false)">{{ dialogs.current?.cancelLabel ?? 'Cancelar' }}</UiButton>
      <UiButton :variant="dialogs.current?.danger ? 'danger' : 'primary'" @click="dialogs.answer(true)">
        {{ dialogs.current?.confirmLabel ?? 'Confirmar' }}
      </UiButton>
    </div>
  </UiSheet>
</template>
