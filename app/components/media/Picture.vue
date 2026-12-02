<script setup lang="ts">
/**
 * Imagem com carregamento otimizado e alternativa.
 * - `destination`: foto curada do destino (duas larguras, `srcset`); sem foto, mostra a ilustração.
 * - `src`: URL direta (fotos de fornecedores).
 * Se a imagem falhar ao carregar, mostra a ilustração equivalente.
 */
import type { SceneVariant } from '~/design/media'

const props = withDefaults(defineProps<{
  src?: string | null
  destination?: string | null
  alt?: string
  scene: SceneVariant
  contain?: boolean
  /** Imagem do topo da página (LCP): carrega já e com prioridade. */
  eager?: boolean
  sizes?: string
}>(), { sizes: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' })

const failed = ref(false)
const root = ref<HTMLElement | null>(null)
const inView = useInView(root)
// Foto de fornecedor (`src`) pode custar uma consulta: só é pedida quando chega à tela.
const ready = computed(() => !props.src || props.eager || inView.value)
const set = computed(() => (props.src ? undefined : destinationPhotoSet(props.destination)))
const source = computed(() => props.src || set.value?.src)
watch(source, () => (failed.value = false))
</script>

<template>
  <div ref="root" :class="['overflow-hidden bg-surface-2', contain && 'flex items-center justify-center bg-white']">
    <img
      v-if="source && !failed && ready"
      :src="source"
      :srcset="set?.srcset"
      :sizes="set ? sizes : undefined"
      :alt="alt ?? ''"
      :loading="eager ? 'eager' : 'lazy'"
      :fetchpriority="eager ? 'high' : undefined"
      decoding="async"
      :class="['size-full', contain ? 'max-h-[70px] max-w-[70px] object-contain' : 'object-cover']"
      @error="failed = true"
    >
    <MediaScene v-else :variant="scene" />
    <slot />
  </div>
</template>
