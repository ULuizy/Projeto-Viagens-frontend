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
   `.env.mobile` (não versionado; na primeira vez, copie de `.env.mobile.example`). O app instalado **não** acessa o `localhost` do seu computador.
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

## Atualizações remotas (Capgo)

> O app só aceita pacote com versão **maior** que a do código em uso (um APK novo não volta para um pacote antigo). Depois
> de gerar um APK com mudanças, publique também com `npm run release:app`. Para desfazer uma versão ruim, publique outra
> com número maior; trocar o canal para um pacote antigo não tem efeito.

Permite publicar uma nova versão **do frontend** (telas, textos, correções) sem gerar APK/IPA nem passar pela loja. O app instalado
consulta o Capgo, mostra o modal **"Nova versão disponível"** (*Atualizar agora* / *Atualizar mais tarde*), baixa o pacote e recarrega.

### Como funciona no app

| Peça | Onde |
|---|---|
| Plugin `@capgo/capacitor-updater` em modo manual (`autoUpdate: 'off'`: nada é aplicado sem o usuário aceitar) | `capacitor.config.ts` |
| `notifyAppReady()` na abertura (evita o rollback automático) e verificação 4 s depois, e ao voltar ao app (no máximo a cada 30 min) | `app/plugins/00.updater.client.ts` |
| Consulta, download com progresso e aplicação | `app/services/updater/capgo.ts` |
| Estado e regras ("mais tarde" não pergunta de novo da mesma versão por 4 h; versão mais nova pergunta logo) | `app/stores/updater.ts`, `app/utils/updatePolicy.ts` |
| Modal (mesmo painel e botões dos demais diálogos, claro/escuro) | `app/components/layout/UpdatePrompt.vue` |

- **Sessão e dados preservados:** o refresh token fica no Keychain/Keystore, e preferências e rascunhos no armazenamento do WebView, que
  é o mesmo antes e depois da troca. Com `keepUrlPathAfterReload` o usuário volta à tela em que estava.
- **Rollback automático:** se o pacote novo não chamar `notifyAppReady()` em 15 s (tela branca, erro fatal), o plugin volta ao pacote
  anterior sozinho e marca o novo como falho.
- **Só o frontend:** o pacote é o `.output/public`. Mudou plugin nativo, permissão, ícone, splash ou `capacitor.config.ts`? Precisa de
  novo APK/IPA (`npm run cap:android`), e as versões antigas do app não devem receber esse pacote (veja "Quando muda o nativo").
- **Canal `production`:** é o canal padrão do Capgo, e os apps instalados o consultam sem configuração extra.

### Configuração única (manual)

1. Crie a conta em [capgo.app](https://capgo.app) e copie a **API key** (Dashboard → API keys, com permissão de upload).
2. Entre no CLI e registre o app (o `appId` precisa ser o de `capacitor.config.ts`, hoje `br.com.planejadorviagens.app`):
   ```powershell
   npx @capgo/cli@latest login <API_KEY>
   npx @capgo/cli@latest app add br.com.planejadorviagens.app
   ```
   O `npx @capgo/cli@latest init` faz as duas coisas de forma guiada e cria o canal `production`.
3. No painel, em **Channels → production**, confira: canal **padrão/público** ligado e *Disable auto update* em **none** (ou
   `major`, se quiser bloquear saltos de versão maior).
4. **Gere e instale um APK/IPA novo uma vez** (o plugin já foi sincronizado em `android/` e `ios/`, mas o app instalado antes não o tem):
   ```powershell
   npm run cap:android      # build + cap sync + abre o Android Studio; gere o APK/AAB de lá
   ```
   No iOS: `npm run cap:ios` em um Mac. Só **depois** desse app instalado é que as atualizações remotas chegam.

### Publicar uma atualização

```powershell
# Recomendado: `npm run release:app` consulta o Capgo, sobe a versão, gera e envia (use `-- --dry-run` para só ver o número).
# Manualmente:
npm version patch --no-git-tag-version   # sobe a versão do package.json (1.0.0 -> 1.0.1); cada upload exige uma versão nova
npx nuxt generate
npx @capgo/cli@latest bundle upload --channel=production
```

- `npx nuxt generate` gera o pacote **do app** (alvo nativo, API de `.env.mobile`) em `.output/public`. O site web continua usando `npm run build`.
- O CLI lê o `webDir` do `capacitor.config.ts` e a versão do `package.json`. Opcional: `--auto-bump` sobe a versão sozinho;
  `--delta` envia só os arquivos alterados (downloads menores).
- A versão `1.0.0` é a que já vem dentro do app (`versionName` do Android). A primeira atualização deve ser `1.0.1` ou maior.

### Como testar

1. **Instale o app** (APK de debug/release feito com o plugin) em um aparelho ou emulador com internet.
2. Abra o app uma vez (ele confirma o pacote embutido, `1.0.0`) e **faça uma mudança visível** no frontend (ex.: um texto da tela inicial).
3. Publique (bloco acima). Confira em **Dashboard → Bundles** que a versão `1.0.1` aparece no canal `production`.
4. **Feche o app** e abra de novo. Em ~4 s aparece o modal "Nova versão disponível". Toque em **Atualizar agora**: barra de
   progresso, reinício rápido, a mudança aparece **e você continua logado**.
5. **Mais tarde:** repita com `1.0.2` e toque em *Atualizar mais tarde*: o modal some e não volta ao reabrir o app nas próximas 4 h.
6. **Rollback:** publique de propósito um pacote que quebre antes de montar o app (ex.: erro no topo de um plugin `.client.ts`).
   Ele baixa, o app reinicia, não confirma e, em até 15 s, volta ao pacote anterior. (Depois remova o bug e publique outro.)
7. **Logs:** `adb logcat | findstr /i capgo` mostra a consulta e o download; o painel do Capgo, em *Devices* e *Logs*, mostra o aparelho.

### Quando muda o nativo

Ao adicionar ou atualizar um plugin do Capacitor, permissão ou ícone: gere novo APK/IPA e publique nas lojas. Para impedir que apps com o
nativo antigo recebam um pacote que depende do novo, envie com `--auto-min-update-version`
e, no painel, em **Channels → production → Disable auto update**, escolha *metadata*.

### Se o modal não aparecer

- No navegador ele **nunca** aparece (só no app nativo).
- Sem internet, ou se já estiver na versão mais nova, nada é exibido, de propósito (a verificação é silenciosa).
- Pacotes marcados como incompatíveis (`breaking`) são ignorados no app.
- Confira se a versão enviada é **maior e diferente** da instalada, e se o `appId` do Capgo é igual ao do app.

## Atualizar ícones e splash

Edite as cores e o desenho em `scripts/brand-assets.mjs` e rode `npm run assets:brand`. O comando regenera
`resources/`, os ícones do PWA em `public/` e todos os tamanhos para Android e iOS.
