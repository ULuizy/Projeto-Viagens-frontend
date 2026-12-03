<script setup lang="ts">
import { t } from '~/i18n'
import { Eye, EyeOff } from '~/icons'

defineProps<{ id: string, autocomplete: string, invalid?: boolean, describedby?: string, placeholder?: string }>()
const model = defineModel<string>({ required: true })
const visible = ref(false)
</script>

<template>
  <div class="relative">
    <input
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      required
      class="field-control pr-12"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedby"
    >
    <button
      type="button"
      class="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted hover:text-fg"
      :aria-label="visible ? t('Ocultar senha') : t('Mostrar senha')"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <component :is="visible ? EyeOff : Eye" class="size-5" aria-hidden="true" />
    </button>
  </div>
</template>
