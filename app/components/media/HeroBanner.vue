<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Banner principal com a foto do destino (ou ilustração) e degradês que garantem contraste ao texto.
 * Celular: encosta nas bordas e passa por baixo da barra de status. Computador: cartão arredondado
 * dentro da largura padrão do conteúdo.
 *
 * Troca de foto: a nova imagem é baixada e decodificada antes (preload) e só então faz o fade sobre a anterior.
 * As camadas ficam empilhadas e só mudam de opacidade (animação na GPU, sem recarregar imagem).
 * `transition="slide"` (carrossel do Início): a foto nova entra pela direita enquanto a atual sai pela esquerda.
 */
import type { SceneVariant } from '~/design/media'

const props = withDefaults(defineProps<{
  destination?: string | null
  scene?: SceneVariant
  /** Altura mínima: compacta (páginas internas) ou alta (início). */
  size?: 'compact' | 'tall'
  /** `fade` (padrão) troca por transparência; `slide` desliza como um carrossel. */
  transition?: 'fade' | 'slide'
}>(), { scene: 'city', size: 'tall', transition: 'fade' })

const MAX_LAYERS = 4
const layers = ref<(string | null)[]>([props.destination ?? null])
const shown = ref<string | null>(props.destination ?? null)

// Modo slide: posição de cada foto (esquerda = já passou, centro = visível, direita = próxima).
type Slot = 'left' | 'center' | 'right'
const slots = ref<Record<string, Slot>>({ [String(props.destination ?? null)]: 'center' })
const entering = ref<string | null>(null)
const slotOf = (name: string | null): Slot => slots.value[String(name)] ?? 'right'
const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

async function show(name: string | null) {
  if (!layers.value.includes(name)) layers.value = [...layers.value, name].slice(-MAX_LAYERS)
  await preloadDestinationPhoto(name)
  // Só troca se esse ainda for o destino pedido (o usuário pode ter mudado de ideia durante o download).
  if ((props.destination ?? null) !== name) return
  if (props.transition === 'slide' && import.meta.client && name !== shown.value) {
    const previous = shown.value
    // 1) a foto nova espera à direita, sem animação; 2) no quadro seguinte as duas deslizam juntas.
    entering.value = String(name)
    slots.value = { ...slots.value, [String(name)]: 'right' }
    await nextFrame()
    entering.value = null
    slots.value = { ...slots.value, [String(name)]: 'center', [String(previous)]: 'left' }
  }
  shown.value = name
}

watch(() => props.destination ?? null, name => show(name))
</script>

<template>
  <section
    :class="[
      'hero relative isolate -mx-4 -mt-4 overflow-hidden text-white md:mx-0 md:mt-0 md:rounded-(--radius-hero) md:shadow-float',
      size === 'tall' ? 'min-h-[22rem] md:min-h-[21rem]' : 'min-h-60 md:min-h-44',
    ]"
  >
    <MediaPicture
      v-for="(name, index) in layers"
      :key="name ?? 'none'"
      :destination="name"
      :alt="name && name === shown ? t('Foto de {a}', { a: name }) : ''"
      :scene="scene"
      sizes="(min-width: 1536px) 1536px, 100vw"
      :eager="index === 0"
      :class="transition === 'slide'
        ? ['absolute inset-0 -z-10 will-change-transform', String(name) === entering ? 'duration-0' : 'transition-transform duration-[900ms] ease-in-out',
           slotOf(name) === 'center' ? 'translate-x-0' : slotOf(name) === 'left' ? '-translate-x-full' : 'translate-x-full']
        : ['absolute inset-0 -z-10 transition-opacity duration-[1200ms] ease-in-out will-change-[opacity] motion-reduce:duration-700', name === shown ? 'opacity-100' : 'opacity-0']"
    />
    <!-- Contraste: véu uniforme + degradê na direção do texto + faixa sob a barra superior -->
    <div class="absolute inset-0 -z-10 bg-navy/25 md:bg-navy/10" aria-hidden="true" />
    <div class="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/45 to-navy/20 md:bg-gradient-to-r md:from-navy/85 md:via-navy/50 md:to-navy/0" aria-hidden="true" />
    <div class="absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-navy/70 to-transparent md:hidden" aria-hidden="true" />
    <div class="relative px-5 pt-[calc(var(--sat)+4rem)] pb-6 [text-shadow:0_1px_12px_rgb(7_23_47/0.55)] md:px-10 md:pt-10 md:pb-8">
      <slot />
    </div>
    <slot name="overlay" />
  </section>
</template>
