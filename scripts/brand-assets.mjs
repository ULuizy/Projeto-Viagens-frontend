/**
 * Gera os arquivos de marca a partir do logotipo oficial (fonte única), para web (PWA) e apps nativos.
 *
 *   resources/brand/logo-master.png   ← logotipo oficial (PNG com fundo transparente)
 *   node scripts/brand-assets.mjs     → public/brand/*, public/*.png, resources/*.png
 *   npx capacitor-assets generate --assetPath resources
 *                                     → ícones e splash em todos os tamanhos de Android e iOS
 *
 * (`npm run assets:brand` executa os dois.) Para trocar a marca, substitua o logo-master.png e rode de novo.
 *
 * Variantes geradas:
 * - logo / logo-on-dark: logotipo completo para fundo claro e para fundo escuro (o "Trip" azul-marinho e o avião
 *   viram brancos; o pin, o sol, as montanhas e o rastro verde-água mantêm as cores);
 * - mark / mark-on-dark: só o símbolo (pin + avião + rastro), para ícones, favicon e espaços pequenos.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const NAVY = '#0b2b5c'
const NAVY_DARK = '#07172f'
const MASTER = 'resources/brand/logo-master.png'

const { data, info } = await sharp(MASTER).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: W, height: H } = info

/** Caixa que contém todos os pixels visíveis. */
function bounds(buffer) {
  let x0 = W, y0 = H, x1 = 0, y1 = 0
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (buffer[(y * W + x) * 4 + 3] > 8) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y)
      }
    }
  }
  return { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }
}

// O texto começa depois do pin (≈ 29% da largura) e abaixo do avião (≈ 38% da altura).
const TEXT_X = Math.round(W * 0.29)
const TEXT_Y = Math.round(H * 0.38)
const MARK_X = Math.round(W * 0.302) // o rastro do avião avança até aqui; o "T" começa logo depois

/** Variante para fundo escuro: no texto e no avião (à direita do pin), tons azul-marinho viram branco. */
function onDark(buffer) {
  const out = Buffer.from(buffer)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      if (x < TEXT_X || out[i + 3] === 0) continue
      const dark = out[i] + out[i + 1] + out[i + 2] < 330 && out[i + 2] > out[i] // azul-marinho; o verde-água fica
      if (dark) { out[i] = out[i + 1] = out[i + 2] = 255 }
    }
  }
  return out
}

/** Símbolo: pin, avião e rastro, sem o texto. */
function markOnly(buffer) {
  const out = Buffer.from(buffer)
  for (let y = TEXT_Y; y < H; y++) {
    for (let x = MARK_X; x < W; x++) out[(y * W + x) * 4 + 3] = 0
  }
  return out
}

const raw = (buffer) => sharp(buffer, { raw: { width: W, height: H, channels: 4 } })
const markBuffer = markOnly(data)
const variants = {
  logo: { buffer: data, box: bounds(data) },
  'logo-on-dark': { buffer: onDark(data), box: bounds(data) },
  mark: { buffer: markBuffer, box: bounds(markBuffer) },
  'mark-on-dark': { buffer: onDark(markBuffer), box: bounds(markBuffer) },
}

/** Variante recortada ao conteúdo e, opcionalmente, redimensionada. */
function render(name, resize) {
  const { buffer, box } = variants[name]
  const image = raw(buffer).extract(box)
  return resize ? image.resize(resize) : image
}

async function save(image, path) {
  await image.png({ compressionLevel: 9 }).toFile(path)
  console.log('✓', path)
}

/** Símbolo centralizado em um quadrado; `scale` = fração do lado ocupada pelo símbolo. */
async function square(name, size, scale, background) {
  const inner = Math.round(size * scale)
  const mark = await render(name, { width: inner, height: inner, fit: 'inside' }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background } }).composite([{ input: mark, gravity: 'center' }])
}

const WHITE = { r: 255, g: 255, b: 255, alpha: 1 }
const NONE = { r: 0, g: 0, b: 0, alpha: 0 }
const hex = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), alpha: 1 })

await mkdir('resources', { recursive: true })
await mkdir('public/brand', { recursive: true })

// Logotipos da interface (WebP leve; resolução para 3x a maior altura usada, de 56 px)
for (const name of Object.keys(variants)) {
  await render(name, { width: name.startsWith('logo') ? 720 : 256, fit: 'inside' })
    .webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(`public/brand/${name}.webp`)
  console.log('✓', `public/brand/${name}.webp`)
}

// Web / PWA
await save(await square('mark', 64, 1, NONE), 'public/favicon.png')
await save(await square('mark', 180, 0.72, WHITE), 'public/apple-touch-icon.png')
await save(await square('mark', 192, 0.74, WHITE), 'public/icon-192.png')
await save(await square('mark', 512, 0.74, WHITE), 'public/icon-512.png')
await save(await square('mark', 512, 0.56, WHITE), 'public/icon-maskable-512.png') // área segura de 80%

await writeFile('public/manifest.webmanifest', `${JSON.stringify({
  name: 'TripRoteiro',
  short_name: 'TripRoteiro',
  description: 'Compare opções e monte um roteiro dentro do seu orçamento.',
  lang: 'pt-BR',
  start_url: '/inicio',
  display: 'standalone',
  background_color: '#ffffff',
  theme_color: NAVY,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2)}\n`)
console.log('✓ public/manifest.webmanifest')

// Apps nativos (Capacitor): ícone sem transparência, adaptativo do Android e splash
await save(await square('mark', 1024, 0.74, WHITE), 'resources/icon-only.png')
await save(await square('mark', 1024, 0.5, NONE), 'resources/icon-foreground.png') // área segura de 66%
await save(sharp({ create: { width: 1024, height: 1024, channels: 4, background: WHITE } }), 'resources/icon-background.png')

/** Splash com o logotipo para fundo escuro, em ~52% da largura (a splash é recortada em várias proporções). */
async function splash(background) {
  const size = 2732
  const logo = await render('logo-on-dark', { width: Math.round(size * 0.52), fit: 'inside' }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background: hex(background) } })
    .composite([{ input: logo, gravity: 'center' }])
}
await save(await splash(NAVY), 'resources/splash.png')
await save(await splash(NAVY_DARK), 'resources/splash-dark.png')
