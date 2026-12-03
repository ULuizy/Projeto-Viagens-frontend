<script setup lang="ts">
/** Ícone de localização do topo: escolhe a região, que define o idioma do app e a moeda dos planos. */
import { Check, MapPin } from '~/icons'
import { REGIONS, type RegionCode, t } from '~/i18n'

defineProps<{ onDark?: boolean }>()
const { region, select } = useRegion()
const haptics = useHaptics()
const open = ref(false)

function choose(code: RegionCode) {
  haptics.tap()
  open.value = false
  void select(code)
}
</script>

<template>
  <button
    type="button"
    :class="['tap flex h-11 min-w-11 items-center justify-center gap-0.5 rounded-xl px-1.5 transition-colors', onDark ? 'text-white hover:bg-white/10' : 'text-fg hover:bg-surface-2']"
    :aria-label="t('Região: {region}. Mudar região e idioma', { region: region.name })"
    @click="haptics.tap(); open = true"
  >
    <MapPin class="size-6" aria-hidden="true" />
    <span class="text-xs font-bold" aria-hidden="true">{{ region.code }}</span>
  </button>
  <UiSheet v-model="open" :title="t('Região e idioma')" :description="t('Muda o idioma do app e a moeda dos planos. Preços de viagens continuam em reais.')">
    <ul class="space-y-2 text-fg">
      <li v-for="item in REGIONS" :key="item.code">
        <button
          type="button"
          :aria-pressed="region.code === item.code"
          :class="['tap flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border px-4 text-left', region.code === item.code ? 'border-brand bg-brand-soft' : 'border-line']"
          @click="choose(item.code)"
        >
          <span>
            <span class="block font-bold">{{ item.name }}</span>
            <span class="block text-sm text-muted">{{ item.languageName }} · {{ item.symbol }}</span>
          </span>
          <Check v-if="region.code === item.code" class="size-5 text-brand" aria-hidden="true" />
        </button>
      </li>
    </ul>
    <p v-if="region.language !== 'pt-BR'" class="mt-3 text-sm text-muted">{{ t('Textos legais e informações vindas dos fornecedores e do servidor continuam em português.') }}</p>
  </UiSheet>
</template>
