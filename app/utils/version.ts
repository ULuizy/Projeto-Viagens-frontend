export interface NativeBuild {
  version: string
  build: string
}

/**
 * Texto da versão exibido no Perfil. No navegador há só a versão do código; no app instalado, a versão e o número de
 * build nativos (loja) e a da interface em uso, que muda com as atualizações remotas sem trocar o app.
 */
export function describeVersion(web: string, native: NativeBuild | null): string {
  return native ? `Versão ${native.version} (build ${native.build}) · interface ${web}` : `Versão ${web}`
}
