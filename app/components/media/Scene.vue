<script setup lang="ts">
/**
 * Ilustrações vetoriais usadas no lugar de fotos quando a fonte não fornece imagem.
 * São decorativas (aria-hidden) e não representam o local real da oferta.
 */
import type { SceneVariant } from '~/design/media'

withDefaults(defineProps<{ variant?: SceneVariant }>(), { variant: 'city' })
const uid = useId()
</script>

<template>
  <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" class="block size-full" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="`${uid}-sky`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3c8fe6" />
        <stop offset="1" stop-color="#bfe3ff" />
      </linearGradient>
      <linearGradient :id="`${uid}-sea`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2aa7d6" />
        <stop offset="1" stop-color="#0d5f9e" />
      </linearGradient>
      <linearGradient :id="`${uid}-warm`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffe2b8" />
        <stop offset="1" stop-color="#f5b57a" />
      </linearGradient>
      <linearGradient :id="`${uid}-pool`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#5fe0f0" />
        <stop offset="1" stop-color="#1aa3c9" />
      </linearGradient>
    </defs>

    <!-- Cidade litorânea: casario colonial, igreja de duas torres, mar e coqueiros -->
    <g v-if="variant === 'city'">
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <circle cx="320" cy="48" r="22" fill="#fff3c4" opacity=".9" />
      <path d="M0 150 C60 130 120 140 170 132 L170 240 L0 240Z" fill="#4f9a6a" opacity=".55" />
      <rect y="150" width="400" height="90" :fill="`url(#${uid}-sea)`" />
      <path d="M30 175h50M110 190h40M60 205h60" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" />
      <path d="M88 168l14-12 14 12z" fill="#ffffff" /><rect x="100" y="146" width="2" height="12" fill="#ffffff" />
      <!-- igreja -->
      <g transform="translate(188 64)">
        <rect x="0" y="40" width="70" height="86" fill="#f4ede2" />
        <rect x="-4" y="6" width="20" height="120" fill="#efe6d8" /><rect x="54" y="6" width="20" height="120" fill="#efe6d8" />
        <path d="M-4 6 6-14 16 6z M54 6 64-14 74 6z" fill="#c9883f" />
        <path d="M0 40 35 18 70 40z" fill="#e7dcca" />
        <rect x="28" y="82" width="14" height="44" rx="7" fill="#7a5a3a" />
        <rect x="2" y="30" width="8" height="12" rx="4" fill="#7a5a3a" /><rect x="60" y="30" width="8" height="12" rx="4" fill="#7a5a3a" />
      </g>
      <!-- casario -->
      <g>
        <rect x="270" y="96" width="44" height="94" fill="#f2c443" /><rect x="314" y="84" width="46" height="106" fill="#ef8aa0" />
        <rect x="360" y="100" width="40" height="90" fill="#7ab8e6" /><rect x="236" y="120" width="34" height="70" fill="#f39a4a" />
        <path d="M268 96h48l-6-10h-36z M312 84h50l-6-10h-38z M358 100h44l-6-10h-32z" fill="#c55b3c" />
        <g fill="#ffffff" opacity=".9">
          <rect x="280" y="110" width="9" height="16" rx="4.5" /><rect x="296" y="110" width="9" height="16" rx="4.5" />
          <rect x="325" y="100" width="9" height="16" rx="4.5" /><rect x="341" y="100" width="9" height="16" rx="4.5" />
          <rect x="370" y="114" width="9" height="16" rx="4.5" /><rect x="244" y="132" width="8" height="14" rx="4" />
          <rect x="280" y="140" width="9" height="16" rx="4.5" /><rect x="325" y="132" width="9" height="16" rx="4.5" />
        </g>
      </g>
      <!-- coqueiros -->
      <g fill="#2f7d4a">
        <path d="M40 240 C44 200 40 170 52 140" stroke="#7a5a3a" stroke-width="6" fill="none" />
        <path d="M52 140c-20-10-34-4-40 6 14-8 26-6 40-6zm0 0c18-14 34-12 42-4-14-4-28-2-42 4zm0 0c-6-18 0-30 10-34-8 10-10 22-10 34zm0 0c14 0 28 8 32 20-12-10-22-14-32-20z" />
        <path d="M150 240 C152 214 150 196 158 176" stroke="#7a5a3a" stroke-width="5" fill="none" />
        <path d="M158 176c-16-8-28-2-32 6 12-6 22-5 32-6zm0 0c14-10 28-8 34-2-12-3-22-1-34 2zm0 0c-4-14 2-24 10-28-6 8-8 18-10 28z" />
      </g>
    </g>

    <!-- Farol à beira-mar -->
    <g v-else-if="variant === 'lighthouse'">
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <rect y="160" width="400" height="80" :fill="`url(#${uid}-sea)`" />
      <path d="M180 170 h220 v70 h-220z" fill="#cbb89a" />
      <path d="M200 170 l20-22 h150 l20 22z" fill="#e6d7bc" />
      <g transform="translate(290 50)">
        <path d="M-12 98 -8 10h16l4 88z" fill="#ffffff" />
        <path d="M-10.5 70-9 52h18l1.5 18z M-9.2 34-8.6 22h17.2l.6 12z" fill="#1f2a44" />
        <rect x="-11" y="-6" width="22" height="16" rx="3" fill="#ffd66b" />
        <path d="M-14-6h28l-14-14z" fill="#1f2a44" />
      </g>
      <path d="M20 190h60M90 210h50M30 225h40" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" />
    </g>

    <!-- Hotel com piscina -->
    <g v-else-if="variant === 'hotel'">
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <rect x="150" y="30" width="200" height="150" fill="#f4f6f9" />
      <g fill="#9cc9ea">
        <rect v-for="(y, i) in [44, 76, 108, 140]" :key="i" x="162" :y="y" width="176" height="18" />
      </g>
      <g stroke="#ffffff" stroke-width="3">
        <path v-for="(y, i) in [62, 94, 126, 158]" :key="i" :d="`M150 ${y}h200`" />
      </g>
      <rect y="180" width="400" height="60" fill="#e8dcc6" />
      <rect x="40" y="190" width="300" height="38" rx="10" :fill="`url(#${uid}-pool)`" />
      <path d="M70 206h40M150 214h50M240 204h40" stroke="#ffffff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" />
      <g fill="#2f7d4a"><path d="M40 190 C42 160 38 140 48 116" stroke="#7a5a3a" stroke-width="5" fill="none" /><path d="M48 116c-16-8-28-2-32 6 12-6 22-5 32-6zm0 0c14-10 28-8 34-2-12-3-22-1-34 2zm0 0c-4-14 2-24 10-28-6 8-8 18-10 28z" /></g>
    </g>

    <!-- Pousada colonial -->
    <g v-else-if="variant === 'pousada'">
      <rect width="400" height="240" :fill="`url(#${uid}-warm)`" />
      <rect x="60" y="60" width="280" height="150" fill="#f6d77a" />
      <path d="M50 60h300l-20-26H70z" fill="#c55b3c" />
      <g fill="#2f6d8a"><rect v-for="x in [90, 150, 210, 270]" :key="x" :x="x" y="86" width="30" height="40" rx="15" /></g>
      <rect x="180" y="146" width="40" height="64" rx="20" fill="#7a5a3a" />
      <rect y="210" width="400" height="30" fill="#d9c3a0" />
      <g fill="#3f8f56"><circle cx="40" cy="190" r="24" /><circle cx="360" cy="196" r="20" /></g>
      <g fill="#ef6f8e"><circle cx="34" cy="182" r="4" /><circle cx="48" cy="194" r="4" /><circle cx="356" cy="188" r="4" /></g>
    </g>

    <!-- Comida (prato típico) -->
    <g v-else-if="variant === 'food'">
      <rect width="400" height="240" fill="#8a4a2a" />
      <circle cx="200" cy="130" r="96" fill="#5a2f1a" />
      <circle cx="200" cy="130" r="80" fill="#e9772a" />
      <g fill="#ffd27a"><circle cx="170" cy="110" r="12" /><circle cx="226" cy="150" r="14" /><circle cx="214" cy="100" r="9" /></g>
      <g fill="#3f9a4f"><path d="M150 150q10-14 22-4-12 8-22 4z M240 112q10-14 22-4-12 8-22 4z" /></g>
      <g fill="#ffffff" opacity=".9"><circle cx="190" cy="160" r="6" /><circle cx="245" cy="132" r="5" /></g>
    </g>

    <!-- Atração (praça histórica) -->
    <g v-else-if="variant === 'attraction'">
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <rect y="190" width="400" height="50" fill="#d9c3a0" />
      <g transform="translate(140 60)">
        <rect x="0" y="40" width="120" height="90" fill="#f4ede2" />
        <path d="M0 40 60 6 120 40z" fill="#e7dcca" />
        <rect x="48" y="80" width="24" height="50" rx="12" fill="#7a5a3a" />
        <g fill="#7a5a3a"><rect x="16" y="60" width="12" height="20" rx="6" /><rect x="92" y="60" width="12" height="20" rx="6" /></g>
      </g>
      <rect x="20" y="120" width="100" height="70" fill="#7ab8e6" /><rect x="280" y="110" width="100" height="80" fill="#f2c443" />
      <g fill="#ffffff" opacity=".9"><rect x="40" y="136" width="12" height="20" rx="6" /><rect x="80" y="136" width="12" height="20" rx="6" /><rect x="300" y="126" width="12" height="20" rx="6" /><rect x="344" y="126" width="12" height="20" rx="6" /></g>
    </g>

    <!-- Voo: asa sobre as nuvens -->
    <g v-else-if="variant === 'flight'">
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <g fill="#ffffff"><ellipse cx="80" cy="200" rx="110" ry="34" /><ellipse cx="300" cy="214" rx="140" ry="36" /><ellipse cx="200" cy="230" rx="200" ry="24" /></g>
      <path d="M40 150 L330 70 L360 76 L120 168z" fill="#eef3fa" />
      <path d="M330 70 L352 34 L366 38 L360 76z" fill="#1a5fd0" />
      <path d="M120 168 L360 76 L364 84 L130 176z" fill="#b9c6d8" />
    </g>

    <!-- Ônibus na estrada -->
    <g v-else>
      <rect width="400" height="240" :fill="`url(#${uid}-sky)`" />
      <path d="M0 160 C100 140 300 150 400 135 V240 H0z" fill="#5aa36d" />
      <rect y="186" width="400" height="54" fill="#4b5563" />
      <path d="M20 214h50M110 214h50M200 214h50M290 214h50" stroke="#ffffff" stroke-width="4" />
      <g transform="translate(90 100)">
        <rect width="220" height="92" rx="16" fill="#ffffff" />
        <rect y="58" width="220" height="14" fill="#1a5fd0" />
        <g fill="#2a3b55"><rect v-for="x in [16, 64, 112, 160]" :key="x" :x="x" y="14" width="40" height="30" rx="6" /></g>
        <g fill="#1f2a44"><circle cx="46" cy="92" r="14" /><circle cx="176" cy="92" r="14" /></g>
        <g fill="#c9d2df"><circle cx="46" cy="92" r="6" /><circle cx="176" cy="92" r="6" /></g>
      </g>
    </g>
  </svg>
</template>
