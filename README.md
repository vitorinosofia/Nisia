# nísia

Plataforma de orientação profissional voltada a mulheres que desejam entrar, permanecer ou avançar no mercado de trabalho.

> Da experiência que a usuária já possui até o próximo passo concreto: o nísia analisa currículos, compara experiências com vagas, organiza oportunidades e conecta o aprendizado a trilhas e cursos.

[![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)

---

## Sumário

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Configuração inicial](#configuração-inicial)
- [Como executar o projeto](#como-executar-o-projeto)
- [Navegação da aplicação](#navegação-da-aplicação)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Supabase](#supabase)
- [API FastAPI](#api-fastapi)
- [Scripts disponíveis](#scripts-disponíveis)
- [Qualidade e validação](#qualidade-e-validação)
- [Estrutura de dados](#estrutura-de-dados)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Deploy](#deploy)
- [Solução de problemas](#solução-de-problemas)
- [Contribuição](#contribuição)

---

## Visão geral

O nísia transforma dados profissionais em uma jornada objetiva de desenvolvimento de carreira.

O fluxo principal é:

1. A usuária cria uma conta ou entra na plataforma.
2. Envia um currículo em PDF, utiliza texto salvo ou informa a própria experiência.
3. Informa a descrição de uma vaga.
4. O sistema compara o currículo com os requisitos da vaga.
5. É exibido um resultado com aderência, habilidades já evidenciadas, lacunas e plano de estudo.
6. A usuária pode explorar vagas, trilhas, cursos e acompanhar seu progresso.

O projeto foi organizado para separar claramente:

- Interface e experiência do usuário;
- Serviço Python de análise;
- Banco de dados, autenticação, armazenamento e Edge Functions do Supabase;
- Configurações de editor e ferramentas de desenvolvimento.

---

## Funcionalidades

### Análise de currículo

- Upload de PDF com limite de 10 MB.
- Extração local do texto de PDFs pesquisáveis no navegador.
- Inserção ou edição manual do texto do currículo.
- Utilização de currículos previamente salvos na conta.
- Comparação com título, URL e descrição da vaga.
- Geração de:
  - pontuação de aderência;
  - resumo da compatibilidade;
  - habilidades correspondentes;
  - habilidades ausentes;
  - plano de estudos.
- Consentimento explícito antes do envio dos dados para análise.

### Autenticação e perfil

- Cadastro e autenticação por Supabase Auth.
- Recuperação de senha.
- Perfil com nome, cargo de interesse, nível atual e LinkedIn.
- Lista de currículos associados à conta.
- Salvamento de currículos em PDF ou texto.
- Exclusão de currículos e gerenciamento de arquivos no Storage.

### Vagas

- Consulta de vagas persistidas no Supabase.
- Sincronização por meio da Edge Function `sync-jobs`.
- Integração com fontes Gupy e JSearch.
- Filtros por categoria e busca textual.
- Classificação por Frontend, Backend & Dados, QA & Dados e DevOps & Cloud.
- Envio de vaga diretamente para o fluxo de análise.

### Trilhas e cursos

- Trilhas organizadas por módulos e aulas.
- Conteúdo didático com leitura, desafios e provas.
- Cursos adicionais obtidos pela tabela `courses`.
- Acompanhamento de aulas concluídas por usuário.
- Interface preparada para filtros, busca e recomendação.

---

## Arquitetura

```mermaid
flowchart LR
    U[Usuária] --> F[Frontend React + Vite]
    F --> SA[Supabase Auth]
    F --> SD[Supabase Database]
    F --> SS[Supabase Storage]
    F --> EF[Supabase Edge Functions]
    EF --> AI[Google Gemini]
    EF --> JOBS[Gupy + JSearch]
    F --> PY[FastAPI opcional]
    PY --> PDF[pypdf]
    PY --> AI
```

### Fluxo de análise

O frontend pode processar PDFs no navegador e enviar os dados para a Edge Function `analyze-resume`. O serviço Supabase pode registrar o resultado em `analyses` para usuárias autenticadas.

Uma API Python separada também oferece endpoints equivalentes para extração de PDF e análise. Ela pode ser usada por testes locais, integrações independentes ou evolução da plataforma.

### Separação de responsabilidades

| Camada | Responsabilidade |
|---|---|
| `frontend/` | Interface, rotas, estado, autenticação de cliente e chamadas de serviço |
| `backend/` | Serviço HTTP Python/FastAPI, extração de PDF e integração com Gemini |
| `supabase/functions/` | Processamento serverless, sincronização de vagas e análise remota |
| `supabase/migrations/` | Evolução do esquema PostgreSQL |
| `.vscode/` | Ambiente de desenvolvimento local para Python e Deno |

---

## Estrutura do repositório

```text
nisia/
├── frontend/
│   ├── public/                 # Arquivos estáticos e .htaccess
│   ├── src/
│   │   ├── assets/             # Recursos visuais do código
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── data/
│   │   │   └── courses/        # Dados locais de trilhas e aulas
│   │   ├── hooks/              # Hooks React
│   │   ├── lib/                # Supabase, Firebase e utilitários
│   │   ├── pages/              # Páginas associadas às rotas
│   │   └── types/              # Tipos TypeScript compartilhados
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig*.json
│   └── vite.config.ts
├── backend/
│   ├── app/
│   │   ├── main.py             # Aplicação FastAPI
│   │   ├── schemas.py          # Modelos Pydantic
│   │   └── __init__.py
│   ├── .env.example
│   ├── requirements.txt
│   └── .venv/                  # Ambiente local; ignorado pelo Git
├── supabase/
│   ├── functions/
│   │   ├── analyze-resume/
│   │   └── sync-jobs/
│   └── migrations/
├── .vscode/
│   ├── settings.json
│   └── extensions.json
├── .gitignore
├── package.json                # Comandos centralizados do workspace
└── README.md
```

---

## Tecnologias

### Frontend

- React 19
- TypeScript
- Vite 8
- React Router
- Tailwind CSS 4 por meio do plugin Vite
- Supabase JavaScript
- Firebase Authentication SDK, disponível como integração auxiliar
- pdf.js
- Lucide React

### Backend

- Python
- FastAPI
- Uvicorn
- Pydantic
- HTTPX
- pypdf
- python-dotenv
- python-multipart

### Plataforma

- Supabase Auth
- Supabase PostgreSQL
- Supabase Storage
- Supabase Edge Functions em Deno
- Google Gemini
- Gupy e JSearch

---

## Pré-requisitos

- Node.js 20 ou superior.
- npm 10 ou superior.
- Python 3.10 ou superior.
- Conta e projeto no Supabase.
- Chave da API Google Gemini.
- Para sincronização de vagas, chave opcional do JSearch.
- PowerShell no Windows ou terminal compatível no ambiente utilizado.

---

## Configuração inicial

### 1. Clonar o repositório

```powershell
git clone <URL_DO_REPOSITORIO>
cd nisia
```

### 2. Instalar as dependências do frontend

Na raiz do repositório:

```powershell
npm run frontend:install
```

### 3. Configurar o frontend

```powershell
Copy-Item frontend\.env.example frontend\.env
```

Preencha as variáveis de [frontend/.env.example](frontend/.env.example).

### 4. Criar o ambiente Python

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
cd ..
```

Caso o PowerShell bloqueie a ativação do ambiente, consulte [Solução de problemas](#solução-de-problemas).

### 5. Configurar o backend Python

Preencha `backend/.env` com a chave Gemini e ajuste os originais permitidos pelo CORS.

### 6. Configurar o Supabase

No projeto Supabase:

1. Aplique as migrations.
2. Crie as tabelas usadas pela aplicação, caso ainda não existam.
3. Crie o bucket Storage `resumes`.
4. Configure políticas RLS adequadas.
5. Implante as Edge Functions.
6. Cadastre os Secrets necessários.

Os detalhes estão em [Supabase](#supabase).

---

## Como executar o projeto

### Executar frontend e backend separadamente

Abra dois terminais na raiz do repositório.

#### Terminal 1 — frontend

```powershell
npm run frontend:dev
```

A aplicação fica disponível em `http://localhost:5173` por padrão.

#### Terminal 2 — backend Python

```powershell
npm run backend:dev
```

A API fica disponível em `http://127.0.0.1:8000`.

Documentação automática:

- Swagger UI: `http://127.0.0.1:8000/docs`
- OpenAPI JSON: `http://127.0.0.1:8000/openapi.json`
- Health check: `http://127.0.0.1:8000/health`

### Executar diretamente pelo frontend

```powershell
cd frontend
npm install
npm run dev
```

### Executar diretamente pelo backend

```powershell
cd backend
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

---

## Navegação da aplicação

| Caminho | Página | Finalidade |
|---|---|---|
| `/` | Início | Apresentação da plataforma e acesso às principais ações |
| `/entrar` | Entrar | Login, cadastro e recuperação de senha |
| `/analise` | Análise | Upload do currículo e descrição da vaga |
| `/resultado` | Resultado | Apresentação do resultado da análise |
| `/curriculo/montar` | Montar currículo | Redireciona para o perfil, onde o currículo pode ser gerenciado |
| `/curriculo/adaptar` | Adaptar currículo | Adaptação do currículo para uma vaga |
| `/vagas` | Vagas | Busca, filtros e sincronização de vagas |
| `/trilhas` | Trilhas | Catálogo de trilhas de estudo |
| `/trilhas/:slug` | Detalhe da trilha | Módulos, aulas e progresso |
| `/cursos` | Cursos | Catálogo de cursos |
| `/cursos/:slug` | Detalhe do curso | Conteúdo da trilha correspondente |
| `/perfil` | Perfil | Dados pessoais, currículos e conta |

### Percurso recomendado

1. Acesse `/`.
2. Entre ou crie sua conta em `/entrar`.
3. Vá até `/perfil` para salvar seus dados e currículo.
4. Abra `/analise`.
5. Anexe um currículo ou selecione um currículo já salvo.
6. Cole a descrição da vaga ou selecione uma vaga existente.
7. Autorize o uso dos dados e envie a análise.
8. Consulte `/resultado`.
9. Explore `/trilhas` e `/cursos` para transformar lacunas em plano de aprendizado.

---

## Variáveis de ambiente

### Frontend: `frontend/.env`

| Variável | Obrigatória | Uso |
|---|---:|---|
| `VITE_SUPABASE_URL` | Sim | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Sim | Chave pública do cliente Supabase |
| `VITE_FIREBASE_API_KEY` | Não* | Configuração auxiliar do Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Não* | Domínio de autenticação Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Não* | ID do projeto Firebase |
| `VITE_FIREBASE_APP_ID` | Não* | ID da aplicação Firebase |

\* O fluxo atual de autenticação da interface utiliza Supabase. As variáveis Firebase permanecem disponíveis para o helper existente em `frontend/src/lib/firebase.ts`.

Nunca coloque a service role key ou outro segredo administrativo no frontend.

### Backend Python: `backend/.env`

| Variável | Padrão | Uso |
|---|---|---|
| `GEMINI_API_KEY` | vazio | Chave da API Gemini |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Modelo usado pela API Python |
| `CORS_ORIGINS` | origens locais 5173 e 4173 | Lista separada por vírgulas das origens permitidas |

### Secrets das Edge Functions

| Secret | Uso |
|---|---|
| `GEMINI_API_KEY` | Análise de currículo na Edge Function |
| `SUPABASE_URL` | URL do projeto, normalmente já disponível |
| `SUPABASE_ANON_KEY` | Identificação pública da requisição |
| `SUPABASE_SERVICE_ROLE_KEY` | Operações administrativas necessárias ao sync de vagas |
| `JSEARCH_API_KEY` | Fonte opcional de vagas JSearch |

---

## Supabase

### Migration existente

A migration:

```text
supabase/migrations/20261224_jobs_sync.sql
```

adiciona campos necessários ao catálogo de vagas:

- `external_id`
- `source_name`
- `apply_url`
- `category`
- `posted_at`
- `last_seen_at`

Ela também cria índices para identificador externo e ordenação por sincronização.

### Tabelas utilizadas

| Tabela | Uso |
|---|---|
| `profiles` | Dados públicos do perfil |
| `resumes` | Metadados e texto dos currículos |
| `analyses` | Histórico de análises |
| `jobs` | Catálogo de vagas |
| `courses` | Catálogo externo de cursos |
| `track_progress` | Progresso das trilhas por usuário |

Os nomes e relações finais devem ser validados no schema real do projeto antes do deploy.

### Storage

O frontend utiliza o bucket `resumes` para PDFs associados à conta.

Políticas recomendadas:

- Usuárias autenticadas podem enviar arquivos somente em sua própria pasta.
- Usuárias autenticadas podem ler e excluir seus próprios arquivos.
- Operações administrativas não devem confiar no navegador.
- Os nomes de arquivo devem ser sanitizados antes do upload.

### Edge Functions

```powershell
supabase functions deploy analyze-resume
supabase functions deploy sync-jobs
```

Para executar localmente:

```powershell
supabase functions serve analyze-resume --env-file supabase/functions/.env
supabase functions serve sync-jobs --env-file supabase/functions/.env
```

Não commit secrets dentro de arquivos versionados.

---

## API FastAPI

### Integração com Google Gemini

O backend Python usa a API Google Gemini para:

- gerar a análise comparativa entre currículo e vaga;
- identificar habilidades correspondentes e lacunas;
- produzir o plano de estudo;
- gerar uma versão adaptada do currículo.

A configuração é carregada de `backend/.env`, que não é versionado:

```env
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
```

O modelo pode ser alterado em `GEMINI_MODEL`. O FastAPI usa a chave pelo cabeçalho `x-goog-api-key` no endpoint de geração:

```text
https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent
```

Sem `GEMINI_API_KEY`, os endpoints de análise e adaptação retornam erro HTTP 500. A chave real não deve ser armazenada no código ou no README.

As Edge Functions do Supabase usam também `GEMINI_API_KEY`, cadastrada como Secret no projeto. O arquivo `supabase/functions/analyze-resume/index.ts` utiliza `gemini-3.5-flash-lite` por enquanto, enquanto o backend Python usa `gemini-2.5-flash` por padrão.

### `GET /health`

Verifica se o serviço está iniciado.

Exemplo:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

Resposta esperada:

```json
{
  "status": "ok",
  "engine": "fastapi"
}
```

### `POST /extract-pdf`

Recebe um PDF como `multipart/form-data`.

- Campo: `file`
- Limite: 10 MB
- Tipos aceitos: `application/pdf` ou `application/octet-stream`
- Retorno: nome do arquivo, número de páginas e texto extraído

```powershell
curl.exe -F "file=@C:\caminho\curriculo.pdf" http://127.0.0.1:8000/extract-pdf
```

### `POST /analyze-resume`

Recebe currículo e descrição da vaga em JSON.

Campos esperados:

- `resume_text`
- `job_description`
- `job_title` opcional
- `job_url` opcional

### `POST /adapt-resume`

Recebe currículo e vaga e solicita uma adaptação baseada exclusivamente nas informações fornecidas.

Campos esperados:

- `resume_text`
- `job_description`
- `job_title` opcional
- `matched_skills`
- `missing_skills`

---

## Scripts disponíveis

### Workspace raiz

| Comando | Resultado |
|---|---|
| `npm run frontend:install` | Instala dependências do frontend |
| `npm run frontend:dev` | Inicia o Vite |
| `npm run frontend:build` | Executa TypeScript e gera o build |
| `npm run frontend:lint` | Executa o Oxlint no frontend |
| `npm run frontend:preview` | Serve localmente o build de produção |
| `npm run backend:install` | Instala dependências Python no `.venv` |
| `npm run backend:dev` | Inicia FastAPI com reload |
| `npm run dev` | Alias para o frontend |
| `npm run build` | Alias para o build do frontend |

### Frontend

Dentro de `frontend/`:

```powershell
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

Dentro de `backend/`:

```powershell
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

---

## Qualidade e validação

### Build do frontend

```powershell
npm run frontend:build
```

Esse comando executa a compilação TypeScript em modo projeto e o build Vite.

### Lint do frontend

```powershell
npm run frontend:lint
```

### Health da API

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
```

### Checklist manual

Antes de concluir uma alteração, verifique:

- Login, logout e recuperação de senha.
- Upload e leitura de PDF.
- Análise com currículo salvo e currículo novo.
- Navegação entre todas as rotas.
- Sincronização e filtro de vagas.
- Persistência de progresso das trilhas.
- Leitura e exclusão de currículos no perfil.
- Configuração correta de CORS.
- Ausência de secrets no console, commits e logs.

---

## Estrutura de dados

### Currículos

- `resumes` guarda metadados e texto extraído.
- Arquivos PDF são armazenados no Storage.
- O registro ativo pode ser referenciado pelo perfil.

### Análises

- `analyses` guarda o resultado associado ao usuário quando autenticado.
- Os campos incluem título da vaga, descrição, pontuação, correspondências, lacunas e plano.

### Vagas

- `jobs` concentra vagas sincronizadas.
- `external_id` evita duplicação entre sincronizações.
- `last_seen_at` controla o ciclo de atualização.

### Trilhas

- Os dados principais das trilhas podem ser locais em `frontend/src/data/courses/`.
- Tipos compartilhados ficam em `frontend/src/types/tracks.ts`.
- O progresso autenticado é persistido em `track_progress`.

---

## Segurança e privacidade

- Nenhum `.env`, `.env.*` ou secret real deve ser commitado.
- Apenas `.env.example` deve permanecer versionado.
- `.venv/`, `node_modules/`, `dist/` e `__pycache__/` devem permanecer ignorados pelo Git.
- A `SUPABASE_SERVICE_ROLE_KEY` nunca deve ser exposta ao navegador.
- A análise deve usar somente fatos fornecidos pela usuária.
- Currículos e vagas devem ser enviados com consentimento explícito.
- Chaves públicas podem ser usadas no frontend, mas devem estar protegidas por RLS.
- Configure CORS com origens confiáveis, não use curingas em produção sem necessidade.
- Valide limites de upload e tamanho de requisição.

---

## Deploy

### Frontend

O frontend é uma aplicação Vite. Gere o artefato com:

```powershell
npm run frontend:build
```

O resultado será criado em `frontend/dist/`.

Em hospedagens Apache, o arquivo `frontend/public/.htaccess` ajuda a redirecionar rotas de navegador para `index.html`. Confirme que o provedor permite e processa `.htaccess`.

Configure no provedor:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- Variáveis Firebase, caso utilizadas

### Backend Python

Publique o diretório `backend/` em um ambiente Python compatível com FastAPI e Uvicorn.

Exemplo de inicialização:

```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Configure:

- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `CORS_ORIGINS` com os domínios reais do frontend
- HTTPS na camada pública

### Supabase

1. Faça deploy das migrations.
2. Verifique tabelas, bucket e RLS.
3. Faça deploy das duas Edge Functions.
4. Configure todos os Secrets no painel do projeto.
5. Teste cada função em ambiente publicado.

---

## Solução de problemas

### O frontend não inicia

```powershell
npm run frontend:install
npm run frontend:dev
```

Confirme que o diretório `frontend/node_modules/` foi criado e que `frontend/.env` existe.

### Erro “Module not found”

Execute a instalação a partir da raiz:

```powershell
npm run frontend:install
```

Evite manter duas instalações ou lockfiles inconsistentes.

### Erro ao ativar o ambiente virtual no Windows

Se o PowerShell bloquear scripts:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\backend\.venv\Scripts\Activate.ps1
```

Isso altera apenas a sessão atual.

### Supabase não inicializa no navegador

Confira:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- URL correta sem barra ou espaçamento inesperado
- Políticas RLS que permitem a operação

### PDF não é processado

- Confirme que o arquivo é PDF.
- Limite máximo: 10 MB.
- PDFs escaneados podem não conter texto selecionável.
- Permita inserção manual do texto como alternativa.
- Confirme que `python-multipart` está instalado no backend.

### Erro de CORS

O backend lê `CORS_ORIGINS` e aceita uma lista separada por vírgulas. Inclua protocolo e porta exatos, por exemplo:

```env
CORS_ORIGINS=https://nisia.exemplo,http://localhost:5173
```

### Edge Function não responde

Verifique:

- Deploy da função.
- Nome da função no `supabase.functions.invoke`.
- Secret `GEMINI_API_KEY`.
- Logs da função no Supabase.
- Permissão de rede para o serviço externo.

### Sincronização de vagas limitada

A função `sync-jobs` evita sincronizar novamente dentro de 24 horas quando encontra uma sincronização recente.

Para testes, aguarde o período ou revise o estado da tabela `jobs`.

---

## Contribuição

1. Crie uma branch a partir da branch principal.
2. Preserve a separação entre frontend, backend e Supabase.
3. Não commit secrets, arquivos temporários ou builds.
4. Mantenha tipos compartilhados coerentes no frontend.
5. Atualize esta documentação quando adicionar rotas, serviços ou variáveis.
6. Execute build, lint e health checks antes de abrir o merge.

### Convenção de alterações

- Commits pequenos e com objetivo único.
- Nomes descritivos em português ou inglês.
- Não misturar reorganização estrutural com mudança funcional não relacionada.
- Documentar mudanças de schema em `supabase/migrations/`.

---

## Licença

Defina a licença oficial do projeto antes da distribuição pública.*** End Patch
README.md
