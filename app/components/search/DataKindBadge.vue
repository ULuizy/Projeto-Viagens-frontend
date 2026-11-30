<script setup lang="ts">
import { BadgeCheck, Calculator, FlaskConical } from '~/icons'
import type { DataKind } from '~/types'

defineProps<{ kind: DataKind }>()
const styles = {
  real: { tone: 'success', icon: BadgeCheck },
  estimate: { tone: 'warning', icon: Calculator },
  demo: { tone: 'neutral', icon: FlaskConical },
} as const
</script>

<template>
  <UiBadge :tone="styles[kind].tone" :icon="styles[kind].icon">{{ DATA_KIND_LABELS[kind] }}</UiBadge>
</template>
