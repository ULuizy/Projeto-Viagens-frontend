<script setup lang="ts">
import { t } from '~/i18n'
definePageMeta({ topBar: 'solid' })
import allCredits from '~/design/photo-credits.json'

const credits = Object.entries(allCredits).filter(([, photo]) => photo.file.startsWith('/images/destinos/'))

useSeoMeta({ title: t('Créditos das fotos'), description: t('Autores e licenças das fotos usadas no app.') })
</script>

<template>
  <div class="space-y-6">
    <header>
      <h1 class="font-display text-3xl font-extrabold">{{ t('Créditos das fotos') }}</h1>
      <p class="mt-1 text-muted">
        {{ t('As fotos exibidas nas ofertas são fornecidas pelas APIs. Quando disponível, o crédito do autor aparece junto à foto.') }}
      </p>
    </header>

    <section aria-labelledby="fotos-destinos">
      <h2 id="fotos-destinos" class="section-title">{{ t('Fotos de destinos') }}</h2>
      <p class="section-lead">
        {{ t('Fotografias do') }} <a class="font-semibold text-brand hover:underline" href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer">{{ t('Wikimedia Commons') }}</a>
        {{ t('com licenças livres. Recortadas e redimensionadas; fotos CC BY-SA mantêm a mesma licença.') }}
      </p>
      <ul class="mt-5 grid gap-3 sm:grid-cols-2">
        <li v-for="[key, photo] in credits" :key="key" class="card flex gap-3 p-3">
          <img :src="photo.file.replace('.webp', '-640.webp')" alt="" width="96" height="60" loading="lazy" class="h-16 w-24 shrink-0 rounded-lg object-cover">
          <p class="min-w-0 text-sm">
            <a :href="photo.source" target="_blank" rel="noopener noreferrer" class="block truncate font-bold text-brand hover:underline">{{ photo.title }}</a>
            <span class="block truncate text-muted">{{ photo.author }}</span>
            <a v-if="photo.license_url" :href="photo.license_url" target="_blank" rel="noopener noreferrer" class="text-xs font-semibold text-muted hover:underline">{{ photo.license }}</a>
            <span v-else class="text-xs font-semibold text-muted">{{ photo.license }}</span>
          </p>
        </li>
      </ul>
    </section>
  </div>
</template>
