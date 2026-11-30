# Publicação nas lojas (Google Play e App Store)

O app Android/iOS é gerado com **Capacitor 8** a partir do mesmo código Nuxt. Os projetos nativos ficam em
`android/` e `ios/` e devem ser versionados no Git.

## O que já está pronto

| Item | Situação |
|---|---|
| Projetos nativos Android (`android/`) e iOS (`ios/`) | ✅ criados e sincronizados |
| Ícones (74 Android, adaptativos) e splash claro/escuro | ✅ gerados de `resources/` (`npm run assets:brand`) |
| Login seguro no app (refresh token no Keychain/Keystore, nunca em localStorage) | ✅ |
| Exclusão de conta dentro do app (exigência da Apple e do Google) | ✅ Conta → Excluir conta |
| Páginas de **Política de privacidade** e **Termos de uso** | ⚠️ prontas como **modelo**: preencha os campos marcados e revise com um advogado |
| Áreas seguras (notch, barra de gestos), botão "voltar" do Android, retorno tátil | ✅ |
| Sem permissões sensíveis (câmera, localização, contatos) | ✅ nenhuma solicitada |
| `targetSdk` Android 36 (exigência atual da Google Play) | ✅ |
| iOS: criptografia só HTTPS padrão (`ITSAppUsesNonExemptEncryption = false`) | ✅ |
| Android: backup automático desativado (sessão fica só no aparelho) | ✅ |

## Antes da primeira publicação (decisões suas)

1. **Identificador do app:** troque `appId` em `capacitor.config.ts` (hoje `br.com.planejadorviagens.app`) pelo domínio
   da sua empresa. **Depois de publicado, nunca mais pode mudar.** Atualize também `applicationId` em
   `android/app/build.gradle` e o *Bundle Identifier* no Xcode.
2. **Nome do app:** `appName` em `capacitor.config.ts` (até 30 caracteres na Google Play).
3. **API em produção com HTTPS:** publique o `travel-backend` (ex.: `https://api.seudominio.com.br`) e ajuste
   `.env.mobile`. O app instalado **não** acessa o `localhost` do seu computador.
4. **CORS do backend:** `CORS_ALLOWED_ORIGINS` deve incluir `https://localhost` (Android) e `capacitor://localhost`
   (iOS). Isso já é o padrão do `.env.example`.
5. **Textos legais:** publique `/privacidade` e `/termos` no seu domínio. As lojas pedem a URL da política de privacidade.
6. **Contas de desenvolvedor:** Google Play Console (taxa única de US$ 25) e Apple Developer Program (US$ 99/ano).

## Gerar e testar

```bash
npm run build:mobile     # build estático do app (usa .env.mobile)
npx cap sync             # copia o build e plugins para android/ e ios/
npx cap open android     # abre no Android Studio
npx cap open ios         # abre no Xcode (somente macOS)
```

Atalhos: `npm run cap:android` e `npm run cap:ios` fazem os três passos.

Para testar no aparelho com a API local durante o desenvolvimento, use *live reload*:
`npx cap run android --live-reload --host <IP-do-seu-PC> --port 3010`. Nesse caso, a API precisa estar acessível na
rede local e em `CORS_ALLOWED_ORIGINS`.

### Requisitos das ferramentas

- **Android:** Android Studio (com JDK 21 embutido) e Android SDK 36.
- **iOS:** macOS com Xcode 26 ou superior. Não é possível gerar o app de iPhone no Windows; use um Mac ou um serviço
  de build na nuvem (ex.: Ionic Appflow, Codemagic, GitHub Actions com runner macOS).

## Google Play

1. **Assinatura:** no Android Studio, use *Build → Generate Signed Bundle* e crie uma *upload key* (`.jks`). Guarde-a
   fora do Git (o `.gitignore` já bloqueia `*.jks`/`*.keystore`) e faça backup seguro. Ative o *Play App Signing*.
2. **Versão:** a cada envio, aumente `versionCode` (inteiro) e `versionName` em `android/app/build.gradle`.
3. Gere o **Android App Bundle (.aab)** em modo *release*.
4. **Play Console:**
   - Ficha da loja: nome, descrição curta e completa, ícone 512×512 (`public/icon-512.png`), imagem de destaque
     1024×500 e capturas de tela do celular (mínimo 2).
   - **Segurança dos dados:** declare coleta de *nome de usuário e e-mail* (gestão da conta), *dados de viagem*
     (funcionalidade do app), criptografia em trânsito e opção de exclusão da conta. Sem compartilhamento para
     publicidade e sem rastreamento.
   - Classificação de conteúdo (questionário), público-alvo (18+ ou livre, conforme a sua escolha) e URL da
     política de privacidade.
   - **Acesso para revisão:** informe um usuário e senha de teste.
5. Publique primeiro em **teste interno ou fechado**. Contas pessoais novas precisam de um período de teste fechado
   com testadores antes da produção.

## App Store (iOS)

1. No Xcode: ajuste o *Bundle Identifier* e o *Team* (assinatura automática), a versão (*Version*) e o número de
   build (*Build*), que deve aumentar a cada envio.
2. *Product → Archive* → *Distribute App* → App Store Connect.
3. **App Store Connect:**
   - Capturas de tela de iPhone 6,9" (obrigatório) e, se desejar, iPad.
   - **Privacidade do app:** dados coletados = *Informações de contato (e-mail)*, *Identificadores (ID de usuário)* e
     *Conteúdo do usuário (viagens)*, vinculados ao usuário, usados para *funcionalidade do app*, **sem rastreamento**.
   - URL da política de privacidade e de suporte.
   - **Informações para a revisão:** conta de teste (usuário e senha) e uma nota explicando que preços marcados como
     "Demonstração" são fictícios enquanto não houver fornecedores reais integrados.
4. Teste antes com o **TestFlight**.

### Dica para a aprovação da Apple (diretriz 4.2: funcionalidade mínima)

A Apple recusa apps que são "apenas um site empacotado". Este app já tem comportamento nativo: barra de abas,
retorno tátil, botão voltar, splash, sessão no Keychain e telas adaptadas ao toque. Para fortalecer a revisão,
o ideal é publicar já com **fornecedores reais de preços** configurados no backend. Uma evolução natural seria
**notificações** (ex.: lembrete da viagem).

## Atualizar ícones e splash

Edite as cores e o desenho em `scripts/brand-assets.mjs` e rode `npm run assets:brand`. O comando regenera
`resources/`, os ícones do PWA em `public/` e todos os tamanhos para Android e iOS.
