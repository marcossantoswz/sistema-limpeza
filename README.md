# Sistema de Limpeza

Aplicação web para organizar a rotina de limpeza de uma república ou apartamento compartilhado. O projeto distribui tarefas semanais entre os moradores, registra conclusões, controla pendências e mantém rankings transparentes de participação.

**Aplicação:** https://sistema-limpeza-alpha.vercel.app/

## Visão geral

O Sistema de Limpeza centraliza as informações da casa em uma interface simples e responsiva. Além de mostrar a escala da semana, a plataforma permite acompanhar o histórico, administrar moradores e tarefas e registrar itens necessários para a manutenção do apartamento.

A distribuição das tarefas é feita por um algoritmo que considera carga acumulada, histórico de folgas, tarefas realizadas anteriormente, responsabilidades pendentes e o lado do apartamento associado a alguns moradores.

## Funcionalidades

- Geração automática da escala semanal
- Visualização das tarefas e folgas de cada morador
- Registro de tarefas concluídas ou pendentes
- Ajuste administrativo das escalas e atribuições
- Cadastro e desativação de moradores
- Cadastro e desativação de tarefas
- Controle da lista compartilhada de compras
- Ranking geral de participação
- Ranking de moradores com pendências
- Histórico semanal consultável
- Área administrativa protegida por autenticação
- Interface adaptada para desktop e dispositivos móveis

## Tecnologias

- React 19
- TypeScript
- Vite
- React Router
- Tailwind CSS 4
- Supabase
- Lucide React
- Oxlint

## Como funciona a distribuição

A regra principal está em `src/utils/scheduler/schedulerAlgorithm.ts`.

O algoritmo utiliza o histórico da aplicação para:

1. Manter um equilíbrio entre o peso acumulado das tarefas.
2. Evitar repetições consecutivas sempre que houver alternativas.
3. Distribuir folgas com base no tempo sem folga e no histórico geral.
4. Penalizar moradores com tarefas não concluídas.
5. Respeitar a restrição de lado dos banheiros, quando aplicável.
6. Bloquear na tarefa seguinte quem deixou uma tarefa pendente, exceto o caso específico de lixo.
7. Impedir folga para moradores com pagamento marcado como pendente.

Cada tarefa possui um peso. Tarefas com maior peso recebem mais influência no cálculo da carga acumulada.

## Estrutura do projeto

```text
src/
  components/          Componentes de interface e layout
  contexts/            Contexto de autenticação
  hooks/               Busca e atualização de dados
  pages/               Páginas da aplicação
  services/            Configuração do Supabase e integrações
  types/               Tipagens compartilhadas
  utils/               Algoritmos e utilitários
  App.tsx              Configuração das rotas
  main.tsx             Inicialização da aplicação
```

## Pré-requisitos

- Node.js 20 ou superior
- npm
- Conta e projeto configurados no Supabase

## Configuração local

### 1. Clonar o projeto

```bash
git clone https://github.com/marcossantoswz/sistema-limpeza.git
cd sistema-limpeza
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Configurar o ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_publica_anonima
```

Utilize as credenciais disponíveis em **Supabase Dashboard > Project Settings > API**.

### 4. Configurar o banco

O projeto espera, no Supabase, os seguintes recursos:

| Recurso | Finalidade |
| --- | --- |
| `moradores` | Cadastro dos moradores e suas configurações |
| `tarefas` | Cadastro das tarefas e seus pesos |
| `semanas` | Controle das semanas atual e arquivadas |
| `atribuicoes` | Relação entre moradores, tarefas e semanas |
| `lista_compras` | Itens da lista compartilhada |
| `mural` | Mensagens exibidas na página inicial |
| `caixa_apartamento` | Informações financeiras da república |
| `vw_ranking_moradores` | View utilizada pelo ranking |

Configure tabelas, permissões e políticas RLS de acordo com o uso da residência. Para o acesso administrativo, configure o Authentication do Supabase e crie um usuário com permissões compatíveis com o painel.

### 5. Iniciar a aplicação

```bash
npm run dev
```

Por padrão, o Vite disponibiliza o projeto em:

```text
http://localhost:5173
```

## Comandos disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Executa a verificação TypeScript e gera a versão de produção |
| `npm run lint` | Executa o Oxlint |
| `npm run preview` | Serve localmente a versão compilada |

## Rotas da aplicação

| Rota | Conteúdo |
| --- | --- |
| `/` | Página inicial e mural |
| `/tarefas` | Escala da semana |
| `/compras` | Lista compartilhada de compras |
| `/ranking` | Ranking geral |
| `/ranking-da-vergonha` | Moradores com maior índice de pendências |
| `/historico` | Histórico e edição de semanas |
| `/admin` | Administração de moradores e tarefas |
| `/login` | Login administrativo |

## Build e publicação

Para gerar os arquivos de produção:

```bash
npm run build
```

O conteúdo compilado será criado no diretório `dist/`.

Ao publicar em Vercel ou em outro provedor, configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no ambiente de deploy.
