<script setup lang="ts">
import { t } from '~/i18n'
import { BadgeCheck, Calculator, FlaskConical } from '~/icons'
import type { DataKind } from '~/types'

const props = withDefaults(defineProps<{ kind: DataKind, priced?: boolean }>(), { priced: true })
const label = computed(() => (props.kind === 'real' && !props.priced ? t('Dados do fornecedor') : DATA_KIND_LABELS[props.kind]))
const styles = {
  real: { tone: 'success', icon: BadgeCheck },
  estimate: { tone: 'warning', icon: Calculator },
  demo: { tone: 'neutral', icon: FlaskConical },
} as const
</script>

<template>
  <UiBadge :tone="styles[kind].tone" :icon="styles[kind].icon">{{ label }}</UiBadge>
</template>
