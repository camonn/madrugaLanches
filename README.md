# Lanche da Madruga — Cardápio Digital

[![CI](https://github.com/camonn/lanche-da-madruga/actions/workflows/ci.yml/badge.svg)](https://github.com/camonn/lanche-da-madruga/actions/workflows/ci.yml)

Aplicativo de pedidos para lanchonetes. O **cliente** monta o pedido pelo celular e a **lanchonete** gerencia tudo em um painel: recebe os pedidos, atualiza o status e marca itens como esgotados em tempo real.

Projeto da disciplina **Programação para Dispositivos Móveis e Projeto Extensionista IV — Empreendedorismo e Inovação** (UNIESP, Sistemas para Internet, 2026.2).

## Funcionalidades

**Cliente**
- Login com nome e celular (cadastro automático no primeiro acesso)
- Cardápio por categorias: Hambúrgueres, Pizzas, Pastéis, Porções, Bebidas e Sobremesas
- Carrinho com quantidade de 1 a 99, subtotal por item e total automático
- Guardanapo, observações, entrega (endereço completo) ou retirada no local
- Pagamento por Pix (simulado), cartão (crédito/débito + bandeira) ou dinheiro com cálculo de troco
- Acompanhamento do pedido em tempo real e histórico de pedidos

**Lanchonete (administrador)**
- Indicadores do dia: pedidos em aberto, pedidos, faturamento e itens esgotados
- Aviso de novo pedido e avanço de status (preparo → pronto/saiu para entrega → entregue) ou cancelamento
- Cadastro, edição e exclusão de itens
- Item esgotado com um toque: some do cardápio do cliente e sai do carrinho de quem já tinha adicionado

## Arquitetura

```mermaid
flowchart LR
  subgraph App["📱 App (React Native + Expo)"]
    T[Telas<br/>features/*/screens] --> C[Contexts<br/>Auth · Cart · Navigation]
    T --> S[services/api]
  end
  subgraph API["🖥️ API (Node.js + Express)"]
    R[routes] --> CT[controllers] --> SV[services<br/>regras de negócio] --> RP[repositories]
    V[validators] -.-> CT
    M[middlewares<br/>auth · erros · log] -.-> R
  end
  S -- "HTTP / JSON<br/>/api/*" --> R
  RP --> DB[(SQLite)]
```

| Camada | Tecnologia |
|---|---|
| App mobile | React Native 0.88, Expo SDK 58, AsyncStorage |
| API | Node.js 24, Express 5, API REST |
| Banco de dados | SQLite (via sql.js, sem compilação nativa) |
| Testes | Jest + Supertest (API) · Jest + jest-expo (app) |
| Qualidade | ESLint · SonarQube Cloud |
| Infra | Docker · Docker Compose · GitHub Actions · EAS Build (APK) |

### Estrutura de pastas

```
lanche-da-madruga/
├── backend/                     API REST
│   ├── src/
│   │   ├── app.js               monta o Express (middlewares + rotas)
│   │   ├── server.js            inicia o banco e o servidor
│   │   ├── config/              variáveis de ambiente (.env) e dados da loja
│   │   ├── database/            conexão, schema das tabelas e dados iniciais
│   │   ├── routes/              definição dos endpoints
│   │   ├── controllers/         recebem a requisição e devolvem a resposta
│   │   ├── services/            regras de negócio (totais, troco, fluxo de status)
│   │   ├── repositories/        acesso ao banco (SQL)
│   │   ├── validators/          validação dos dados de entrada
│   │   ├── middlewares/         autenticação, tratamento de erros, log
│   │   └── utils/               erros, hash de senha, formatadores
│   ├── tests/
│   │   ├── unit/                regras de negócio e validações
│   │   └── api/                 testes de integração dos endpoints
│   └── Dockerfile
├── mobile/                      App React Native
│   ├── App.js                   providers + navegação
│   ├── src/
│   │   ├── features/            uma pasta por funcionalidade
│   │   │   ├── auth/            login e configuração do servidor
│   │   │   ├── catalogo/        cardápio
│   │   │   ├── carrinho/        carrinho
│   │   │   ├── checkout/        entrega/retirada e pagamento
│   │   │   ├── pedidos/         acompanhamento e histórico
│   │   │   └── admin/           painel da lanchonete
│   │   ├── components/ui/       componentes visuais reutilizáveis
│   │   ├── contexts/            estado global (sessão, carrinho, navegação)
│   │   ├── hooks/               usePolling, useLoja
│   │   ├── services/            cliente HTTP, endpoints e armazenamento local
│   │   ├── navigation/          mapa de rotas e navegador
│   │   ├── constants/           status do pedido, bandeiras, intervalos
│   │   ├── theme/               cores e medidas
│   │   └── utils/               formatadores, regras do carrinho e do pedido
│   ├── __tests__/               testes unitários
│   └── eas.json                 configuração do build do APK
├── .github/workflows/ci.yml     pipeline de integração contínua
├── docker-compose.yml
├── sonar-project.properties
├── iniciar-apresentacao.bat     sobe tudo no Windows sem depender do Wi-Fi
└── iniciar-servidor.bat         sobe só a API (para usar com o APK)
```

### Decisões de projeto

- **O servidor recalcula os preços.** O app envia apenas produto e quantidade, e o total vem do banco. Assim ninguém consegue pagar menos alterando o app.
- **Fluxo de status controlado.** O pedido só avança para a próxima etapa (não pula nem volta), e pedido finalizado não pode ser alterado.
- **Senha do administrador com hash** (scrypt) e configurada por variável de ambiente.
- **Sessões com validade** (7 dias por padrão), invalidadas no logout.
- **Regras puras e testáveis.** Carrinho, validações e cálculos ficam em funções sem dependência de tela.
- **Atualização por polling.** Cardápio (15 s), pedido do cliente (4 s) e painel (5 s). É simples e confiável para o protótipo; em produção poderia ser WebSocket.

## Como rodar

Pré-requisitos: **Node.js 20+** (recomendado 24) e **Android Studio** com um emulador criado.

### Opção 1: tudo com um clique (Windows)

Dê dois cliques em **`iniciar-apresentacao.bat`**. Ele instala as dependências, sobe a API, abre o emulador e inicia o app em **modo local** (`--localhost --offline`). Nesse modo, emulador e PC conversam pela conexão interna do Android (adb) e não pelo Wi-Fi.

### Opção 2: manualmente

```bash
# Terminal 1 — API
cd backend
cp .env.example .env      # opcional: troque a senha do admin
npm install
npm start                 # http://localhost:3333/api/health

# Terminal 2 — App (com o emulador aberto)
cd mobile
npm install
npm run start:offline     # depois aperte "a" para abrir no Android
```

Para usar no celular com **Expo Go**, rode `npm start` (sem `:offline`). Celular e PC precisam estar no mesmo Wi-Fi.

### Opção 3: APK instalado (recomendado para apresentar)

O APK leva o app inteiro dentro dele, sem Metro, sem QR code e sem depender da rede para carregar.

```bash
cd mobile
npx eas-cli login                 # conta gratuita em https://expo.dev
npx eas-cli build -p android --profile preview
```

Ao final, o EAS mostra um link e um QR code para baixar o `.apk`. Para instalar no emulador, arraste o arquivo para a janela dele. No celular, abra o link.

No emulador, o APK encontra a API sozinho em `http://10.0.2.2:3333` (basta rodar `iniciar-servidor.bat`). No celular, toque em **⚙️ Configurar servidor** na tela de login e informe o IP do PC mostrado no terminal da API.

### Docker (API)

```bash
cp backend/.env.example backend/.env
docker compose up --build         # API em http://localhost:3333
```

O banco fica salvo no volume `dados_api`. Para apagar os dados, use `docker compose down -v`.

## Testes e qualidade

```bash
cd backend && npm run lint && npm run test:coverage   # 53 testes, ~96% de cobertura
cd mobile  && npm run lint && npm run test:coverage   # 32 testes das regras do app
cd mobile  && npm run build:check                     # verifica se o app compila
```

A pipeline do **GitHub Actions** (`.github/workflows/ci.yml`) roda a cada push na `main`:

1. **Back-end:** lint + testes com cobertura
2. **App:** lint + testes + build do bundle Android
3. **Docker:** build da imagem + smoke test do `/api/health`
4. **SonarQube Cloud:** análise de qualidade e cobertura (precisa do secret `SONAR_TOKEN`)

## API

Base: `http://localhost:3333/api`. Rotas com 🔒 exigem `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | Status da API |
| GET | `/loja` · `/categorias` · `/produtos` | Dados da loja e cardápio (`?todos=1` inclui esgotados) |
| POST | `/auth/login` | Login do cliente (nome + telefone) |
| POST | `/auth/admin` | Login do administrador |
| POST | `/auth/logout` 🔒 | Encerra a sessão |
| POST | `/pedidos` 🔒 | Cria pedido |
| GET | `/pedidos/meus` 🔒 · `/pedidos/:id` 🔒 | Histórico e detalhe |
| GET | `/admin/pedidos` 🔒 · `/admin/resumo` 🔒 | Painel (somente admin) |
| PATCH | `/admin/pedidos/:id/status` 🔒 | Avança ou cancela o pedido |
| POST · PUT · DELETE | `/admin/produtos[/:id]` 🔒 | Cadastro de itens |
| PATCH | `/admin/produtos/:id/disponivel` 🔒 | Marca como esgotado/disponível |

Erros sempre voltam como `{ "erro": "mensagem" }` com o status HTTP adequado (400, 401, 403, 404, 409, 500).

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| Tela branca/preta carregando para sempre (em outra rede) | O app em modo desenvolvimento baixa o código do PC pela rede, e o firewall do Windows bloqueia em redes "públicas" (faculdade, por exemplo). Use `iniciar-apresentacao.bat` / `npm run start:offline`, ou o APK. |
| "Não foi possível conectar ao servidor" | A API não está rodando ou o endereço está errado. Na tela de login, use **⚙️ Configurar servidor** (`http://10.0.2.2:3333` no emulador). |
| Erro de Android SDK ao apertar "a" | Defina `ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk` e abra um novo terminal. |
| Quero zerar os dados | Pare a API e apague `backend/data/`. |

## Próximos passos

- Multi-lojas (SaaS): tabela `lojas` e cardápio por estabelecimento
- PostgreSQL em produção e deploy da API na nuvem
- Pix real (API de pagamentos) e notificações push
- WebSocket para atualizações em tempo real
