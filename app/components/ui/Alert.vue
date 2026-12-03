<script setup lang="ts">
import { t } from '~/i18n'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from '~/icons'

const props = withDefaults(defineProps<{
  level?: 'success' | 'info' | 'warning' | 'error' | 'danger'
  dismissible?: boolean
}>(), { level: 'info' })
defineEmits<{ dismiss: [] }>()

const styles = {
  success: { box: 'bg-success-soft text-success border-success/25', icon: CircleCheck },
  info: { box: 'bg-info-soft text-info border-info/25', icon: Info },
  warning: { box: 'bg-warning-soft text-warning border-warning/25', icon: TriangleAlert },
  error: { box: 'bg-danger-soft text-danger border-danger/25', icon: CircleAlert },
  danger: { box: 'bg-danger-soft text-danger border-danger/25', icon: CircleAlert },
}
const style = computed(() => styles[props.level])
</script>

<template>
  <div
    :class="['flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium', style.box]"
    :role="level === 'error' || level === 'danger' ? 'alert' : 'status'"
  >
    <component :is="style.icon" class="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
    <div class="flex-1 leading-relaxed"><slot /></div>
    <button v-if="dismissible" class="-m-1 rounded-lg p-1 opacity-70 hover:opacity-100" :aria-label="t('Fechar')" @click="$emit('dismiss')">
      <X class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
