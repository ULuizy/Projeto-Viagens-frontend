import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Testes de unidade da lógica pura (utils, serviços de API e composables sem auto-imports do Nuxt).
export default defineConfig({
  resolve: {
    alias: { '~': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
