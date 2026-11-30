<script setup lang="ts">
defineProps<{ title: string, subtitle?: string }>()
</script>

<template>
  <div class="mx-auto w-full max-w-md md:pt-6">
    <div class="animate-rise overflow-hidden rounded-[2rem] border border-line/70 bg-surface shadow-card">
      <div class="hero-gradient relative px-6 pt-8 pb-10 text-white">
        <img src="/favicon.svg" alt="" width="56" height="56" class="size-14 rounded-2xl shadow-lg ring-4 ring-white/20">
        <h1 class="mt-4 text-2xl font-extrabold tracking-tight">{{ title }}</h1>
        <p v-if="subtitle" class="mt-1 text-white/85">{{ subtitle }}</p>
      </div>
      <div class="-mt-5 rounded-t-[1.5rem] bg-surface px-6 pt-6 pb-7">
        <slot />
      </div>
    </div>
    <div class="mt-5 text-center text-sm text-muted"><slot name="footer" /></div>
  </div>
</template>
