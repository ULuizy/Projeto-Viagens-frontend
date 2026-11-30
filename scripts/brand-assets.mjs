/**
 * Gera os arquivos de marca a partir de SVG (fonte única), para web (PWA) e apps nativos.
 *
 *   node scripts/brand-assets.mjs        → resources/*.png e public/*.png
 *   npx capacitor-assets generate --assetPath resources
 *                                         → ícones e splash em todos os tamanhos de Android e iOS
 *
 * (`npm run assets:brand` executa os dois.)
 */
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const BRAND = { from: '#0b2b5c', via: '#12408a', to: '#1a5fd0', planeFrom: '#3ee0a1', planeTo: '#1aa7d9', dark: '#07172f', name: 'TripRoteiro' }

const gradient = `
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${BRAND.from}"/>
    <stop offset="0.55" stop-color="${BRAND.via}"/>
    <stop offset="1" stop-color="${BRAND.to}"/>
  </linearGradient>
  <linearGradient id="plane" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${BRAND.planeFrom}"/>
    <stop offset="1" stop-color="${BRAND.planeTo}"/>
  </linearGradient>`

// Logotipo TripRoteiro: avião de papel verde-azulado com rastro curvo (mesmo desenho de components/brand/Logo.vue).
const mark = `
  <g transform="translate(64 64) scale(8)">
    <path d="M7 34c6-9 16-12 25-9" fill="none" stroke="url(#plane)" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M8 21 44 6 31 41l-7-13z" fill="url(#plane)"/>
    <path d="M24 28 44 6 20 24z" fill="#0f7c8f" opacity=".55"/>
  </g>`

const svg = (size, body, defs = gradient) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512"><defs>${defs}</defs>${body}</svg>`)

/** Ícone quadrado, sem transparência e sem cantos (as lojas aplicam a máscara). */
const iconOnly = svg(1024, `<rect width="512" height="512" fill="url(#bg)"/>${mark}`)
/** Android adaptativo: desenho reduzido para caber na área segura de 66%. */
const iconForeground = svg(1024, `<g transform="translate(76.8 76.8) scale(0.7)">${mark}</g>`)
const iconBackground = svg(1024, `<rect width="512" height="512" fill="url(#bg)"/>`)
/** Splash: fundo da marca e logo central pequeno (a splash é recortada em várias proporções). */
const splash = (background) => svg(2732, `
  <rect width="512" height="512" fill="${background}"/>
  <g transform="translate(196 196) scale(0.234)">
    <rect width="512" height="512" rx="116" fill="url(#bg)"/>${mark}
  </g>`)

async function png(buffer, path, size) {
  await sharp(buffer).resize(size, size).png({ compressionLevel: 9 }).toFile(path)
  console.log('✓', path)
}

await mkdir('resources', { recursive: true })
await png(iconOnly, 'resources/icon-only.png', 1024)
await png(iconForeground, 'resources/icon-foreground.png', 1024)
await png(iconBackground, 'resources/icon-background.png', 1024)
await png(splash(BRAND.from), 'resources/splash.png', 2732)
await png(splash(BRAND.dark), 'resources/splash-dark.png', 2732)

// Web / PWA
await png(iconOnly, 'public/apple-touch-icon.png', 180)
await png(svg(512, `<rect width="512" height="512" rx="116" fill="url(#bg)"/>${mark}`), 'public/icon-192.png', 192)
await png(svg(512, `<rect width="512" height="512" rx="116" fill="url(#bg)"/>${mark}`), 'public/icon-512.png', 512)
await png(svg(512, `<rect width="512" height="512" fill="url(#bg)"/><g transform="translate(51 51) scale(0.8)">${mark}</g>`), 'public/icon-maskable-512.png', 512)

await writeFile('public/manifest.webmanifest', `${JSON.stringify({
  name: BRAND.name,
  short_name: BRAND.name,
  description: 'Compare opções e monte um roteiro dentro do seu orçamento.',
  lang: 'pt-BR',
  start_url: '/inicio',
  display: 'standalone',
  background_color: '#f3f6fb',
  theme_color: BRAND.from,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2)}\n`)
console.log('✓ public/manifest.webmanifest')
