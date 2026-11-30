<script setup lang="ts">
/** Coração de favorito (salvo na conta). Variante "photo": círculo branco sobre a foto. */
import { Heart } from '~/icons'

const props = withDefaults(defineProps<{ offerId: number, title: string, variant?: 'photo' | 'plain' }>(), { variant: 'photo' })
const favorites = useFavoritesStore()
const active = computed(() => favorites.has(props.offerId))
const { run: toggle } = useAction(() => favorites.toggle(props.offerId), { notifyError: true })
const haptics = useHaptics()
</script>

<template>
  <button
    type="button"
    :class="['tap flex items-center justify-center rounded-full transition',
             variant === 'photo' ? 'size-9 bg-black/35 text-white backdrop-blur hover:bg-black/50' : 'size-11 text-muted hover:bg-surface-2']"
    :aria-label="active ? `Remover ${title} dos favoritos` : `Salvar ${title} nos favoritos`"
    :aria-pressed="active"
    @click.stop.prevent="haptics.tap(); toggle()"
  >
    <Heart :weight="active ? 'fill' : 'bold'" :class="['size-5', active && 'text-danger']" aria-hidden="true" />
  </button>
</template>
