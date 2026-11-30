<script setup lang="ts">
import credits from '~/design/photo-credits.json'

definePageMeta({ topBar: 'solid' })
useSeoMeta({ title: 'Créditos das fotos', description: 'Autores e licenças das fotos usadas no app.' })
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-6">
    <header>
      <h1 class="font-display text-3xl font-extrabold">Créditos das fotos</h1>
      <p class="mt-1 text-muted">
        Fotos do <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" class="font-semibold text-brand underline">Wikimedia Commons</a>,
        usadas conforme as licenças indicadas (redimensionadas e convertidas para WebP). Nas ofertas de demonstração, as fotos são
        apenas ilustrativas e não mostram o lugar ofertado.
      </p>
    </header>
    <ul class="grid gap-3 sm:grid-cols-2">
      <li v-for="(c, key) in credits" :key="key" class="card flex gap-3 overflow-hidden p-2.5">
        <img :src="c.file" alt="" loading="lazy" class="h-20 w-28 shrink-0 rounded-lg object-cover">
        <div class="min-w-0 text-sm">
          <p class="truncate font-bold" :title="c.title">{{ c.title }}</p>
          <p class="truncate text-muted">Autor: {{ c.author || 'Desconhecido' }}</p>
          <p>
            <a v-if="c.license_url" :href="c.license_url" target="_blank" rel="noopener noreferrer" class="font-semibold text-brand underline">{{ c.license }}</a>
            <span v-else class="font-semibold">{{ c.license }}</span>
            · <a :href="c.source" target="_blank" rel="noopener noreferrer" class="text-brand underline">fonte</a>
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>
