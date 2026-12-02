/**
 * Publica uma atualização remota do app (Capgo), sempre com a versão correta:
 * 1. consulta as versões já publicadas; 2. sobe o package.json para a seguinte; 3. gera o pacote (a versão vai dentro
 * dele e aparece no Perfil); 4. envia ao canal `production`.
 *
 * Uso: npm run release:app              publica
 *      npm run release:app -- --dry-run só mostra a próxima versão
 */
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { nextVersion, publishedVersions } from './next-version.mjs'

const CAPGO = 'npx --yes @capgo/cli@latest'
const APP_ID = readFileSync('capacitor.config.ts', 'utf8').match(/appId:\s*'([^']+)'/)?.[1]
const run = command => execSync(command, { stdio: 'inherit' })

const list = execSync(`${CAPGO} bundle list ${APP_ID}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
const published = publishedVersions(list)
if (!published.length) {
  console.error('Não foi possível ler as versões publicadas no Capgo; nada foi alterado.\n', list)
  process.exit(1)
}
const local = JSON.parse(readFileSync('package.json', 'utf8')).version
const version = nextVersion(local, published)
console.log(`\nLocal: ${local} · Capgo: ${published.join(', ')} · próxima: ${version}\n`)

if (!process.argv.includes('--dry-run')) {
  run(`npm version ${version} --no-git-tag-version`)
  run('npx nuxt generate')
  const api = readFileSync('.output/public/index.html', 'utf8').match(/apiBase:"([^"]*)"/)?.[1]
  console.log(`\nO pacote ${version} usa a API: ${api}\n`)
  run(`${CAPGO} bundle upload --channel=production --bundle=${version}`)
}
