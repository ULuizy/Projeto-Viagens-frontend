# TripRoteiro — Frontend (`travel-frontend`)

Interface em **Nuxt 4 + Vue 3 + TypeScript + Tailwind CSS + Pinia**, que consome a API REST do
[`travel-backend`](../travel-backend). Um mesmo código gera dois alvos:

- **Web:** a página inicial e as páginas legais usam SSR/SEO. As áreas privadas são renderizadas no navegador e não
  são indexadas. Também pode ser instalada como PWA.
- **App Android e iOS:** SPA estática empacotada com **Capacitor 8**. Veja [PUBLICACAO.md](PUBLICACAO.md) para gerar
  e publicar nas lojas.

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

A origem do frontend precisa estar em `CORS_ALLOWED_ORIGINS` no `.env` do backend (o padrão já inclui
`http://localhost:3010` e as origens do app nativo). O build do app usa `.env.mobile`, que deve apontar para a
**API pública em HTTPS**.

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
  largura da tela; no computador, planejador, edição, perfil e login usam duas colunas. **Marca:** `components/brand/Logo.vue`, `public/favicon.svg` e `scripts/brand-assets.mjs`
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
| `/inicio` | Início: "Planeje sua viagem" e painel da próxima viagem |
| `/viagens/nova` | Planejador ("O que incluir no seu roteiro?" e "Montar roteiro") |
| `/viagens/[id]` | Painel da viagem: transporte, hospedagens, roteiro, custos, onde comer e passeios |
| `/viagens/[id]/pesquisa` | "Opções para…": abas, ordenação, filtros e resumo do orçamento |
| `/roteiros/[id]` | "Seu roteiro": dias coloridos, custos, total e assistente (em breve) |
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

A pesquisa reúne as companhias retornadas pela SerpApi (Google Flights) para a rota e as datas escolhidas, para comparação de preços e horários. Ida e volta são pesquisadas separadamente, com preço por trecho para um adulto; o total para mais viajantes é uma estimativa. Quando disponível, o link abre a pesquisa geral no Google Flights, não necessariamente a oferta escolhida; confirme o preço e a disponibilidade para todo o grupo antes da compra. Veja a configuração e as limitações no [README do backend](../travel-backend/README.md#passagens-aéreas-serpapi).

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
