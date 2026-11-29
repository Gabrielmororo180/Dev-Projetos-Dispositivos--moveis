# FinPulse - Gestão Financeira Pessoal Inteligente

> Aplicativo móvel para controle financeiro pessoal, definição de metas de orçamento e análise de despesas. Projeto desenvolvido na disciplina de Desenvolvimento de Projetos para Dispositivos Móveis (TSI35A) - UTFPR.

---

## Sobre o app

O **FinPulse** é um aplicativo móvel voltado para o controle financeiro pessoal prático, intuitivo e com foco em privacidade (armazenamento 100% local no dispositivo). A aplicação foi concebida para auxiliar o usuário a registrar suas receitas e despesas diárias, acompanhar orçamentos por categoria e evitar endividamento, sem a necessidade de conexão permanente com a internet ou preenchimento de planilhas complexas.

Além do controle de caixa tradicional, o aplicativo oferece acompanhamento visual de metas de consumo por categoria (alertando quando o limite estipulado estiver próximo) e relatórios de distribuição de gastos por categoria.

### Funcionalidades Básicas (Prioritárias para Implementação)

> Legenda: itens marcados estão implementados e funcionando com os dados salvos no banco SQLite do dispositivo.

- [x] **Dashboard Financeiro (Home):**
  - [x] Card de saldo consolidado (total em conta).
  - [x] Resumo mensal com cards de receitas totais e despesas totais.
  - [x] Lista rápida das últimas 5 transações registradas.
  - [x] Ação rápida para inclusão de nova movimentação.
- [x] **Gestão de Transações:**
  - [x] Cadastro de despesa e receita com descrição, valor monetário, data, categoria e status (pago ou pendente).
  - [x] Tela de detalhes da transação. _(adicionado no Checkpoint 2)_
  - [x] Edição dos dados de transações existentes.
  - [x] Exclusão de transações com confirmação de segurança.
  - [x] Validação estrita de todos os campos de formulário via schemas Zod. _(transações, categorias e metas)_
- [x] **Categorização de Gastos:**
  - [x] Categorias padrão pré-carregadas (ex: Alimentação, Moradia, Transporte, Lazer, Saúde, Salário).
  - [x] Cadastro e personalização de novas categorias (nome, tipo, cor e ícone), com edição e exclusão.
- [x] **Extrato e Histórico de Transações:**
  - [x] Listagem completa de movimentações ordenadas cronologicamente, agrupadas por dia.
  - [x] Filtro rápido por tipo (Todas, Apenas Receitas, Apenas Despesas).
  - [x] Barra de busca por termo textual (filtro via SQL `LIKE`).
- [x] **Metas e Orçamentos Mensais:**
  - [x] Definição de teto de gastos por categoria no mês (ex: Lazer: até R$ 500,00), com edição e exclusão.
  - [x] Barra de progresso visual indicando a porcentagem já consumida do limite estipulado.
- [x] **Persistência de Dados Local:**
  - [x] Armazenamento relacional estruturado em banco SQLite local (`expo-sqlite`).
  - [x] Implementação de camada de acesso a dados com Repository Pattern (`TransactionRepository`, `CategoryRepository`, `BudgetRepository`).

### Funcionalidades Adicionais (Trabalhos Futuros)

- [ ] **Gráficos e Relatórios Visuais:**
  - [ ] Gráfico demonstrativo com percentual de gastos por categoria. _(versão com barras horizontais na tela de Relatórios; sem gráfico de rosca)_
  - [x] Histórico comparativo de despesas e receitas entre meses anteriores. _(navegação mês a mês em Relatórios e Metas, com comparativo com o mês anterior)_
- [ ] **Exportação e Backup de Relatórios:**
  - [ ] Exportação do extrato do mês selecionado nos formatos CSV ou PDF.
- [ ] **Segurança e Privacidade:**
  - [ ] Bloqueio de acesso ao aplicativo por biometria (Face ID / Fingerprint) ou senha numérica.
  - [x] Modo "Ocultar Valores" no dashboard para uso em locais públicos.
- [ ] **Notificações Locais:**
  - [ ] Lembretes de vencimento de contas cadastradas como pendentes.
  - [ ] Alerta de limite orçamentário ultrapassando 80% da meta.
- [ ] **Integração com o MCP do banco:**
  - [ ] Usar o servidor MCP do banco (https://banco.mcp.ai) para importar o extrato e os saldos reais das contas, em vez do lançamento apenas manual.

As funcionalidades adicionais que ficaram sem marcação estão justificadas na seção "Atualizações desde o último checkpoint".

---

## Card de destaques

![Card de destaques do FinPulse](docs/card_destaques.png)

---

## Protótipos de tela

Os protótipos de interface e os fluxos de navegação da aplicação foram desenhados contemplando as diretrizes modernas de usabilidade mobile (tamanho de alvos de toque, legibilidade, acessibilidade e contraste visual).

![Mapa de Telas do FinPulse](docs/prototipo_telas.png)

- **Arquivo do Protótipo (HTML/Design):** [docs/prototipo_telas.html](docs/prototipo_telas.html) (Mapa de Telas e Fluxos Projetados)

1. **Dashboard / Visão Geral (`src/app/(tabs)/index.tsx`):**
   - Exibição dos cards de Saldo Atual, Receitas e Despesas do mês, com botão para ocultar os valores.
   - Gráfico de rosca ou indicador resumido das principais categorias de despesa. _(não implementado; ver justificativas)_
   - Lista das movimentações mais recentes e botão de ação flutuante (FAB) para cadastrar movimentação.
2. **Extrato Completo (`src/app/(tabs)/extrato.tsx`):**
   - Barra de pesquisa para busca por descrição da movimentação.
   - Filtros por chips (_Todas_, _Receitas_ e _Despesas_). O filtro por período não foi implementado; ver justificativas.
   - Itens da lista com identificação visual por cor (verde para receitas, vermelho para despesas), ícone da categoria e valor.
3. **Metas de Orçamento (`src/app/(tabs)/metas.tsx`):**
   - Listagem das metas do mês com barras de progresso percentuais dinâmicas, navegação entre meses e criação, edição e exclusão de metas.
   - Indicadores visuais de alerta (verde para seguro, amarelo para atenção e vermelho para limite estourado).
4. **Relatórios e Resumo (`src/app/(tabs)/relatorios.tsx`):**
   - Visualização da distribuição percentual de despesas por categoria no mês escolhido.
   - Resumo de economia e balanço mensal.
5. **Modal / Tela de Nova Transação (`src/app/transacao/nova.tsx`):**
   - Formulário limpo com campos de valor monetário mascarado, descrição, seletor de categoria, seletor de data e switch de status (pago/pendente).
   - Exibição de mensagens de erro de validação por campo com Zod.
6. **Detalhes da Transação (`src/app/transacao/[id].tsx`):** _(tela adicionada no Checkpoint 2)_
   - Dados completos da movimentação selecionada, com botões para editar e excluir.
7. **Editar Transação (`src/app/transacao/editar/[id].tsx`):** _(tela adicionada no Checkpoint Final)_
   - Mesmo formulário da nova transação, preenchido com os dados atuais.
8. **Categorias (`src/app/categorias/`):** _(telas adicionadas no Checkpoint Final)_
   - Lista de categorias por tipo, formulário com nome, tipo, cor e ícone, edição e exclusão. A exclusão é bloqueada quando há transações na categoria.
9. **Metas (`src/app/meta/`):** _(telas adicionadas no Checkpoint Final)_
   - Formulário para criar uma meta do mês (categoria de despesa e limite) e para editar ou excluir uma meta existente.

---

## Modelagem do banco

### Estratégia de Implementação

A persistência de dados do **FinPulse** é feita **100% localmente no dispositivo** com banco de dados relacional **SQLite**, por meio do pacote oficial **`expo-sqlite`**. O banco `finpulse.db` é criado no primeiro uso do app, com as tabelas do DER, as categorias padrão e dados de demonstração (10 categorias, 35 transações e 5 metas, com datas relativas ao dia do primeiro boot).

Para manter o código desacoplado, testável e seguindo os padrões abordados na disciplina, a camada de banco de dados usa o **Repository Pattern** (`src/repositories/`):

- `TransactionRepository`: inserção, edição, exclusão, listagem com filtro por tipo, busca textual com `LIKE` (com os curingas escapados) e paginação, além de agregações com `SUM` (saldo e totais do mês).
- `CategoryRepository`: consulta, cadastro, edição e exclusão de categorias; a exclusão é recusada (`CategoryInUseError`) quando há transações na categoria.
- `BudgetRepository`: cadastro, edição e exclusão de metas, e consulta das metas do mês junto com o gasto acumulado por categoria; metas repetidas são recusadas (`DuplicateBudgetError`).

O estado global (Zustand) funciona como cache: ele carrega os dados dos repositories quando o app abre, as ações gravam pelos repositories e recarregam o estado, e as telas só leem do store.

### Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    CATEGORIA ||--o{ TRANSACAO : "classifica"
    CATEGORIA ||--o{ META : "restringe"

    CATEGORIA {
        INTEGER id PK "AUTOINCREMENT"
        TEXT nome "NOT NULL"
        TEXT tipo "NOT NULL - 'receita' ou 'despesa'"
        TEXT icone "NOT NULL"
        TEXT cor "NOT NULL"
        TEXT created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    TRANSACAO {
        INTEGER id PK "AUTOINCREMENT"
        TEXT descricao "NOT NULL"
        REAL valor "NOT NULL"
        TEXT data "NOT NULL - formato YYYY-MM-DD"
        TEXT tipo "NOT NULL - 'receita' ou 'despesa'"
        INTEGER categoria_id FK "REFERENCES CATEGORIA(id)"
        TEXT status "NOT NULL - 'pago' ou 'pendente'"
        TEXT observacao "NULLABLE"
        TEXT created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    META {
        INTEGER id PK "AUTOINCREMENT"
        INTEGER categoria_id FK "REFERENCES CATEGORIA(id)"
        REAL valor_limite "NOT NULL"
        TEXT mes_ano "NOT NULL - formato YYYY-MM"
        TEXT created_at "DEFAULT CURRENT_TIMESTAMP"
    }
```

### Dicionário de Dados

- **`CATEGORIA`**: Armazena as categorias disponíveis para classificação de receitas e despesas.
  - `id`: Chave primária inteira autoincremental.
  - `nome`: Nome descritivo da categoria (ex: Alimentação, Salário).
  - `tipo`: Define se é uma categoria aplicável a `'receita'` ou `'despesa'`.
  - `icone`: Nome do ícone da biblioteca de ícones (ex: FontAwesome / Ionicons).
  - `cor`: Código hexadecimal para identidade visual da categoria.
- **`TRANSACAO`**: Armazena o registro de cada movimentação financeira.
  - `id`: Chave primária inteira autoincremental.
  - `descricao`: Título resumido da movimentação (ex: "Compras no mercado").
  - `valor`: Montante em reais (numérico real positivo).
  - `data`: Data de competência da movimentação (ISO 8601 `YYYY-MM-DD`).
  - `tipo`: Classificação (`'receita'` ou `'despesa'`).
  - `categoria_id`: Chave estrangeira que referencia a tabela `CATEGORIA`.
  - `status`: Situação do pagamento (`'pago'` ou `'pendente'`).
  - `observacao`: Detalhamento textual complementar opcional.
- **`META`**: Armazena os tetos orçamentários definidos por categoria para um determinado mês.
  - `id`: Chave primária inteira autoincremental.
  - `categoria_id`: Categoria que possui limite estipulado.
  - `valor_limite`: Valor máximo planejado para gastos naquela categoria no mês.
  - `mes_ano`: Mês de referência no formato `'YYYY-MM'`.

### Alterações em relação à modelagem planejada

O DER não mudou: as três tabelas, os campos e os relacionamentos são os mesmos do Checkpoint 1. A implementação acrescentou restrições no próprio banco, que repetem as regras validadas pelo Zod nos formulários:

- `CHECK` em `tipo` (`receita` ou `despesa`), em `status` (`pago` ou `pendente`) e em `valor` e `valor_limite` (maiores que zero).
- `UNIQUE (categoria_id, mes_ano)` em `META`: uma meta por categoria em cada mês.
- Chaves estrangeiras ativas (`PRAGMA foreign_keys = ON`): `ON DELETE RESTRICT` em `TRANSACAO` (não é possível excluir uma categoria com transações) e `ON DELETE CASCADE` em `META` (excluir uma categoria remove as metas dela).
- Índices em `TRANSACAO(data)` e `TRANSACAO(categoria_id)`.
- Migrations versionadas pelo `PRAGMA user_version` (`src/database/migrations.ts`); o esquema atual é a versão 1.

---

## Planejamento de sprints

O desenvolvimento do projeto foi organizado em **6 Sprints** ao longo das 15 semanas da disciplina, cobrindo desde a concepção até a publicação e gravação da defesa final:

```
[Sprints 1 e 2: Semanas 1 a 4]   --> Checkpoint 1 (Documentação & Planejamento)
[Sprints 3 e 4: Semanas 5 a 9]   --> Checkpoint 2 (Roteamento, Estilização & Telas)
[Sprints 5 e 6: Semanas 10 a 15] --> Checkpoint Final (SQLite, Zod & Build APK)
```

Legenda: `[x]` tarefa concluída, `[ ]` tarefa pendente. Tarefas marcadas com _(nova)_ não estavam previstas no Checkpoint 1.

| Sprint | Duração | Foco Principal | Tarefas / Entregáveis | Status |
| :----- | :------ | :------------- | :-------------------- | :----- |
| **Sprint 1** | Semanas 1 e 2 | **Concepção e Requisitos** | [x] Definição do escopo do aplicativo e persona do usuário.<br>[x] Levantamento de requisitos funcionais e regras de negócio.<br>[x] Elaboração do documento de arquitetura e proposta de valor. | Concluído |
| **Sprint 2** | Semanas 3 e 4 | **Prototipação e Modelagem** | [x] Criação do protótipo navegável (Mobile UI).<br>[x] Modelagem do banco relacional SQLite e DER em Mermaid.<br>[x] Estruturação do `README.md` no repositório GitHub.<br>[x] **Entrega: Checkpoint 1**. | Concluído |
| **Sprint 3** | Semanas 5 e 6 | **Setup e Roteamento** | [x] Criação do projeto Expo com template TypeScript.<br>[x] Configuração de workflow no Git (Branches, PRs e commits semânticos).<br>[x] Estruturação do Expo Router com layouts aninhados (`Tabs` e `Stack`).<br>[x] Configuração de tema e biblioteca de ícones.<br>[x] _(nova)_ Configuração de ESLint e Prettier.<br>[x] _(nova)_ Ajuste do projeto para o Expo SDK 57, versão suportada pelo Expo Go das lojas. | Concluído |
| **Sprint 4** | Semanas 7 a 9 | **UI e Componentização** | [x] Configuração do NativeWind (Tailwind CSS) para estilização.<br>[x] Criação de componentes reutilizáveis em `src/components/` (12 componentes, entre eles `Card`, `SummaryCard` e `TransactionItem`).<br>[x] Implementação de dados mockados para testes visuais.<br>[x] _(nova)_ Store global com Zustand alimentado pelos mocks.<br>[x] _(nova)_ Telas Dashboard, Extrato, Metas, Relatórios, Nova Transação e Detalhes estilizadas e populadas.<br>[ ] Gravação do vídeo demonstrativo parcial.<br>[ ] **Entrega: Checkpoint 2**. | Em entrega |
| **Sprint 5** | Semanas 10 a 12 | **Persistência e Validação** | [x] Criação do banco SQLite local (`expo-sqlite`) e migrations.<br>[x] Implementação de `TransactionRepository`, `CategoryRepository` e `BudgetRepository`.<br>[x] _(nova)_ Substituição dos mocks do store pelos repositories.<br>[x] _(nova)_ Edição e exclusão de transações.<br>[x] _(nova)_ Cadastro de categorias e de metas mensais.<br>[x] Criação dos schemas de validação com **Zod** para os formulários.<br>[x] Tratamento de erros, feedback visual e cálculo de balanços por categoria.<br>[x] _(nova)_ Modo "Ocultar Valores" no Dashboard, salvo com AsyncStorage.<br>[x] _(nova)_ Navegação por mês em Metas e Relatórios. | Concluído |
| **Sprint 6** | Semanas 13 a 15 | **Build, Ajustes e Defesa** | [x] _(nova)_ Configuração do EAS Build (`eas.json` e identificador do pacote Android).<br>[x] Geração da build final do APK Android via **EAS Build** (`eas build --local`, perfil `preview`).<br>[x] Criação de Release no GitHub com o `.apk` anexado ([v1.0.0](https://github.com/Gabrielmororo180/Dev-Projetos-Dispositivos--moveis/releases/tag/v1.0.0)).<br>[ ] Geração da imagem de destaques no Gerador de Cards da disciplina.<br>[ ] Gravação e publicação do vídeo final de defesa (máx. 7 min).<br>[ ] **Entrega: Checkpoint Final**. | Em andamento |

---

## Atualizações desde o último checkpoint

No Checkpoint Final o app deixou de usar dados fake: tudo é salvo no SQLite do dispositivo, todas as tabelas do DER têm cadastro, edição e exclusão, e os formulários são validados com Zod.

### Telas implementadas

| Tela | Arquivo | O que faz |
| :--- | :--- | :--- |
| Dashboard | `src/app/(tabs)/index.tsx` | Saldo, receitas e despesas do mês, atalhos, últimas 5 transações e botão para ocultar valores |
| Extrato | `src/app/(tabs)/extrato.tsx` | Busca por descrição (`LIKE`) e filtro por tipo resolvidos no banco, lista agrupada por dia |
| Metas | `src/app/(tabs)/metas.tsx` | Navegação por mês, progresso por categoria com cores de alerta, criação e edição de metas |
| Relatórios | `src/app/(tabs)/relatorios.tsx` | Navegação por mês, balanço, despesas por categoria e comparativo com o mês anterior |
| Nova Transação | `src/app/transacao/nova.tsx` | Formulário em modal com validação Zod |
| Detalhes | `src/app/transacao/[id].tsx` | Dados da transação, com editar e excluir (com confirmação) |
| Editar Transação | `src/app/transacao/editar/[id].tsx` | Formulário preenchido com os dados atuais |
| Categorias | `src/app/categorias/` | Lista, criação, edição e exclusão de categorias com cor e ícone |
| Metas (formulários) | `src/app/meta/` | Criação, edição e exclusão de metas do mês |

### Recursos dos módulos aplicados

- **SQLite e Repository Pattern (módulo 10):** o banco é aberto em `src/database/client.ts` e criado por migrations versionadas (`src/database/migrations.ts`), com o esquema em `schema.ts` e o seed de categorias e dados de demonstração em `seed.ts`. Os três repositories ficam em `src/repositories/` e são os únicos que executam SQL; os totais, o saldo e o progresso das metas são calculados em funções puras (`src/utils/finance.ts`) a partir dos dados carregados no store.
- **Zod (módulo 11):** os schemas ficam em `src/schemas/` (`transaction.ts`, `category.ts` e `budget.ts`). Os schemas de categoria e de meta são criados por funções que recebem o estado atual para validar regras que dependem de outros dados (nome repetido no mesmo tipo e meta repetida na mesma categoria e mês). O schema de transação converte a data de DD/MM/AAAA para ISO. Os erros aparecem por campo no `FormField`, e o store valida de novo antes de gravar.
- **Zustand e AsyncStorage (módulo 02):** o `useFinanceStore` virou um cache dos repositories (carrega no boot, grava e recarrega), e o novo `useSettingsStore` usa `persist` com AsyncStorage para guardar a preferência de ocultar valores.
- **Empacotamento e EAS Build (módulos 13 e 14):** o `eas.json` define o perfil `preview`, que gera um APK instalável, e o `app.json` define o pacote Android `br.edu.utfpr.finpulse`.
- **Componentes (módulo 03):** o formulário de transação foi extraído para `TransactionForm` e reaproveitado na criação e na edição; `CategoryForm`, `BudgetForm` e `MonthSwitcher` seguem o mesmo padrão (props tipadas por `interface` e callbacks para o pai). Agora são 16 componentes próprios em `src/components/`.
- **Workflow no Git (módulo 05):** cada funcionalidade teve sua branch e sua Pull Request com _Squash and Merge_. PRs do Checkpoint Final: #14 (banco SQLite), #15 (repositories), #16 (store no SQLite), #17 (Zod), #18 (editar e excluir transação), #19 (categorias), #20 (metas), #21 (ocultar valores), #22 (navegação por mês), #23 (EAS Build) e esta atualização do README.

### Mudanças em relação ao planejamento

- **Modelagem:** o DER foi mantido; foram acrescentadas restrições, índices e migrations (ver "Alterações em relação à modelagem planejada").
- **Telas novas:** edição de transação, categorias e formulários de metas não estavam no protótipo, mas são necessários para as operações de edição e exclusão previstas nos requisitos.
- **Dados de demonstração:** o primeiro boot insere transações e metas de exemplo, para o app não abrir vazio. O código dos dados fica em `src/database/seed-data/` (antes era `src/mocks/`).
- **Web:** `web.output` passou de `server` para `single` no `app.json`, porque a renderização no servidor não encontra o worker do `expo-sqlite`. O Metro foi configurado para servir o arquivo WASM do SQLite. O app é voltado ao Android; a versão web serve apenas para desenvolvimento.
- **Tema:** `darkMode: 'class'` no `tailwind.config.js` evita um erro do NativeWind na web; o app não usa variantes `dark:`.

### Tarefas não implementadas e justificativas

- **Gráfico de rosca no Dashboard e gráfico de percentual por categoria:** a distribuição por categoria é mostrada com barras horizontais (Relatórios). Um gráfico exigiria uma biblioteca extra de desenho, e priorizei o CRUD completo e a persistência, que valem mais na avaliação.
- **Filtro por período no Extrato:** a navegação por mês foi feita em Metas e Relatórios; o Extrato mantém busca e filtro por tipo.
- **Exportação em CSV ou PDF, bloqueio por biometria ou senha e notificações locais:** são trabalhos futuros fora do escopo da disciplina; exigem módulos nativos adicionais e não eram requisitos básicos.
- **Integração com o MCP do banco:** fica como trabalho futuro. O app foi planejado para funcionar 100% offline, e conectar a um serviço externo exigiria autenticação, tratamento de dados sensíveis e conexão com a internet, fora do escopo deste projeto.

### Próximas etapas

O APK foi gerado e publicado na [Release v1.0.0](https://github.com/Gabrielmororo180/Dev-Projetos-Dispositivos--moveis/releases/tag/v1.0.0). Falta montar a imagem de destaques e gravar o vídeo de defesa.

---

## Tecnologias e Ferramentas Previstas

- **Ambiente de Desenvolvimento:** Node.js, npm, Expo CLI.
- **Framework Mobile:** [React Native](https://reactnative.dev/) com [Expo](https://expo.dev/) (SDK 57, versão suportada pelo Expo Go das lojas) e TypeScript.
- **Roteamento:** [Expo Router](https://docs.expo.dev/router/introduction/) (File-based routing).
- **Estilização:** [NativeWind](https://www.nativewind.dev/) (Tailwind CSS para React Native).
- **Gerenciamento de Estado:** [Zustand](https://docs.pmnd.rs/zustand) e `@react-native-async-storage/async-storage`.
- **Banco de Dados Local:** [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/) com Repository Pattern.
- **Validação de Schemas:** [Zod](https://zod.dev/).
- **Compilação e Publicação:** [EAS Build](https://docs.expo.dev/build/introduction/).
- **Qualidade de Código:** ESLint (`eslint-config-expo`) e Prettier.

---

## Como executar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior (com npm)
- Aplicativo [Expo Go](https://expo.dev/go) no celular, ou um emulador Android / simulador iOS

### Passo a passo

```bash
# 1. Clonar o repositório
git clone https://github.com/Gabrielmororo180/Dev-Projetos-Dispositivos--moveis.git
cd Dev-Projetos-Dispositivos--moveis

# 2. Instalar as dependências
npm install

# 3. Iniciar o servidor de desenvolvimento
npx expo start
```

Com o servidor rodando, leia o QR Code com o Expo Go (Android) ou com a câmera (iOS), ou pressione `a` para abrir no emulador Android e `w` para abrir no navegador.

### Scripts úteis

| Comando | Descrição |
| :--- | :--- |
| `npm start` | Inicia o servidor do Expo |
| `npm run android` | Abre o app no emulador Android |
| `npm run web` | Abre o app no navegador |
| `npm run lint` | Verifica o código com ESLint |
| `npm run typecheck` | Verifica os tipos com TypeScript |
| `npm run format` | Formata o código com Prettier |

### Gerar o APK (EAS Build)

É necessário ter uma conta no [Expo](https://expo.dev/). Depois de `npx eas-cli login`:

```bash
# primeira vez: cria o projeto na conta Expo e grava o id no app.json
npx eas-cli init

# gera o APK Android (perfil preview) na nuvem do EAS
npx eas-cli build --platform android --profile preview

# ou gera o APK na própria máquina (exige JDK 17 e Android SDK)
npx eas-cli build --platform android --profile preview --local
```

Ao final da build, o EAS mostra o link para baixar o `.apk`, que pode ser instalado diretamente em um celular Android.
