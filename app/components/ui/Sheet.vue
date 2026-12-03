<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Painel modal: desliza de baixo no celular (bottom sheet) e aparece centralizado no computador.
 * Usa <dialog> nativo: foco preso no painel, Esc para fechar e fundo inerte para leitores de tela.
 */
import { X } from '~/icons'

defineProps<{ title: string, description?: string }>()
const open = defineModel<boolean>({ required: true })
const dialog = ref<HTMLDialogElement>()

watch(open, (value) => {
  if (!dialog.value) return
  if (value && !dialog.value.open) dialog.value.showModal()
  if (!value && dialog.value.open) dialog.value.close()
}, { flush: 'post' })

onMounted(() => {
  if (open.value) dialog.value?.showModal()
})

function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) open.value = false
}
</script>

<template>
  <dialog
    ref="dialog"
    class="sheet m-0 mt-auto w-full max-w-none bg-transparent p-0 text-fg backdrop:bg-black/50 md:m-auto md:max-w-lg"
    :aria-label="title"
    @close="open = false"
    @click="onBackdrop"
  >
    <div class="max-h-[88dvh] overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 pb-[calc(var(--sab)+1.25rem)] shadow-2xl md:rounded-3xl md:pb-5">
      <div class="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line md:hidden" aria-hidden="true" />
      <header class="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 class="text-lg font-bold">{{ title }}</h2>
          <p v-if="description" class="mt-0.5 text-sm text-muted">{{ description }}</p>
        </div>
        <UiIconButton :icon="X" :label="t('Fechar')" @click="open = false" />
      </header>
      <slot v-if="open" />
    </div>
  </dialog>
</template>

<style scoped>
.sheet[open] {
  animation: sheet-in 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes sheet-in {
  from {
    transform: translateY(40px);
    opacity: 0;
  }
}
</style>
