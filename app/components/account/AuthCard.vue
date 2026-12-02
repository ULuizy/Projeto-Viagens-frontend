<script setup lang="ts">
/**
 * Login/cadastro. Celular: cartão com faixa de foto. Computador: tela dividida que ocupa
 * toda a largura — foto do destino com a marca à esquerda e o formulário à direita.
 */
defineProps<{ title: string, subtitle?: string }>()
</script>

<template>
  <div class="-mx-4 -mt-4 grid min-h-[calc(100dvh-4.5rem)] md:mx-0 md:mt-0 lg:min-h-[36rem] lg:grid-cols-2 lg:overflow-hidden lg:rounded-(--radius-hero) lg:border lg:border-line lg:bg-surface lg:shadow-float">
    <!-- Lado da foto (computador) -->
    <aside class="relative isolate hidden overflow-hidden text-white lg:block">
      <MediaPicture destination="Fernando de Noronha" eager sizes="(min-width: 1024px) 50vw, 100vw" alt="" scene="city" class="absolute! inset-0 -z-10" />
      <div class="absolute inset-0 -z-10 bg-navy/20" aria-hidden="true" />
      <div class="absolute inset-0 -z-10 bg-gradient-to-t from-navy/90 via-navy/45 to-navy/10" aria-hidden="true" />
      <div class="flex h-full flex-col justify-end p-10 [text-shadow:0_1px_12px_rgb(7_23_47/0.55)]">
        <BrandLogo on-dark size="lg" />
        <p class="mt-4 max-w-md font-display text-4xl leading-tight font-extrabold">Planeje sua próxima viagem dentro do orçamento.</p>
        <p class="mt-2 max-w-md text-lg text-white/90">{{ BRAND.tagline }}</p>
      </div>
    </aside>

    <!-- Formulário -->
    <div class="flex items-start justify-center px-4 pt-4 pb-10 md:items-center md:px-8 lg:px-12">
      <div class="w-full max-w-md">
        <div class="animate-rise overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card lg:border-0 lg:bg-transparent lg:shadow-none">
          <div class="relative isolate overflow-hidden px-6 pt-8 pb-14 text-white [text-shadow:0_1px_12px_rgb(7_23_47/0.6)] lg:hidden">
            <MediaPicture destination="Fernando de Noronha" eager sizes="(min-width: 1024px) 50vw, 100vw" alt="" scene="city" class="absolute! inset-0 -z-10" />
            <div class="absolute inset-0 -z-10 bg-gradient-to-b from-navy/70 via-navy/40 to-navy/25" aria-hidden="true" />
            <BrandLogo on-dark size="sm" />
            <h1 class="mt-4 font-display text-2xl font-extrabold">{{ title }}</h1>
            <p v-if="subtitle" class="mt-1 text-white/90">{{ subtitle }}</p>
          </div>
          <div class="-mt-5 rounded-t-[1.5rem] bg-surface px-6 pt-6 pb-7 lg:mt-0 lg:rounded-none lg:bg-transparent lg:px-0">
            <div class="mb-6 hidden lg:block">
              <h1 class="font-display text-3xl font-extrabold">{{ title }}</h1>
              <p v-if="subtitle" class="mt-1 text-muted">{{ subtitle }}</p>
            </div>
            <slot />
          </div>
        </div>
        <div class="mt-5 text-center text-sm text-muted"><slot name="footer" /></div>
      </div>
    </div>
  </div>
</template>
