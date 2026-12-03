<script setup lang="ts">
import { t } from '~/i18n'
/** Campo de busca com ícone e botão de limpar. */
import { Search, X } from '~/icons'

withDefaults(defineProps<{ label: string, placeholder?: string, id?: string }>(), { placeholder: t('Buscar') })
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="relative">
    <label :for="id ?? 'search-field'" class="sr-only">{{ label }}</label>
    <Search class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
    <input
      :id="id ?? 'search-field'"
      v-model="model"
      type="search"
      :placeholder="placeholder"
      autocomplete="off"
      class="field-control min-h-12 rounded-full pr-11 pl-12 [&::-webkit-search-cancel-button]:hidden"
    >
    <button
      v-if="model"
      type="button"
      class="tap absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:bg-surface-2"
      :aria-label="t('Limpar busca')"
      @click="model = ''"
    >
      <X class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
