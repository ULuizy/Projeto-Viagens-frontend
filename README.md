# TripRoteiro — Frontend (`travel-frontend`)

Interface em **Nuxt 4 + Vue 3 + TypeScript + Tailwind CSS + Pinia**, que consome a API REST do
[`travel-backend`](../travel-backend). Um mesmo código gera dois alvos:

- **Web:** a página inicial e as páginas legais usam SSR/SEO. As áreas privadas são renderizadas no navegador e não
  são indexadas. Também pode ser instalada como PWA.
- **App Android e iOS:** SPA estática empacotada com **Capacitor 8**. Veja [PUBLICACAO.md](PUBLICACAO.md) para gerar
  e publicar nas lojas.

## Regiões, idiomas e moeda

O ícone de localização no topo abre a escolha da região (`components/layout/RegionButton.vue`), guardada no cookie
`region`: `BR` (pt-BR, R$), `US` (inglês, US$) e `EU` (espanhol, €). Ela define o idioma e a moeda dos planos e da página do
Stripe. Preços de viagem continuam em reais.

- Textos: `import { t } from '~/i18n'` e `t('Texto em português', { parametro })`; traduções em `app/i18n/en.ts` e `es.ts`.
  `npm test` falha se algum texto marcado ficar sem tradução. Constante de módulo: use getter (`get label() { return t('…') }`).
- Leve no servidor: o plugin `plugins/01.region.client.ts` aplica o idioma só no navegador/app (páginas SSR saem em
  português e mudam após carregar; buscadores veem português). Dicionários carregados sob demanda.
- Nova região: acrescente em `REGIONS` (`app/i18n/index.ts`); idioma novo precisa de um dicionário e do carregador.
- Continuam em português: termos, privacidade e textos vindos da API (erros, notificações, e-mails, dados de fornecedores).
- As traduções ainda não passaram por revisão de um falante nativo.

## Requisitos

- Node.js 22.22+ ou 24.15+ (testado com 24.17)
- Backend rodando e acessível. Por padrão: `http://localhost:8010/api/v1`
- Para os apps: Android Studio (Android) e macOS com Xcode (iOS)

## Configuração

```bash
cp .env.example .env
npm install
```

| Variável | Descrição | Padrão |
|---|---|---|
| `NUXT_PUBLIC_API_BASE` | URL da API do backend, incluindo `/api/v1` | `http://localhost:8010/api/v1` |
| `NUXT_PUBLIC_SITE_URL` | URL pública deste frontend (SEO e link canônico) | `http://localhost:3010` |
| `NUXT_PUBLIC_GOOGLE_MAPS_KEY` | Chave de **navegador** da Maps JavaScript API (opcional). Sem ela, o mapa usa Leaflet/OpenStreetMap | vazio |
| `NUXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | Map ID do Google (necessário para os marcadores avançados). `DEMO_MAP_ID` serve para testes | `DEMO_MAP_ID` |

A origem do frontend precisa estar em `CORS_ALLOWED_ORIGINS` no `.env` do backend (o padrão já inclui
`http://localhost:3010` e as origens do app nativo). O build do app usa `.env.mobile`, que deve apontar para a
**API pública em HTTPS**.

`.env` e `.env.mobile` **não são versionados** (o repositório é público): copie de `.env.example` e
`.env.mobile.example`. Não coloque endereços de túnel, chaves ou outros dados seus nos arquivos de exemplo.

## Comandos

```bash
npm run dev             # desenvolvimento em http://localhost:3010
npm run build           # build web de produção (.output/)
npm run preview         # serve o build localmente
npm run typecheck       # checagem de tipos (TypeScript strict)
npm test                # testes de unidade (Vitest)
npm run generate:types  # regenera app/types/api.d.ts a partir do OpenAPI do backend em execução

npm run build:mobile    # build estático do app (Capacitor), com .env.mobile
npm run cap:android     # build + sync + abre no Android Studio
npm run cap:ios         # build + sync + abre no Xcode (macOS)
npm run assets:brand    # regenera ícones, splash e PWA a partir de scripts/brand-assets.mjs
```

Para gerar os tipos a partir de um arquivo, sem o backend rodando:
`npx openapi-typescript ../travel-backend/openapi.yaml -o app/types/api.d.ts`.

### Docker (web)

```bash
docker build -t travel-frontend .
docker run -p 3010:3010 -e NUXT_PUBLIC_API_BASE=http://localhost:8010/api/v1 travel-frontend
```

As variáveis `NUXT_PUBLIC_*` são lidas em tempo de execução, então a mesma imagem serve para qualquer ambiente.

## Design system (identidade TripRoteiro)

Fiel aos modelos de referência (painel desktop e as três telas do app). Tudo o que define a aparência fica centralizado:

| Onde | O quê |
|---|---|
| `app/assets/css/tokens.css` | Cores (marinho, azul royal, verde de ação, laranja, lilás e neutros), fontes, raios e sombras, nos temas claro e escuro |
| `app/design/brand.ts` | Nome, logotipo (palavras), slogan e descrição |
| `app/design/categories.ts` | Ícone e cor de cada categoria e cores dos dias do roteiro |
| `app/design/navigation.ts` | Menus (topo do desktop e barra inferior do app) |
| `app/design/media.ts` | Regras de fotos: do fornecedor, ilustrativas ou ilustração vetorial |
| `app/design/destinations.ts` | Destinos da página Explorar |
| `app/design/photo-credits.json` | Autor e licença de cada foto (exibidos em `/creditos`) |

- **Tokens semânticos:** os componentes usam só nomes como `bg-surface`, `text-fg`, `bg-brand`, `bg-go` (verde) e
  `bg-accent-soft`. O **tema claro é o padrão**; o botão de sol/lua no topo (`components/layout/ThemeToggle.vue`,
  `composables/useTheme.ts`) alterna para o escuro, que só troca os valores. A escolha fica no cookie `theme`
  (classe `.dark` no `<html>`, aplicada já no SSR, sem piscar).
- **Tipografia:** Nunito (títulos) e Inter (textos), empacotadas para funcionar offline no app.
- **Contraste WCAG AA** (≥ 4,5:1) verificado em todos os pares texto/fundo, nos dois temas, inclusive nas capas
  coloridas das viagens (cor derivada do destino).
- **Acessibilidade:** alvos de toque de 40–56 px, foco visível, rótulos em todos os campos e botões de ícone,
  controles nativos (rádios, checkboxes e `<dialog>`) com navegação por teclado e leitores de tela, link "pular
  para o conteúdo", `aria-live` em carregamentos e notificações, e respeito a "reduzir movimento".
- **Interação:** botões com efeito de toque, transições entre páginas, skeletons no carregamento, progresso
  animado da pesquisa, anel do orçamento, painéis deslizantes (bottom sheets) e retorno tátil no app.
- **Ícones:** Phosphor (`@phosphor-icons/vue`), centralizados em `app/icons/index.ts` com o peso de cada um
  (categorias preenchidas, setas e ações em contorno). Importe sempre de `~/icons`. **Layout:** ocupa toda a
  largura da tela; no computador, planejador, edição, perfil e login usam duas colunas. **Marca:** `components/brand/Logo.vue`, `public/brand/*` (logotipos), `public/favicon.png` e `scripts/brand-assets.mjs`
  (ícone, splash e PWA gerados a partir do mesmo desenho).

### Fotos

- Fotos do **Wikimedia Commons** com licenças livres para uso comercial (CC0, CC BY, CC BY-SA). Foram validadas,
  reconvertidas para WebP sem metadados e creditadas em `/creditos` e em `public/images/CREDITOS.md`.
- **Regras para não enganar o usuário:** a foto enviada pelo fornecedor (`image_url`) tem prioridade. Sem ela, entra
  uma foto genérica da categoria com o aviso **"Imagem ilustrativa"**. Fotos de pontos turísticos de uma cidade só
  aparecem em viagens para essa cidade; nos demais casos, o app usa uma ilustração vetorial.
- Para adicionar a foto de um destino, salve-a em `public/images/destinos/<chave>.webp` e registre-a em
  `DESTINATION_PHOTOS` e em `photo-credits.json`.

## Telas

| Rota | Tela (modelo) |
|---|---|
| `/` | Página pública com hero, busca e destinos (SSR/SEO) |
| `/inicio` | Início: busca para planejar, "Continue de onde parou" (a próxima viagem em um cartão, com etapas e um botão de próximo passo), outras viagens, "Inspire-se" com filtro por interesse e diferenciais. Não repete o painel da viagem |
| `/viagens/nova` | Planejador ("O que incluir no seu roteiro?" e "Montar roteiro") |
| `/viagens/[id]` | Tela completa da viagem: etapas (Pesquisar → Comparar → Roteiro) com o próximo passo e o painel de transporte, hospedagens, roteiro, custos, onde comer e passeios. Sem pesquisa, mostra o que será pesquisado em vez de blocos vazios |
| `/viagens/[id]/pesquisa` | "Opções para…": abas, ordenação, filtros e resumo do orçamento |
| `/roteiros/[id]` | "Seu roteiro": dias coloridos, mapa, custos, total e assistente de IA |
| `/explorar`, `/favoritos`, `/planos`, `/conta`, `/creditos` | Destinos, favoritos, planos, perfil e créditos |

## Estrutura

```text
app/
├── pages/              Rotas (index, entrar, cadastro, conta, privacidade, termos, viagens/…, roteiros/[id])
├── layouts/            Topo (web), barra de abas (celular/app), notificações e diálogo de confirmação
├── components/
│   ├── ui/             Botão, ícone, card, badge, alerta, campos, segmentado, contador, chips, painel (sheet),
│   │                   cabeçalho com gradiente, anel de progresso, estados de carregamento/erro/vazio
│   ├── account/        Cartão de login/cadastro e página legal
│   ├── trips/          Formulário, card e resumo de viagem
│   ├── search/         Status da pesquisa, abas, filtros, card de oferta, preço, "adicionar ao roteiro"
│   └── itineraries/    Dia (linha do tempo), item, edição, orçamento, alertas
├── composables/        useApi, useAction, useSearchPolling, useHaptics
├── services/
│   ├── api/            Cliente HTTP e um módulo por domínio (auth, trips, search, itineraries)
│   └── session/        Onde fica o refresh token (cookie na web; Keychain/Keystore no app)
├── stores/             Pinia: sessão (auth), notificações e diálogos
├── types/              api.d.ts (gerado do OpenAPI) e aliases em index.ts
├── middleware/         auth (rotas privadas) e guest (login/cadastro)
├── plugins/            Restauração da sessão; integração nativa (barras, botão voltar, splash)
├── utils/              Formatação pt-BR, rótulos, opções e cores por categoria, detecção de plataforma
└── assets/css/         Tailwind e tokens
android/, ios/          Projetos nativos (Capacitor)
resources/              Ícone e splash de origem (gerados)
tests/                  Vitest: formatação, cliente da API, polling, sessão web/nativa
```

## Integração com o backend

- **Contrato:** os tipos são gerados do OpenAPI (`/api/v1/schema/`). Swagger em `http://localhost:8010/api/v1/docs/`.
- **Autenticação:** o *access token* JWT de curta duração fica **apenas em memória** (Pinia). O *refresh token* fica:
  - **na web**, em cookie **HttpOnly** definido pelo backend e restrito a `/api/v1/auth/`;
  - **no app**, no **Keychain (iOS) / Keystore (Android)**. O app envia `X-Client-Platform: native`, e o backend
    devolve o refresh no corpo. Nunca vai para `localStorage`.

  Ao abrir o app ou receber HTTP 401, o cliente renova a sessão uma única vez. A sessão só é descartada se o servidor
  a recusar (401). Sem internet ou com erro temporário, o token guardado é mantido.
- **Pesquisa assíncrona:** `POST /trips/{id}/search/` responde 202. A tela de resultados consulta
  `GET /search/{id}/` com polling moderado (de 1,5 s até 6 s), exibe resultados parciais e para ao terminar ou ao
  sair da página.
- **Erros:** todas as respostas de erro seguem `{code, message, fields}` e são exibidas junto aos campos ou como
  notificação.

O middleware de rotas apenas melhora a navegação. A segurança real está na API, que valida o token e o dono de cada
recurso.

## Comparar passagens

A pesquisa reúne as companhias retornadas pela SerpApi (Google Flights) para a rota e as datas escolhidas, para comparação de preços e horários. Ida e volta são pesquisadas separadamente, para o número de viajantes (total do grupo; acima de 9, estimado). Nos detalhes do voo, **Ver onde comprar** (`offers/FlightOptions.vue`) lista vendedores com link direto, consultados sob demanda. Comparações de transporte usam `estimated_total`.

**Ônibus:** sem fonte real. Em Transporte, `search/ManualBus.vue` registra a passagem que o usuário encontrou, com atalhos para sites de passagens. Veja a configuração e as limitações no [README do backend](../travel-backend/README.md#passagens-aéreas-serpapi).

## Login com Google

Botão em **Entrar** e **Criar conta**; em **Perfil** dá para conectar/desconectar (pede a senha). Aparece só com
`NUXT_PUBLIC_GOOGLE_CLIENT_ID` preenchido (em `.env` para o site e `.env.mobile` para o app). A validação é toda no backend
(veja o [README do backend](../travel-backend/README.md), *Login com Google*, com o passo a passo do Google Cloud).

- **Site:** botão oficial do Google Identity Services. Se o servidor web enviar CSP, libere `https://accounts.google.com/gsi/`
  (script, frame, connect e style); se enviar `Cross-Origin-Opener-Policy`, use `same-origin-allow-popups`.
- **App:** SDK nativo pelo plugin `@capgo/capacitor-social-login`. **Exige gerar e instalar um app novo** (`npm run cap:sync`
  e build no Android Studio/Xcode): a atualização remota do Capgo não leva código nativo. Em versões antigas o botão não
  aparece.
- **iOS:** além do `NUXT_PUBLIC_GOOGLE_IOS_CLIENT_ID`, adicione em `ios/App/App/Info.plist`, em `CFBundleURLTypes`, o ID
  invertido (`com.googleusercontent.apps.…`) e confira o repasse de URL no README do plugin. A App Store exige também uma
  opção como "Iniciar sessão com a Apple"; sem o ID de iOS o botão não aparece no iPhone.
- **Tokens:** o do Google só existe em memória até ser enviado à API; o access token fica em memória; o refresh, em cookie
  HttpOnly (web) ou Keychain/Keystore (app). Nada em `localStorage`, URL ou log (`loggingBehavior: 'none'` no Capacitor).

## Senha, e-mail e roteiro compartilhado

- **Entrar → Esqueci minha senha** (`/esqueci-senha`), `/redefinir-senha` e `/confirmar-email` (links recebidos por e-mail,
  com o código depois de `#`). Perfil avisa quando o e-mail não foi confirmado e permite reenviar.
- **Roteiro → Compartilhar:** cria o link público (com confirmação), abre o menu de compartilhamento ou copia o link; o menu
  do roteiro desativa. `/compartilhado/[token]` mostra o roteiro sem dados pessoais e convida a montar o próprio.
- Os links apontam para o site (`FRONTEND_URL` do backend), mesmo quando criados no app.

## Planos

`/planos` compara, recurso a recurso, o que cada plano acessa (limites de `GET /plans/`), mostra o plano e o uso de quem
está logado (`/plans/me/`) e avisa que os limites são por conta. Textos e preços ficam em `app/design/plans.ts`; ao mudar,
atualize junto `/termos`, `../travel-backend/MODELO_DE_NEGOCIOS.md` e os `CLAUDE.md`. A compra usa o Checkout do Stripe (só no site; no app os botões não aparecem); `/pagamento/sucesso` confirma o retorno. O plano também pode ser definido no
admin do backend.

**Restaurantes e passeios sob demanda:** vêm em `pending_categories` e são buscados ao abrir a aba (uma tentativa automática;
depois, botão) ou antes de montar o roteiro automático (`completeSearch`). Não gasta outra pesquisa.

## Foto de perfil

Em **Perfil**, o botão da câmera troca a foto e "Remover foto" a apaga. A imagem é reduzida no aparelho (lado maior de
1024 px, WebP) antes do envio, o que poupa dados móveis; o servidor valida e gera WebP em 96/256/512 px. O componente
`AccountUserAvatar` usa `srcset` (o navegador baixa só o tamanho necessário), mostra iniciais sobre uma cor estável
quando não há foto ou ela falha, e aparece no cabeçalho, no menu do celular e no perfil. Funciona no app Android/iOS
(Capacitor) pelo seletor de arquivos do sistema (galeria ou câmera). Veja o [README do backend](../travel-backend/README.md#foto-de-perfil).

## Origem dos dados (reais, estimativas e demonstração)

O frontend não conhece nenhuma chave de fornecedor: tudo vem da API do backend, que ativa as integrações pelo
`.env` (veja o [README do backend](../travel-backend/README.md#integrações-e-provedores)). A interface mostra, em
cada oferta:

- **Selo do tipo de dado:** "Preço consultado" (real), "Estimativa" (faixa ou preço em cache da fonte), "Demonstração"
  (fictício) ou "Dados do fornecedor" (real, mas sem preço; o preço aparece como indisponível, nunca como zero).
- **Fonte e data da consulta**, observações do preço (diária x total, faixa, taxas) e aviso de **consulta antiga**.
- **Foto da API** com o crédito do autor (a foto do Google vem por link assinado do backend); se falhar, cai na
  ilustração. "Imagem ilustrativa" continua sinalizando fotos genéricas.
- **Link de parceiro:** quando o link de reserva gera comissão, a interface avisa. Sem link, informa o motivo.
- **Fontes da pesquisa:** cada fonte aparece como concluída, em cache, indisponível ou não aplicável; se uma falhar,
  os demais resultados continuam (resultados parciais). Sem credenciais, as ofertas são de demonstração.

**Fotos sob demanda:** `MediaPicture` só pede a foto de um fornecedor quando ela chega à tela (`useInView`), e a galeria
só carrega as fotos que o usuário passa. Nas listas, ofertas com `defer_image` mostram a ilustração e "Abra para ver a
foto"; a foto paga só é pedida nos detalhes. **Cota:** quando a API responde 429 `plan_limit`, a interface mostra a mensagem.

Os tipos TypeScript vêm do contrato OpenAPI: com o backend no ar, `npm run generate:types`.

## Limitações

- Os apps não foram compilados neste ambiente (sem Android SDK; iOS exige Mac). Os projetos nativos estão gerados e
  sincronizados, e o `.aab`/`.ipa` deve ser gerado no Android Studio e no Xcode (veja [PUBLICACAO.md](PUBLICACAO.md)).
- Os textos de privacidade e termos são **modelos**: preencha os dados da empresa e revise com assessoria jurídica.
- Na web, frontend e API devem ficar no mesmo *site* (ex.: `app.` e `api.` do mesmo domínio) por causa do cookie
  `SameSite=Lax`.
- Ainda não há testes de componentes nem E2E automatizados em navegador.
- `npm audit` aponta avisos moderados em dependências de build do Nitro (`minimatch`/`archiver`). Eles não são
  alcançáveis por entrada do usuário em tempo de execução. Acompanhe as próximas versões do Nuxt.

## Atualizações remotas do app (Capgo)

O app Android/iOS recebe novas versões do frontend sem reinstalar: ao abrir, ele verifica o Capgo e mostra o modal "Nova versão disponível"
(*Atualizar agora* / *Atualizar mais tarde*). Para publicar:

```powershell
npm version patch --no-git-tag-version   # cada upload precisa de uma versão nova
npx nuxt generate                        # gera o pacote do app (alvo nativo + .env.mobile)
npx @capgo/cli@latest bundle upload --channel=production
```

Configuração única, testes e solução de problemas: [PUBLICACAO.md](PUBLICACAO.md#atualizações-remotas-capgo).
`nuxt generate` sempre gera o pacote do app; o site web usa `npm run build`.

## Acessar pelo celular ou pelo túnel do VS Code

O modo de desenvolvimento (`npm run dev`) serve ~330 arquivos por página (5 MB) e **não funciona bem por túnel** (Dev Tunnels): a página
fica em branco porque o túnel limita requisições simultâneas e por minuto. Para abrir no celular ou compartilhar o endereço do túnel,
sirva a versão de produção, que faz ~60 requisições (0,3 MB):

```powershell
# pare o `npm run dev` (a porta 3010 é a mesma) e rode:
npm run start:tunnel      # nuxt build + nuxt preview na porta 3010
```

Depois de cada alteração no código, rode o comando de novo. Para desenvolver (com recarga automática), use `npm run dev` em `localhost:3010`.
O túnel exibe um aviso de segurança do Microsoft na primeira visita: clique em "Continuar".

## Regra: chamadas à API sempre otimizadas

Toda tela deve fazer o mínimo de requisições. Ao criar ou alterar uma tela, conferir na aba Rede do navegador (filtro `/api/v1/`):

- **Sem duplicatas.** O mesmo recurso não é pedido duas vezes na mesma tela. O cliente (`services/api/client.ts`) já junta GETs idênticos
  simultâneos em uma só requisição; mesmo assim, prefira uma única fonte de dados por tela (composable ou `useAsyncData` com chave fixa).
- **Em paralelo, nunca em cascata**, quando as chamadas são independentes (`Promise.all`). Só encadeie quando uma depende da outra.
- **Só o necessário.** Paginação e filtros no servidor; nada de buscar tudo para filtrar no navegador. Dados de uma tela que o usuário
  não vê (abas fechadas, abaixo da dobra) carregam sob demanda.
- **Sem polling desnecessário.** Só a pesquisa assíncrona faz polling, moderado, e cancelado ao sair da tela ou terminar.
- **Sem refetch ao navegar** para dados que acabaram de ser carregados (reutilize o cache do `useAsyncData`).
- **Fotos e mapas:** não baixar nem consultar de novo o que já está em cache; respeitar as cotas diárias dos fornecedores.

**Sobre o contador do Nuxt** ("4400 requests" no terminal): é do servidor de **desenvolvimento** e conta cada módulo servido pelo Vite
(~350 por carregamento completo da página) mais o HMR. Não são chamadas à API e não existem em produção (`npm run build`).
Referência atual (carregamento completo, com sessão): Início 6 chamadas à API, Minhas viagens 4, Viagem 6, Explorar 3.

## Fotos dos destinos (nitidez)

Cada destino tem 4 tamanhos em `public/images/destinos/`: `<chave>-640.webp`, `-1024.webp`, `<chave>.webp` (1920 px) e `-2880.webp`, todos em
16:10 e qualidade 82–84. O `srcset` (`design/media.ts`) deixa o navegador escolher: telas comuns usam 1920 px e telas de alta densidade
(retina, celulares) usam 2880 px, o que evita a foto esticada e borrada nos banners largos. Para trocar ou incluir uma foto, use o original
do Wikimedia Commons (3000 px ou mais), recorte em 16:10 e gere os 4 tamanhos; registre o crédito em `photo-credits.json` e `CREDITOS.md`.

## Banner do Início (carrossel)

`media/HeroBanner.vue` aceita `transition="slide"`: a foto nova (já baixada e decodificada) entra pela direita enquanto a atual sai pela
esquerda, em 0,9 s. O Início troca a cada 7 s, pausa com a aba escondida e continua mesmo com "menos movimento" no sistema. As demais
telas usam o padrão `fade`.

## Etapas da viagem (Início e tela da viagem)

`app/utils/tripProgress.ts` decide a etapa e o próximo passo a partir de fatos conhecidos (pesquisa feita, opções encontradas,
roteiro criado), com testes em `tests/trip-progress.test.ts`. O Início (`trips/NextTripCard.vue`) e a tela da viagem
(`dashboard/TripDashboard.vue`) usam a mesma regra, então sempre dizem a mesma coisa. As ações (pesquisar e montar o roteiro)
ficam em `composables/useTripActions.ts`. Na lista de viagens só a mais próxima leva o selo "Próxima viagem".

## Mapa do roteiro (Google Maps ou Leaflet)

O mapa escolhe a fonte sozinho (`app/components/maps/ItineraryMap.vue`):

- **Google Maps (Maps JavaScript API)** quando há `NUXT_PUBLIC_GOOGLE_MAPS_KEY` e o Google aceita a chave
  (`GoogleMap.vue`; script carregado uma vez por `app/composables/useGoogleMaps.ts`). Marcadores numerados por dia e
  linhas retas tracejadas entre as paradas (referência, não são rotas).
- **Leaflet + OpenStreetMap** (`LeafletMap.vue`, com atribuição, sem chave) quando não há chave, ou se o Google recusar a
  chave ou falhar ao carregar. Para uso intenso, troque os tiles por um provedor próprio (a política do OSM não permite).

**Como ativar o Google Maps**

1. No Google Cloud (mesmo projeto do backend), ative a **Maps JavaScript API** e crie um **Map ID** (*Google Maps Platform →
   Gerenciamento de mapas*; tipo JavaScript, vetorial ou raster).
2. Crie uma **segunda chave de API**, só para o navegador: restrinja-a por **referenciador HTTP** (ex.:
   `http://localhost:3010/*` e o domínio de produção) e **somente à Maps JavaScript API**. Ela fica pública no site por natureza;
   a proteção é essa restrição. **Não use** a chave do servidor (`GOOGLE_MAPS_API_KEY`, do backend) aqui.
3. No `.env` do frontend: `NUXT_PUBLIC_GOOGLE_MAPS_KEY=<chave de navegador>` e `NUXT_PUBLIC_GOOGLE_MAPS_MAP_ID=<seu Map ID>`.
   Reinicie o `npm run dev`. Em produção essas variáveis são lidas em tempo de execução.
4. Confira o orçamento e os alertas de cobrança no Google Cloud (carregamento de mapa é cobrado por sessão, com franquia gratuita).

## Assistente de IA no roteiro

Na página do roteiro (`/roteiros/[id]`), o componente `app/components/itineraries/AiAssistant.vue` chama
`POST /api/v1/itineraries/{id}/ai-suggestions/` (OpenAI, **no backend**; o frontend nunca tem a chave). Mostra um resumo,
sugestões por tipo/dia e perguntas de acompanhamento. Sugestões com ação têm o botão **Aplicar**, que **pede
confirmação** e usa os endpoints de edição; nada muda sozinho. Se o backend não tiver `OPENAI_API_KEY`, a tela mostra que o assistente ainda não está
ativado. Veja os limites e a privacidade no README do backend.
