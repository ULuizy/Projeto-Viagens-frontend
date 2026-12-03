<script setup lang="ts">
import { t } from '~/i18n'
/**
 * Assistente de viagem com IA (OpenAI, chamada pelo backend).
 * A IA nunca altera sozinha: uma sugestão com ação só é aplicada quando o usuário toca em "Aplicar" e confirma.
 * Sem OPENAI_API_KEY no backend, a API responde 503 e mostramos "indisponível".
 */
import { Bot, Sparkles } from '~/icons'
import type { AiAction, AiResponse, AiSuggestion } from '~/types'

const props = defineProps<{ itineraryId: number }>()
const emit = defineEmits<{ applied: [] }>()

const api = useApi()
const message = ref('')
const result = ref<AiResponse | null>(null)
const { run, pending, error } = useAction(() => api.itineraries.aiSuggestions(props.itineraryId, message.value.trim()))

const unavailable = computed(() => error.value?.code === 'ai_unavailable')
const TYPE_LABELS: Record<AiSuggestion['type'], string> = {
  reorder: t('Reordenar'),
  timing: t('Horários'),
  budget: t('Orçamento'),
  add_idea: t('Ideia nova'),
  tip: t('Dica'),
}

async function ask() {
  const response = await run()
  if (response) {
    result.value = response
    applied.value = new Set()
  }
}

const dialogs = useDialogsStore()
const applied = ref(new Set<number>())
function execute(action: AiAction) {
  const times = action.start_time ? { start_time: action.start_time, end_time: action.end_time } : {}
  if (action.kind === 'remove') return api.itineraries.removeItem(action.item_id!)
  if (action.kind === 'add') return api.itineraries.addItem(props.itineraryId, { day: action.day_id!, offer: action.offer_id!, ...times })
  return api.itineraries.updateItem(action.item_id!, { ...(action.day_id ? { day: action.day_id } : {}), ...times })
}
const { run: apply, pending: applying } = useAction(async (index: number, action: AiAction) => {
  const ok = await dialogs.confirm({ title: t('Aplicar esta sugestão?'), message: action.description, confirmLabel: t('Aplicar'), danger: action.kind === 'remove' })
  if (!ok) return
  await execute(action)
  applied.value.add(index)
  useNotificationsStore().notify(t('Roteiro atualizado.'))
  emit('applied')
}, { notifyError: true })
</script>

<template>
  <section class="rounded-(--radius-card) border border-purple/20 bg-purple-soft p-4 md:p-5" aria-labelledby="assistente-ia">
    <div class="flex items-center gap-3">
      <span class="flex items-center gap-1 text-purple" aria-hidden="true"><Bot class="size-8" /><Sparkles class="size-5" /></span>
      <div>
        <h2 id="assistente-ia" class="font-display text-lg font-extrabold text-purple-soft-fg">{{ t('Assistente de viagem') }}</h2>
        <p class="text-sm text-purple-soft-fg/90">{{ t('Receba sugestões com IA e aplique as que quiser. Nada muda sem a sua confirmação.') }}</p>
      </div>
    </div>

    <form class="mt-4 space-y-3" @submit.prevent="ask">
      <div>
        <label for="ai-message" class="field-label">{{ t('O que você gostaria?') }} <span class="font-normal text-muted">{{ t('(opcional)') }}</span></label>
        <textarea
          id="ai-message" v-model="message" rows="2" maxlength="500" class="field-control"
          :placeholder="t('Ex.: quero um roteiro mais tranquilo, com menos deslocamentos')"
        />
      </div>
      <UiButton type="submit" :icon="Sparkles" :loading="pending" :disabled="unavailable">
        {{ result ? t('Gerar novas sugestões') : t('Sugerir melhorias') }}
      </UiButton>
    </form>

    <p v-if="unavailable" class="mt-3 rounded-xl bg-surface px-4 py-3 text-sm font-semibold text-muted" role="status">
      {{ t('O assistente de IA ainda não está ativado neste ambiente.') }}
    </p>
    <p v-else-if="error" class="mt-3 rounded-xl bg-danger-soft px-4 py-2.5 text-sm font-semibold text-danger" role="alert">{{ error.message }}</p>

    <div v-if="result" class="mt-4 space-y-3" aria-live="polite">
      <p v-if="result.summary" class="text-[0.98rem] font-semibold text-purple-soft-fg">{{ result.summary }}</p>
      <ul v-if="result.suggestions.length" class="space-y-2.5">
        <li v-for="(s, i) in result.suggestions" :key="i" class="rounded-xl bg-surface p-3.5 shadow-card">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-purple px-2.5 py-0.5 text-xs font-bold text-surface">{{ TYPE_LABELS[s.type] }}</span>
            <span v-if="s.day" class="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-bold text-muted">{{ t('Dia {a}', { a: s.day }) }}</span>
          </div>
          <p class="mt-1.5 font-semibold">{{ s.title }}</p>
          <p v-if="s.reason" class="text-sm text-muted">{{ s.reason }}</p>
          <div v-if="s.action" class="mt-2 flex flex-wrap items-center gap-2">
            <p class="min-w-0 flex-1 text-sm font-semibold">{{ s.action.description }}</p>
            <UiBadge v-if="applied.has(i)" tone="success">{{ t('Aplicada') }}</UiBadge>
            <UiButton v-else size="sm" variant="outline" :disabled="applying" @click="apply(i, s.action!)">{{ t('Aplicar') }}</UiButton>
          </div>
        </li>
      </ul>
      <p v-else class="text-sm text-muted">{{ t('A IA não encontrou ajustes a sugerir agora.') }}</p>
      <div v-if="result.questions.length">
        <p class="text-sm font-bold text-purple-soft-fg">{{ t('Para personalizar melhor, responda no campo acima:') }}</p>
        <ul class="mt-1 list-disc space-y-0.5 pl-5 text-sm text-purple-soft-fg/90">
          <li v-for="q in result.questions" :key="q">{{ q }}</li>
        </ul>
      </div>
      <p class="text-xs text-muted">{{ result.disclaimer }}</p>
    </div>
  </section>
</template>
