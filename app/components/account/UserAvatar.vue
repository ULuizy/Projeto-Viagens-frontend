<script setup lang="ts">
/**
 * Foto de perfil. Com foto, usa `srcset` (96/256/512 px, WebP, imutável) e escolhe o menor arquivo que serve a tela.
 * Sem foto, ou se ela falhar ao carregar, mostra as iniciais sobre uma cor estável do usuário.
 * É decorativa por padrão (o nome aparece ao lado); passe `label` quando estiver sozinha.
 */
import type { User } from '~/types'

const props = withDefaults(defineProps<{
  user: Pick<User, 'username' | 'avatar'> | null | undefined
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** Carrega já (acima da dobra) em vez de sob demanda. */
  eager?: boolean
  label?: string
}>(), { size: 'md' })

const PIXELS = { sm: 36, md: 48, lg: 80, xl: 112 } as const
const TEXT = { sm: 'text-sm', md: 'text-base', lg: 'text-2xl', xl: 'text-4xl' } as const
const TONES = ['from-brand to-navy-2', 'from-accent to-warning', 'from-go to-brand', 'from-purple to-brand', 'from-navy-2 to-purple']

const { apiBase } = useRuntimeConfig().public
const failed = ref(false)
const sources = computed(() => avatarSources(props.user?.avatar, apiBase))
watch(sources, () => (failed.value = false))
const showImage = computed(() => sources.value !== null && !failed.value)
const px = computed(() => PIXELS[props.size])
</script>

<template>
  <span
    :class="['relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-display font-extrabold text-white', TONES[colorIndex(user?.username, TONES.length)], TEXT[size]]"
    :style="{ width: `${px}px`, height: `${px}px` }"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <img
      v-if="showImage && sources"
      :src="sources.src"
      :srcset="sources.srcset"
      :sizes="`${px}px`"
      :width="px"
      :height="px"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      alt=""
      class="size-full object-cover"
      @error="failed = true"
    >
    <template v-else>{{ initialsOf(user?.username) }}</template>
  </span>
</template>
