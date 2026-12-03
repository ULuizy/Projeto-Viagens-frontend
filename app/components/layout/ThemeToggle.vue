<script setup lang="ts">
import { t } from '~/i18n'
/** Botão do topo para alternar entre tema claro (padrão) e escuro. */
import { Moon, Sun } from '~/icons'

defineProps<{ onDark?: boolean }>()
const { isDark, toggle } = useTheme()
const haptics = useHaptics()
</script>

<template>
  <button
    type="button"
    :class="['tap flex size-11 items-center justify-center rounded-xl transition-colors', onDark ? 'text-white hover:bg-white/10' : 'text-fg hover:bg-surface-2']"
    :aria-label="t(isDark ? 'Ativar tema claro' : 'Ativar tema escuro')"
    :title="t(isDark ? 'Tema claro' : 'Tema escuro')"
    @click="haptics.tap(); toggle()"
  >
    <Transition name="theme-icon" mode="out-in">
      <Sun v-if="isDark" key="sun" class="size-6 text-amber-300" aria-hidden="true" />
      <Moon v-else key="moon" class="size-6" aria-hidden="true" />
    </Transition>
  </button>
</template>

<style scoped>
.theme-icon-enter-active,
.theme-icon-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.theme-icon-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.6);
}

.theme-icon-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.6);
}
</style>
