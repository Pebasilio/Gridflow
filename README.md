<div align="center">

# 🔲 Gridflow

**Aplicação web full-stack com autenticação, construída com Node.js, Express e SQLite.**

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![Node](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

</div>

---

> ⚠️ **Projeto em desenvolvimento.** Esta aplicação ainda não foi finalizada — funcionalidades estão sendo implementadas incrementalmente e a documentação pode mudar conforme o projeto evolui. Contribuições, sugestões e feedback são muito bem-vindos!

---

## 📖 Sumário

- [Sobre o Projeto](#-sobre-o-projeto)
- [Stack de Tecnologias](#-stack-de-tecnologias)
- [Arquitetura](#-arquitetura)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Como Executar](#-como-executar)
- [Scripts Disponíveis](#-scripts-disponíveis)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Endpoints da API](#-endpoints-da-api)
- [Segurança](#-segurança)
- [Roadmap](#-roadmap)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)
- [Contato](#-contato)

---

## 🎯 Sobre o Projeto

O **Gridflow** é uma aplicação web full-stack desenvolvida com foco em organização e fluxo visual de informações em formato de grade (*grid*). O projeto combina um backend em **Node.js/Express** com um frontend estático (HTML, CSS e JavaScript puro), servindo como base para uma plataforma que envolve autenticação de usuários e persistência em banco de dados relacional leve via **sql.js**.

O objetivo principal é construir uma aplicação leve, performática e fácil de implantar, aplicando boas práticas de segurança (hash de senhas com `bcryptjs` e autenticação stateless com JWT) e uma arquitetura simples e direta, ideal para fins de estudo, portfólio e evolução incremental.

---

## 🛠 Stack de Tecnologias

### Backend
| Tecnologia | Versão | Finalidade |
|------------|--------|------------|
| [**Node.js**](https://nodejs.org/) | 18+ | Runtime JavaScript server-side |
| [**Express**](https://expressjs.com/) | ^4.18.2 | Framework web minimalista para rotas e middleware |
| [**sql.js**](https://sql.js.org/) | ^1.10.3 | SQLite compilado para JavaScript (WebAssembly) |
| [**bcryptjs**](https://github.com/dcodeIO/bcrypt.js) | ^2.4.3 | Hash seguro de senhas com salt |
| [**jsonwebtoken**](https://github.com/auth0/node-jsonwebtoken) | ^9.0.2 | Geração e validação de tokens JWT |
| [**cors**](https://github.com/expressjs/cors) | ^2.8.5 | Middleware para Cross-Origin Resource Sharing |

### Frontend
- **HTML5** — estrutura semântica das páginas
- **CSS3** — estilização, layout responsivo e grid system
- **JavaScript (Vanilla)** — lógica client-side e consumo da API

---

## 🏗 Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENTE                             │
│   (Browser — HTML + CSS + JS servidos estaticamente)        │
└───────────────────────────┬─────────────────────────────────┘
                            │
                   HTTP/JSON (fetch + JWT)
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    SERVIDOR EXPRESS                         │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐    │
│  │   Rotas     │→ │  Middlewares │→ │   Controllers    │    │
│  │  (/api/*)   │  │  (CORS, JWT) │  │  (lógica de neg.)│    │
│  └─────────────┘  └──────────────┘  └────────┬─────────┘    │
│                                              │              │
│                                   ┌──────────▼─────────┐    │
│                                   │   sql.js (SQLite)  │    │
│                                   │  Persistência DB   │    │
│                                   └────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

O servidor Express atua como **API REST** e também serve o conteúdo estático do frontend via `express.static("public")`, eliminando a necessidade de um servidor web separado.

---

## 📁 Estrutura de Pastas

```
Gridflow/
├── .vscode/                 # Configurações do editor (VS Code)
├── public/                  # Arquivos estáticos do frontend
│   ├── index.html           # Página principal
│   ├── css/                 # Folhas de estilo
│   └── js/                  # Scripts client-side
├── .gitignore               # Arquivos/pastas ignorados pelo Git
├── package.json             # Manifesto do projeto e dependências
├── package-lock.json        # Lockfile de dependências (determinístico)
├── server.js                # Ponto de entrada do servidor Express
└── README.md                # Este arquivo
```

---

## ✅ Pré-requisitos

Antes de começar, garanta que você tenha instalado:

- [**Node.js**](https://nodejs.org/) versão **18.x** ou superior
- [**npm**](https://www.npmjs.com/) (vem junto com o Node) ou [**yarn**](https://yarnpkg.com/)
- [**Git**](https://git-scm.com/) para clonar o repositório

Verifique as versões instaladas:
```bash
node --version
npm --version
git --version
```

---

## 🚀 Instalação

Clone o repositório e instale as dependências:

```bash
# 1. Clonar o projeto
git clone https://github.com/Pebasilio/Gridflow.git

# 2. Entrar na pasta
cd Gridflow

# 3. Instalar dependências
npm install
```

---

## ▶️ Como Executar

Após instalar as dependências, inicie o servidor:

```bash
npm start
```

O servidor ficará disponível por padrão em:

```
http://localhost:3000
```

> Caso a porta padrão esteja ocupada, você pode defini-la via variável de ambiente `PORT` (veja a próxima seção).

---

## 📜 Scripts Disponíveis

Os scripts definidos em `package.json`:

| Script | Comando | Descrição |
|--------|---------|-----------|
| `start` | `node server.js` | Inicia o servidor em modo produção |

> 🔧 *Scripts de desenvolvimento (como `dev` com `nodemon`) e testes automatizados serão adicionados em versões futuras.*

---

## 🔐 Variáveis de Ambiente

Para o funcionamento correto do sistema de autenticação, recomenda-se criar um arquivo `.env` na raiz do projeto (não versionado) com as seguintes variáveis:

```env
# Porta em que o servidor irá rodar
PORT=3000

# Chave secreta usada para assinar os JWTs
# (use uma string longa, aleatória e secreta em produção)
JWT_SECRET=sua_chave_super_secreta_aqui

# Tempo de expiração do token (opcional)
JWT_EXPIRES_IN=1d
```

> ⚠️ **Nunca commite o arquivo `.env`.** Ele já deve estar listado no `.gitignore`.

---

## 🌐 Endpoints da API

> 🚧 *As rotas abaixo refletem a estrutura planejada. Algumas podem ainda não estar implementadas.*

### Autenticação

| Método | Rota | Descrição | Auth? |
|--------|------|-----------|-------|
| `POST` | `/api/auth/register` | Cadastra um novo usuário | ❌ |
| `POST` | `/api/auth/login` | Autentica e retorna JWT | ❌ |
| `GET`  | `/api/auth/me` | Retorna dados do usuário autenticado | ✅ |

### Exemplo de requisição — Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "usuario@exemplo.com",
  "password": "minhaSenha123"
}
```

**Resposta esperada:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "usuario@exemplo.com"
  }
}
```

Requisições autenticadas devem incluir o header:
```
Authorization: Bearer <token>
```

---

## 🛡 Segurança

O projeto adota as seguintes práticas:

- ✅ **Hash de senhas com bcrypt** — senhas nunca são armazenadas em texto plano
- ✅ **Autenticação stateless via JWT** — tokens assinados com chave secreta
- ✅ **CORS configurável** — controle sobre quais origens podem consumir a API
- ✅ **`.gitignore`** — arquivos sensíveis (como `.env` e `node_modules`) fora do versionamento

> 🔄 *Melhorias planejadas: rate limiting, helmet, validação de entrada com Zod/Joi e refresh tokens.*

---

## 🗺 Roadmap

- [x] Setup inicial do projeto (Express + sql.js)
- [x] Estrutura básica de pastas (`public` + `server.js`)
- [x] Integração de dependências de autenticação (JWT + bcrypt)
- [ ] Implementação completa das rotas de autenticação
- [ ] Persistência e migrations do banco de dados
- [ ] Interface frontend completa e responsiva
- [ ] Dashboard principal com grid dinâmico
- [ ] Validação de dados de entrada
- [ ] Tratamento padronizado de erros
- [ ] Testes automatizados (unitários e de integração)
- [ ] Dockerização do projeto
- [ ] Deploy em ambiente de produção
- [ ] Documentação da API com Swagger/OpenAPI
---

## 👤 Contato

**Pedro** — *Estudante de Engenharia de Software na Universidade Positivo*

- 💻 GitHub: [@Pebasilio](https://github.com/Pebasilio)
- 🔗 LinkedIn: *https://www.linkedin.com/in/pedro-henrique-basilio-t/*
- 📧 E-mail: *pepehtrindade@gmail.com*

---

<div align="center">


⭐ Se este projeto te ajudou de alguma forma, considere deixar uma estrela no repositório!

</div>
