# Projeto Viagens — Frontend

Planejador de viagens que centraliza o planejamento de roteiros em um só lugar, na web e no celular. O usuário cria e organiza suas viagens, com roteiros e informações reunidas em vez de espalhadas em planilhas e anotações.

> **Status:** em desenvolvimento. Roteiros personalizados por IA e monetização estão planejados como próximos passos.

**Repositório do back-end (API):** https://github.com/ULuizy/Projeto-Viagens-backend

## Tecnologias

- Nuxt 3
- Vue 3
- TypeScript
- Tailwind CSS v4
- Vitest
- Capacitor (app Android/iOS) e PWA
- Node 20+

## Pré-requisitos

- Node.js 20+ (recomendado 22)
- Docker (opcional, recomendado para o banco)
- Back-end rodando (veja o README do back-end)

## Como rodar o front-end

```bash
npm install
cp .env.example .env
npm run dev
```

Acesse: http://localhost:3000

## Variáveis de ambiente

Veja `.env.example`.

## Scripts

- `npm run dev` — Inicia o servidor de desenvolvimento
- `npm run build` — Gera o build de produção
- `npm run preview` — Pré-visualiza o build de produção
- `npm run test` — Executa os testes

## Testes

```bash
npm test
```

## Estrutura do projeto

```
.
├── app/
│   ├── app.vue
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── layouts/
│   ├── middleware/
│   ├── pages/
│   ├── plugins/
│   ├── services/
│   ├── stores/
│   └── utils/
├── android/        # App Android (Capacitor)
├── ios/            # App iOS (Capacitor)
├── public/
├── resources/
├── scripts/
├── tests/
│   └── unit/
├── nuxt.config.ts
├── package.json
└── README.md
```

## Publicação e Deploy

Ver `PUBLICACAO.md` para detalhes de deploy web, PWA e mobile (Capacitor).
