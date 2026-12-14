# Planejador de viagens — frontend (`travel-frontend`)

> Cópia das instruções aplicáveis a este repositório, extraída do `CLAUDE.md` do workspace (`../CLAUDE.md`). Em caso de divergência, atualize as duas cópias.

## 1. Objetivo

Construir uma plataforma web comercial para pesquisar e comparar passagens de avião e ônibus, hotéis, pousadas, restaurantes e atrações turísticas, montando roteiros personalizados de acordo com o orçamento do usuário.

O foco inicial é um MVP funcional, simples, modular e escalável. Priorizar viagens no Brasil, interface em português do Brasil e valores em reais, mantendo suporte a outras moedas no modelo de dados.

## 2. Tecnologias

### Frontend
- Nuxt 4, Vue 3 e TypeScript.
- Tailwind CSS: interface responsiva.
- Pinia: estado compartilhado quando necessário.
- SSR e SEO para páginas públicas; páginas privadas não devem ser indexadas.
- Docker: execução independente do backend.

### Futuro (não implementar no MVP)
- OpenAI API: chat livre do assistente de viagens (a personalização do roteiro por sugestões já existe; veja §6).
- Programas de afiliados, parcerias e publicidade identificada.

## 3. Organização

Este repositório contém apenas o frontend Nuxt. A API fica em `../travel-backend`; os tipos em `app/types/api.d.ts` são gerados do OpenAPI do backend (`npm run generate:types`) e não devem ser editados à mão. Chaves de APIs externas (OpenAI, Stripe, fornecedores) nunca ficam no frontend; a única exceção é a chave de **navegador** da Maps JavaScript API (`NUXT_PUBLIC_GOOGLE_MAPS_KEY`), pública por natureza e restrita por referenciador HTTP e por API no Google Cloud. Sem ela, o mapa usa Leaflet/OpenStreetMap.

## 4. Funcionalidades do MVP

### Usuários e viagens
- Cadastro, login, logout e acesso exclusivo às próprias viagens.
- Informar origem, destino, datas, quantidade de viajantes, orçamento total ou por pessoa e preferências.
- Permitir salvar, editar e excluir viagens e consultar o histórico.

### Pesquisa e comparação
- Avião e ônibus: ida e volta, preço, horários, duração e link de compra.
- Hotéis e pousadas: preço por diária e total da estadia, localização, avaliação e link de reserva.
- Restaurantes: localização, tipo de comida, avaliações e faixa de preço, quando disponíveis.
- Atrações: localização, horários, atividades gratuitas ou pagas e valores disponíveis.
- Comparar e filtrar opções por preço, duração, avaliação e preferências, quando aplicável.
- Destacar opções econômicas e de melhor custo-benefício por critérios transparentes. Não prometer o menor preço do mercado.

### Roteiro e orçamento
- Gerar sugestões de roteiro por dia utilizando regras simples, sem IA.
- Considerar datas, horários conhecidos, deslocamentos estimados, localização e orçamento.
- Permitir selecionar, remover e reorganizar itens.
- Calcular custos de transporte, hospedagem, alimentação e passeios, total da viagem, custo por pessoa e saldo do orçamento.
- Informar valores desconhecidos, estimativas e conflitos de horário; não tratar custos desconhecidos como zero.
- Salvar e editar o roteiro com links para os fornecedores. As passagens aéreas são comparadas com dados da SerpApi (Google Flights); quando houver link disponível, a compra é concluída no fornecedor.

## 7. Arquitetura do frontend

Usar Nuxt 4 com organização de arquivos em `app/`. Separar páginas, componentes, layouts, composables, serviços de API, stores, tipos e utilitários. Agrupar componentes por domínio. Não concentrar toda a lógica em um único arquivo `.vue`.

- Criar componentes reutilizáveis para cards, filtros, formulários, preços e estados de carregamento/erro.
- Centralizar comunicação com o backend em `services/api/`; URL configurável no runtimeConfig. Usar tipos TypeScript para os contratos REST.
- Usar Pinia para estado compartilhado, sem duplicar desnecessariamente dados do servidor.
- Proteger rotas privadas e tratar expiração da sessão; não armazenar tokens sensíveis em localStorage. Middleware de frontend não substitui permissões da API.
- Acompanhar pesquisas assíncronas com polling moderado, cancelando-o ao sair da página ou finalizar a busca.
- Usar Tailwind, interface mobile-first, acessibilidade, estados vazios e mensagens de erro claras.
- Aplicar SSR/SEO em páginas públicas com conteúdo útil; não indexar roteiros privados ou expor dados pessoais.

Telas iniciais: página inicial, cadastro/login, painel de viagens, formulário de planejamento, resultados de pesquisa por categoria e editor de roteiro com resumo de orçamento.

### Dados de fornecedores na interface

- Exibir sempre a fonte (`provider_label`), a data da consulta (`retrieved_at`) e o tipo do dado (`data_kind`: preço
  consultado, estimativa, demonstração); sinalizar consulta antiga (`is_stale`) e resultados em cache.
- Nunca apresentar dado de demonstração ou estimativa como real. Preço `null` = "indisponível"; não somar como zero.
- Fotos vêm da API (`image_url`, inclusive links assinados do backend); exibir o crédito (`image_credit`) e cair na
  ilustração se a foto falhar. Link de parceiro (`is_affiliate`) deve ser identificado ao usuário.
- Mostrar fontes indisponíveis e resultados parciais (`provider_results`) sem esconder o que deu certo.
- Passagens aéreas: comparar todas as companhias retornadas pela SerpApi e indicar quando não houver link de compra; a compra é externa.
  Comparar e somar transporte por `estimated_total` (voos podem vir como total do grupo). Vendedores de um voo só sob
  demanda (`has_booking_options`).
- Ônibus: sem fonte real; o usuário registra a passagem encontrada (`is_manual`).
- Sugestões da IA só são aplicadas após confirmação do usuário.
- Foto de perfil: reduzir no aparelho antes de enviar, usar `srcset` (96/256/512 px), ter alternativa com iniciais e nunca
  depender do arquivo existir.
- Chaves de fornecedores nunca existem no frontend; tudo passa pela API do backend.

### Fotos sob demanda, e-mail e compartilhamento
- Oferta com `defer_image`: a lista mostra a ilustração com "Abra para ver a foto"; a foto só carrega nos detalhes.
- `/esqueci-senha`, `/redefinir-senha` e `/confirmar-email` leem o código depois de `#`; a confirmação exige um toque.
- `/compartilhado/[token]` é pública, só leitura, `noindex` e sem dados pessoais; criar o link exige confirmação.

## 8. Monetização e evolução

Preparar a arquitetura para evolução sem implementar módulos vazios ou integrações prematuras:
- Afiliados: links de reserva e indicação comercial transparente.
- Stripe: implementado (veja **Cobrança** abaixo).
- OpenAI API: a personalização do roteiro por sugestões já existe (a IA só sugere; a interface aplica uma sugestão após confirmação). Um chat contextual ou um assistente que altere roteiros deve consultar os serviços já existentes, usar dados reais e solicitar confirmação antes de alterar. Chaves e chamadas de IA apenas no backend.

**Planos:** `User.plan` (`free`, `pass`, `agency`) é definido **no admin** (lista de usuários ou ficha, com validade e uso);
ou liberado pelo pagamento no Stripe. Cotas em `PLAN_LIMITS` (`services/usage.py`): `search`, `deals` (comparações e páginas extras) e
`ai`. Padrão: gratuito 3/3/2 por mês; Passe 10/15/20 em `PASS_DAYS` (90); Agência 80/80/80 por mês. Plano vencido volta ao
gratuito; equipe não tem limite; falha total devolve a cota. Limites por conta, somando todas as viagens. Publicados em
`GET /api/v1/plans/` (e `/plans/me/`). O PDF ainda não existe. A tela `/planos`, os termos,
`MODELO_DE_NEGOCIOS.md` e o backend precisam dizer a mesma coisa; o que não existe aparece como "em desenvolvimento".
A tela `/planos` deixa **sempre claro o que o gratuito e cada plano pago acessam** (tabela `planComparison`) e que os
limites são **por conta**. Toda mudança de recurso, limite ou plano atualiza essa tabela.

**Cobrança (Stripe, `apps/billing`):** Checkout hospedado (Passe = pagamento único; Agência = assinatura mensal), portal
do cliente e webhooks. Real (BRL) é a moeda principal; dólar e euro opcionais (`BILLING_CURRENCIES`, preços em
`PASS_PRICES`/`AGENCY_PRICES`, sem conversão automática). Regras a manter:
- chaves só no backend; desenvolvimento na área restrita (sandbox); chave `sk_live_` exige `STRIPE_ALLOW_LIVE=True`;
- acesso só é liberado com o que o Stripe confirma (webhook com assinatura verificada sobre o corpo cru, ou consulta da
  sessão), nunca pelo retorno do navegador; eventos processados uma vez e sem depender de ordem;
- chamadas por `services/http.py` com `Idempotency-Key` e `Stripe-Version` fixa; não logar mensagens, chaves nem dados de pagamento;
- plano pago é controlado pelo Stripe (`plan_source=stripe`); plano dado no admin não é retirado por eventos de cancelamento;
- excluir a conta cancela a assinatura antes (falha no Stripe impede a exclusão); registros de pagamento ficam, sem vínculo;
- compra e portal só no site (`BILLING_NATIVE_CHECKOUT=False`): conferir as regras das lojas antes de vender no app;
- conferir a documentação do Stripe antes de mudar a integração; testes sempre com o Stripe simulado.

**Regiões e idiomas (frontend, `app/i18n/`):** o ícone de localização do topo escolhe a região: Brasil (português, R$),
Estados Unidos (inglês, US$) e Europa (espanhol, €). Novas regiões entram em `REGIONS`, para a expansão internacional.
A região muda o idioma e a **moeda dos planos** (não há conversão; sem preço na moeda, cobra em real); preços de viagem
continuam em reais. Regras:
- **leve no servidor, sempre:** a tradução acontece só no navegador/app; o servidor gera as páginas em português, sem API
  de tradução nem chamadas extras, e o dicionário só é baixado por quem usa outro idioma;
- todo texto de interface usa `t('Texto em português')` (o português é a chave) e é acrescentado a `en.ts` e `es.ts`
  (há teste); constantes criadas uma única vez usam getters;
- continuam em português: termos, privacidade e textos vindos da API (erros, notificações, e-mails, fornecedores).

**Categorias sob demanda:** restaurantes e passeios (`SEARCH_ON_DEMAND_CATEGORIES`) só são buscados quando o usuário abre
ou gera o roteiro (`POST /search/{id}/categories/`), dentro da mesma pesquisa e sem gastar cota; viagem editada exige
pesquisa nova (409 `trip_changed`).

## 9. Regras de desenvolvimento

- Chamadas à API sempre otimizadas: sem requisições duplicadas, em paralelo quando independentes, só o necessário (paginação/filtros no servidor), sem polling desnecessário e sem refetch ao navegar. Conferir na aba Rede ao criar ou alterar telas (detalhes no README do front).
- **Atualizações remotas (Capgo):** o app nativo recebe o frontend por `npx nuxt generate` + `npx @capgo/cli@latest bundle upload --channel=production` (versão nova no `package.json` a cada envio). `nuxt generate` gera sempre o pacote do app (alvo native + `.env.mobile`, que não é versionado: copiar de `.env.mobile.example`); o web usa `nuxt build`. Mudança em plugin nativo exige novo APK/IPA. Detalhes em `travel-frontend/PUBLICACAO.md`.
- Código e identificadores em inglês; documentação e interface em português do Brasil.
- Priorizar legibilidade, baixo acoplamento, responsabilidades bem definidas, reutilização e simplicidade. Escalar serviços e workers quando houver demanda; não criar abstrações sem uso concreto.
- Separar ambientes local e produção. Nunca versionar segredos; fornecer `.env.example` sem valores reais (os repositórios são públicos: de ambiente, só os arquivos `*.example` são versionados). Validar entradas, proteger dados pessoais e respeitar a LGPD.
- Preservar código e alterações existentes. Não executar comandos destrutivos nem realizar push sem autorização.
- Usar versões estáveis e compatíveis das dependências, registrando-as nos arquivos de configuração.
- Criar testes de permissões, cálculos financeiros, geração de roteiros, adaptadores, tarefas e fluxo principal. Mockar APIs externas nos testes.
- **Documentação em dia:** toda alteração no projeto atualiza, no mesmo trabalho, o `CLAUDE.md` e o `README.md`.
- Manter README em cada projeto com comandos de instalação, migrations, Docker, testes, configuração das APIs, limitações e URL de integração entre frontend e backend.
- Analisar o repositório, apresentar um plano breve e implementar em etapas, verificando cada etapa. Informar o que foi executado, o que passou nos testes e o que depende de credenciais ou configuração externa.

## 11. Critérios de conclusão

O usuário consegue se cadastrar, criar uma viagem, pesquisar e comparar opções, montar e editar um roteiro diário, visualizar custos e orçamento, salvar o roteiro e acessar links de reserva disponíveis. Pesquisas sem provedores reais configurados devem estar claramente identificadas como demonstração. Ambos os projetos devem executar localmente conforme seus READMEs, com testes essenciais e documentação da API funcionando. O chat livre de IA fica para uma fase futura.
