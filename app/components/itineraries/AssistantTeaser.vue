<script setup lang="ts">
/** Cartão "Assistente de viagem — Em breve" do modelo. Informativo: o recurso ainda não existe. */
import { Bot, Sparkles } from '~/icons'
</script>

<template>
  <div class="relative rounded-(--radius-card) border border-purple/20 bg-purple-soft p-4" role="note">
    <span class="absolute top-3 right-3 rounded-full bg-purple px-2.5 py-0.5 text-xs font-bold text-surface">Em breve</span>
    <div class="flex items-center gap-1 text-purple">
      <Bot class="size-8" aria-hidden="true" /><Sparkles class="size-5" aria-hidden="true" />
    </div>
    <p class="mt-2 font-display text-lg font-extrabold text-purple-soft-fg">Assistente de viagem</p>
    <p class="text-sm text-purple-soft-fg/90">Tire dúvidas, ajuste seu roteiro e receba sugestões com IA.</p>
  </div>
</template>
