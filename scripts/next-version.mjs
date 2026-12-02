/** Cálculo da próxima versão de um pacote de atualização remota (usado por `release-app.mjs`). */

/** Versões `x.y.z` das linhas da tabela de `capgo bundle list` (ignora datas, a versão do CLI e as cores do terminal). */
export function publishedVersions(listOutput) {
  const plain = listOutput.replace(/\u001B\[[0-9;]*m/g, '')
  return [...plain.matchAll(/│\s+(\d+\.\d+\.\d+)\s+│/g)].map(match => match[1])
}

export function compareVersions(a, b) {
  const [x, y] = [a, b].map(v => v.split('.').map(Number))
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

/** Um "patch" acima da maior versão entre a local e as já publicadas. */
export function nextVersion(local, published) {
  const [major, minor, patch] = [local, ...published].sort(compareVersions).at(-1).split('.').map(Number)
  return `${major}.${minor}.${patch + 1}`
}
