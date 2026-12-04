# Cozinha da Vila — Desafio Técnico Proceyed (Front-End Pleno)

Delivery de um restaurante único (fictício), pensado primeiro para o celular. O repositório tem as duas entregas da spec:

| Pasta                           | O que é                                                                                                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`/react-app`](react-app)       | Jornada completa do cliente em React + TypeScript: cardápio, busca e filtros, detalhe, carrinho, cadastro/identificação, finalização, comprovante e histórico. |
| [`/menu-html-js`](menu-html-js) | Cardápio independente em HTML5, CSS3 e JavaScript puro (ES modules), com dados em JSON local, busca, filtros, favoritos e pedido persistido.                   |

**Demonstração online (GitHub Pages):**

- React: https://anacarolinnes.github.io/desafio-proceyed/
- HTML/CSS/JS: https://anacarolinnes.github.io/desafio-proceyed/menu-html-js/

> **A aplicação React roda com mock da API (MSW).** Nenhuma API Spring foi fornecida, então os endpoints da spec são simulados no navegador com o mesmo contrato. Detalhes em [Modo mock](#modo-mock).

---

## Sumário

- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Modo mock](#modo-mock)
- [Funcionalidades](#funcionalidades)
- [Decisões de UX/UI](#decisões-de-uxui)
- [Arquitetura](#arquitetura)
- [Decisões técnicas](#decisões-técnicas)
- [Acessibilidade](#acessibilidade)
- [Segurança](#segurança)
- [Testes e qualidade](#testes-e-qualidade)
- [Limitações e pendências](#limitações-e-pendências)
- [Capturas de tela](#capturas-de-tela)
- [Uso de IA](#uso-de-ia)

---

## Como rodar

### Pré-requisitos

- **Node.js 20.19+ ou 22.12+** (exigência do Vite 8; desenvolvido com Node 24.11) e npm
- Para o `/menu-html-js`: qualquer servidor estático (Python 3 ou `npx serve`). A página carrega o JSON com `fetch`, então **não funciona abrindo o arquivo direto** (`file://`).
- Navegador Chromium atualizado (testado no Google Chrome)

### `/react-app`

```bash
cd react-app
npm install
cp .env.example .env   # opcional: sem .env o mock já fica ligado
npm run dev            # http://localhost:5173
```

| Comando                           | O que faz                                           |
| --------------------------------- | --------------------------------------------------- |
| `npm run dev`                     | Servidor de desenvolvimento (Vite)                  |
| `npm run build`                   | Checagem de tipos + build de produção em `dist/`    |
| `npm run preview`                 | Serve o build de produção localmente                |
| `npm test`                        | Roda os testes uma vez (Vitest + Testing Library)   |
| `npm run test:watch`              | Testes em modo observação                           |
| `npm run lint`                    | ESLint (inclui regras de acessibilidade e de hooks) |
| `npm run typecheck`               | TypeScript sem emitir arquivos                      |
| `npm run format` / `format:check` | Prettier                                            |

### `/menu-html-js`

Na raiz do repositório:

```bash
python -m http.server 5500 --directory menu-html-js   # http://localhost:5500
# ou
npx serve menu-html-js
```

Não há build nem dependências.

### Deploy

Cada push na `main` dispara o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Ele roda lint e testes e só publica se tudo passar. O build do React vai para a raiz do GitHub Pages, e a página HTML vai para `/menu-html-js/`.

---

## Variáveis de ambiente

Arquivo de exemplo: [`react-app/.env.example`](react-app/.env.example).

| Variável        | Padrão               | Uso                                                                                                            |
| --------------- | -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`  | vazio (mesma origem) | URL base da API, por exemplo `http://localhost:8080`. Todas as chamadas passam por `shared/api/httpClient.ts`. |
| `VITE_USE_MOCK` | ligado               | Com `false`, o mock não é iniciado e as chamadas vão para `VITE_API_URL`.                                      |

Não há segredos nem credenciais no projeto: a spec não exige autenticação.

---

## Modo mock

O mock usa [MSW](https://mswjs.io) e implementa exatamente o contrato da seção 7 da spec:

| Recurso  | Endpoints                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------ |
| Clientes | `GET /api/clientes` · `GET /api/clientes/{id}` · `POST /api/clientes` · `PUT /api/clientes/{id}` |
| Produtos | `GET /api/produtos` · `GET /api/produtos/{id}`                                                   |
| Pedidos  | `GET /api/pedidos` (aceita `?clienteId=`) · `GET /api/pedidos/{id}` · `POST /api/pedidos`        |

Como ele se comporta, para a interface ser testada contra algo parecido com um back-end real:

- **O mock decide preço e total.** O front envia só `{ clienteId, itens: [{ produtoId, quantidade }] }`. O mock busca o preço atual, valida o estoque, calcula os subtotais e grava o preço unitário no pedido (RN-007).
- **Erros com corpo no formato do Spring** (`timestamp`, `status`, `error`, `message`, `path`). Por exemplo, produto indisponível retorna `409`, cliente inexistente `422` e e-mail repetido `409`.
- **Latência aleatória** de 300 a 1000 ms, para os estados de carregamento aparecerem de verdade.
- **Dados persistidos no `localStorage`** (chave `proceyed:mock-db:*`): pedidos e clientes novos sobrevivem ao recarregar. Mudar o seed gera uma chave nova e descarta a antiga. Para voltar ao estado inicial, limpe o armazenamento do site.
- **Erro forçado pela URL**, para demonstrar os estados de erro:
  - `?mockError=1` derruba todos os recursos;
  - `?mockError=produtos`, `?mockError=clientes` ou `?mockError=pedidos` derruba só um.
  - Exemplo: `http://localhost:5173/?mockError=produtos`.

Todos os dados são fictícios. Os arquivos do mock ficam isolados em `react-app/src/mocks/` (`handlers.ts`, `seed.ts`, `db.ts`).

---

## Funcionalidades

### `/react-app`

| Requisito            | Situação  | Como foi atendido                                                                                                                                                                                        |
| -------------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RF-01 Cliente        | Concluído | Cadastro com nome, telefone, e-mail e endereço (React Hook Form + Zod). Mensagens por campo, foco no primeiro erro, e-mail duplicado (409) apontado no próprio campo.                                    |
| RF-02 Cardápio       | Concluído | Cards com foto, nome, descrição, categoria, preço e disponibilidade. Indisponível aparece com texto e ícone, não só cor; estoque baixo mostra "Últimas unidades".                                        |
| RF-03 Busca/filtros  | Concluído | Busca por nome sem depender de acento nem de maiúsculas, chips de categoria e de favoritos. Estado sem resultados com botão "Limpar filtros". Os filtros ficam na URL.                                   |
| RF-04 Detalhe        | Concluído | Folha inferior no celular e modal no tablet/desktop, com descrição completa e escolha de quantidade limitada ao estoque.                                                                                 |
| RF-05 Carrinho       | Concluído | Adicionar, remover e alterar quantidade, com subtotal e total. Não há campo numérico: o seletor só aceita inteiros entre 1 e o estoque (RN-001).                                                         |
| RF-06 Finalização    | Concluído | Escolher ou cadastrar cliente, revisar itens e endereço, confirmar. O carrinho só é limpo depois da resposta 2xx (RN-005); se der erro, os itens continuam lá e a mensagem aparece em destaque (RN-006). |
| RF-07 Histórico      | Concluído | Pedidos do cliente com número, data, status e total, do mais recente para o mais antigo.                                                                                                                 |
| RF-08 Comprovante    | Concluído | Número, data/hora, cliente, endereço, itens, quantidades, preços, total e status, com os valores da compra (RN-007). Botão de impressão com layout próprio (`@media print`).                             |
| RF-09 Estados        | Concluído | Skeleton no carregamento, erro com "Tentar novamente", vazio com ação, confirmações por `aria-live`. Nenhum `alert()`.                                                                                   |
| RF-10 Responsividade | Concluído | Verificado em 360, 768 e 1366 px, sem rolagem horizontal.                                                                                                                                                |
| RF-11 Acessibilidade | Concluído | Ver [Acessibilidade](#acessibilidade).                                                                                                                                                                   |
| RF-12 Diferenciais   | Concluído | Ver lista abaixo.                                                                                                                                                                                        |

Diferenciais (RF-12):

- **Favoritos:** um coração em cada prato, com animação de "curtir". Os favoritos ficam salvos e podem ser filtrados por um chip próprio ou pelo coração no topo da página.
- **Mais pedidos:** ranking calculado a partir dos pedidos que não foram cancelados. Mostra só o que pode ser comprado agora e some quando há filtro ativo.
- **Pedir de novo:** repete um pedido antigo usando preço e estoque atuais. Avisa o que ficou de fora ("Indisponível agora: Picanha na brasa") e o que foi limitado pelo estoque. A faixa só fica verde quando tudo entrou: fica âmbar se entrou só uma parte e vermelha se nada pôde ser adicionado.
- **Saudação personalizada:** "Olá, Maria! Entregar em …" para quem já fez um pedido antes. Tocar no cartão mostra os dados do cliente e permite editá-los (`PUT /api/clientes/{id}`); "Trocar perfil" alterna entre clientes, também em "Meus pedidos".
- **Animações discretas:** contador do carrinho, entrada da barra inferior, confirmação do pedido e coração. Todas são desligadas com `prefers-reduced-motion`.

### `/menu-html-js`

Cobre todos os itens da seção 6 da spec:

- Cardápio carregado de `data/cardapio.json`, com cada item validado: registro com campo faltando ou de tipo errado é descartado, sem quebrar a página.
- Cards montados dinamicamente.
- Busca com debounce e filtro por categoria, sem recarregar a página.
- Pedido com quantidade e total.
- Mensagens para lista vazia, erro de carregamento (com "Tentar novamente") e produto indisponível.

Diferenciais da spec e extras:

- Pedido salvo no `localStorage`. Só ids e quantidades são guardados; nome e preço sempre vêm do cardápio carregado.
- Favoritos.
- Faixa "Mais pedidos", vinda de uma lista curada no JSON e validada contra o cardápio.
- Pedido em `<dialog>`: folha inferior no celular, aba lateral no desktop.
- CSP via `<meta>`.

---

## Decisões de UX/UI

**Identidade.** Tons quentes de cozinha caseira: fundo off-white, superfícies brancas e terracota (`#a8401b`) como cor de ação. O contraste do texto e dos botões passa de 4.5:1. As duas entregas usam os mesmos tokens (cores, espaçamentos, raios e tipografia), para parecerem um só produto.

**Celular primeiro, sem esconder nada.**

- Card horizontal (texto à esquerda, foto à direita), denso como em apps de delivery: cabem mais pratos por tela.
- Busca e chips de categoria ficam presos no topo ao rolar. Os chips rolam na horizontal, em vez de quebrar em várias linhas.
- Barra fixa no rodapé com quantidade e total, que só aparece quando há itens. O carrinho fica sempre a um toque.
- Todos os alvos de toque têm pelo menos 44 px.

**Desktop.** Grade de 3 colunas e carrinho em aba lateral, aberta pelo botão do cabeçalho.

- Ao adicionar um item, a aba abre sozinha para conferência. No celular, não: ela cobriria o cardápio a cada toque, e a barra do rodapé já dá o retorno.
- A aba fecha no X, no Esc ou com um clique fora.

**Fricções que foram tratadas de propósito:**

- **Adicionar vira seletor de quantidade no mesmo lugar** do botão, e o foco do teclado acompanha a troca, sem cair no topo da página.
- **Seletor com lixeira na quantidade 1:** fica claro que o próximo toque remove o item.
- **Sem campo numérico de quantidade:** elimina valores inválidos (0, negativos, decimais) e funciona melhor no toque.
- **Preço com `font-variant-numeric: tabular-nums`:** os valores não "pulam" quando o total muda.
- **Filtros na URL:** o link pode ser compartilhado, o recarregamento mantém a busca e o botão voltar funciona.
- **Busca fluida:** o campo responde na hora e a lista filtra logo depois (`useDeferredValue` no React, debounce no JS puro).
- **"Pedir de novo" usa o preço de agora, não o da época:** o histórico mostra o que foi pago (RN-007), mas um novo pedido não pode usar preço antigo.
- **Disponibilidade sempre em texto e ícone:** o produto indisponível também fica em tons de cinza e perde o botão de adicionar, mas a informação nunca depende só da cor.
- **"Mais pedidos" no celular rola na horizontal**, com seta e degradê na borda indicando que o conteúdo continua.

---

## Arquitetura

O `/react-app` é uma SPA com **arquitetura modular por funcionalidade** (_feature-based_). O código é agrupado pelo que faz no negócio (catálogo, carrinho, pedidos…), e não pelo tipo de arquivo. Cada feature reúne seus componentes, hooks, estilos, serviço de API e testes. O que é comum a todas fica em `shared/`. Assim, mexer no carrinho, por exemplo, não exige procurar arquivos espalhados pelo projeto.

Dentro de cada feature, o código segue quatro camadas com dependência em um só sentido:

```
Componentes (features/*, shared/ui)        o que a pessoa vê e aciona
        │
Estado e hooks (useApi, CartContext…)      loading/erro/sucesso, carrinho, favoritos, filtros
        │
Serviços (features/*/api.ts)               uma função por endpoint do contrato
        │
Infraestrutura (shared/api/httpClient)     fetch, URL base, timeout, erros tipados, validação Zod
        │
API REST  ou  MSW (mock com o mesmo contrato)
```

- **Componentes não chamam `fetch`.** Eles usam hooks, que chamam serviços, que passam pelo `httpClient`. Trocar o mock pela API real é só configuração (`VITE_USE_MOCK` / `VITE_API_URL`).
- **Fluxo de estado unidirecional** (no estilo Flux): o componente dispara uma ação, o reducer puro calcula o novo estado e a interface se redesenha. O estado vive no lugar mais próximo de quem o usa:
  - estado local com `useState` (detalhe aberto, aviso);
  - URL para busca e filtros (link compartilhável, voltar do navegador funciona);
  - Context + `useReducer` para o carrinho, usado em várias telas;
  - store externo para os favoritos.
- **Regras de negócio em funções puras**, fora dos componentes: reducer do carrinho, filtros, ranking de mais pedidos e planejamento do "pedir de novo". Por isso dá para testá-las sem renderizar nada.
- **Fronteira validada:** todo dado que entra (resposta da API ou `localStorage`) passa por um schema Zod. Os tipos TypeScript são derivados desses schemas.

**Organização das pastas:**

```
react-app/src/
  app/          rotas e layout (cabeçalho, provider da aba do carrinho)
  features/
    catalog/    lista, busca, filtros, card, detalhe, mais pedidos
    cart/       estado (Context + useReducer), Stepper, barra, aba lateral
    customers/  formulário (cadastro e edição), seleção de cliente, saudação
    checkout/   revisão e confirmação
    orders/     histórico, comprovante, pedir de novo
    favorites/  store de favoritos
  shared/
    api/        httpClient, useApi, schemas Zod
    ui/         Button, Sheet (dialog), Badge, Skeleton, EmptyState, ErrorState…
    lib/        formatCurrency, formatDate, storage seguro
    styles/     tokens e estilos globais
  mocks/        handlers MSW, seed, "banco" em localStorage
```

---

## Decisões técnicas

**Stack do `/react-app`:**

| Biblioteca               | Versão     | Por quê                                                                                                    |
| ------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------- |
| React + TypeScript       | 18.3 / 5.9 | Tipagem de ponta a ponta, com tipos derivados dos schemas da API                                           |
| Vite                     | 8.4        | Indicado pela spec; dev server e build rápidos                                                             |
| React Router             | 7.18       | Rotas e filtros na URL                                                                                     |
| React Hook Form + Zod    | 7.92 / 4.6 | Formulário sem re-render a cada tecla; o mesmo Zod valida formulários, respostas da API e o `localStorage` |
| MSW                      | 3.0        | Mock com o contrato real, interceptando o `fetch` sem alterar o código da aplicação                        |
| lucide-react             | 1.87       | Ícones SVG leves e consistentes                                                                            |
| Vitest + Testing Library | 5.1 / 16.3 | Testes do ponto de vista do usuário (papéis e nomes acessíveis)                                            |
| ESLint + Prettier        | 9 / 3      | Inclui `jsx-a11y` e as regras de hooks                                                                     |

Não há biblioteca de UI: os componentes são próprios (CSS Modules + custom properties), para ter identidade visual em vez de interface genérica.

**Camada de API.** Todas as chamadas passam por `shared/api/httpClient.ts`, que:

- aplica a URL base de `VITE_API_URL` e um timeout de 10 s;
- valida a resposta com Zod;
- devolve erros tipados (`http`, `network`, `timeout`, `invalid-response`), cada um com uma mensagem amigável.

O hook `useApi` cuida dos estados `loading/success/empty/error`, cancela a requisição anterior com `AbortController` (sem resposta atrasada sobrescrevendo a nova) e oferece `retry`.

**Carrinho.**

- Feito com `Context` + `useReducer`. O reducer é puro e testado isoladamente.
- As somas são feitas em centavos inteiros, evitando o clássico `0.1 + 0.2`.
- O valor exibido é informativo: o pedido envia só ids e quantidades, e quem calcula o total é a API.
- O carrinho é persistido e validado na leitura; item inválido é descartado.

**Favoritos.** Um store pequeno com `useSyncExternalStore`, sem Context: só os componentes que leem favoritos renderizam de novo.

**Modais.** Usam o `<dialog>` nativo com `showModal()`, que já prende o foco, fecha no Esc e devolve o foco a quem abriu, sem biblioteca.

**JS puro.** Organizado em módulos pequenos:

- `data` carrega e valida o JSON;
- `cart` e `favorites` guardam o estado;
- `filters` filtra;
- `render` monta os elementos;
- `main` liga os eventos.

Um único helper `el()` cria todos os elementos, sempre com `textContent`. Os eventos usam delegação (um listener por região, não um por card), e a lista é renderizada num `DocumentFragment`.

---

## Acessibilidade

- HTML semântico (`header`, `main`, `nav`, `section`, `article`, `dl`, `table` com `caption` e `scope`) e link "pular para o conteúdo" no JS puro.
- Todo campo tem `label`; erros são ligados ao campo por `aria-describedby` e marcados com `aria-invalid`; ao enviar, o foco vai para o primeiro erro.
- Foco visível em tudo e navegação completa por teclado. Os controles do seletor de quantidade usam `aria-disabled` em vez de `disabled`, para não perder o foco no limite do estoque.
- Mensagens de status (item adicionado, resultados da busca, pedido confirmado) anunciadas por `aria-live`. Erros usam `role="alert"`.
- Imagens com `alt`, `width`/`height` (sem salto de layout) e `loading="lazy"`. Imagem quebrada vira um ícone da categoria.
- Botões só com ícone têm `aria-label`. Botões de alternância (favorito, chips) usam `aria-pressed`.
- `prefers-reduced-motion` respeitado nas duas entregas.

---

## Segurança

- Nenhum `dangerouslySetInnerHTML` no React e nenhum `innerHTML` com dados no JS puro.
- Toda resposta da API e toda leitura do `localStorage` passam por validação (Zod no React, validação manual no JS puro); dado inválido é descartado.
- O front nunca define preço nem total do pedido.
- A página HTML tem uma Content Security Policy restritiva: só recursos da própria origem, sem script ou estilo inline.
- Nenhum segredo no código; o `.env.example` só tem a URL da API e a chave do mock.
- Apenas dados fictícios. O `localStorage` guarda só o id do cliente selecionado, nunca os dados pessoais.

---

## Testes e qualidade

**86 testes** (Vitest + React Testing Library), todos passando, além de ESLint, checagem de tipos e Prettier sem avisos. Os testes cobrem:

- **Regras puras:** reducer do carrinho (limites de estoque, quantidade inválida, totais em centavos), filtros, ranking de mais pedidos, planejamento do "pedir de novo", formatação em R$ e leitura segura do `localStorage`.
- **Infraestrutura:** httpClient (timeout x cancelamento, erro de rede, resposta fora do contrato, mensagem do corpo de erro), `useApi` (cancelamento e retry), regras do mock (recálculo de preço, 409 de estoque).
- **Fluxos de tela:**
  - catálogo: loading, busca sem acento, filtros pela URL, sem resultados, erro e retry, favoritos, mais pedidos, saudação, troca de perfil e edição de dados, carrinho no celular e no desktop, detalhe;
  - checkout: confirmação limpa o carrinho, erro preserva os itens;
  - histórico (com troca de perfil), comprovante e "pedir de novo".

Navegador usado nos testes manuais: Google Chrome atualizado, no desktop e com emulação de celular (360, 768 e 1366 px).

---

## Limitações e pendências

- **Sem integração com API real.** Os endpoints foram simulados com MSW seguindo o contrato da spec; com `VITE_USE_MOCK=false` o app chama `VITE_API_URL`, mas isso não foi testado contra a API Spring.
- **Identificação sem autenticação.** Como a spec dispensa autenticação, a finalização lista os clientes cadastrados para escolher quem recebe. Num produto real, isso viria do login.
- **"Mais pedidos" usa `GET /api/pedidos` sem filtro.** Numa API real o ideal seria um endpoint agregado, sem trafegar pedidos de outros clientes.
- **A página HTML não finaliza pedido.** A spec pede pedido com quantidade e total; checkout, histórico e "pedir de novo" ficam só no React.
- **Fora do escopo por decisão:** modo totem/autoatendimento e tema escuro. Os tokens de cor já estão em custom properties, o que facilitaria um tema alternativo.
- **Deploy só com mock.** O GitHub Pages serve arquivos estáticos: a versão publicada usa o MSW no navegador e os dados ficam no `localStorage` de cada visitante.

---

## Capturas de tela

Geradas no Chrome em 360 px (celular, densidade 2x), 768 px (tablet) e 1366 px (desktop).

### Celular — `/react-app`

| Cardápio                                                                    | Carregando                                                        | Detalhe                                                  | Carrinho                                                          |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------- |
| ![Cardápio com saudação e mais pedidos](docs/prints/mobile-01-catalogo.png) | ![Skeleton de carregamento](docs/prints/mobile-02-carregando.png) | ![Detalhe do produto](docs/prints/mobile-03-detalhe.png) | ![Carrinho em folha inferior](docs/prints/mobile-04-carrinho.png) |

| Favoritos                                                   | Sem resultados                                                    | Erro da API                                                        | Finalização                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------- |
| ![Filtro de favoritos](docs/prints/mobile-05-favoritos.png) | ![Busca sem resultados](docs/prints/mobile-06-sem-resultados.png) | ![Erro ao carregar o cardápio](docs/prints/mobile-07-erro-api.png) | ![Revisão do pedido](docs/prints/mobile-08-checkout.png) |

| Cadastro com validação                                                             | Pedido confirmado                                                      | Histórico                                                    |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Formulário com erros de validação](docs/prints/mobile-09-cadastro-validacao.png) | ![Comprovante após confirmação](docs/prints/mobile-10-comprovante.png) | ![Histórico de pedidos](docs/prints/mobile-11-historico.png) |

### Tablet e desktop — `/react-app`

![Tablet 768 px](docs/prints/tablet-768.png)

![Desktop: cardápio](docs/prints/desktop-1366-catalogo.png)

![Desktop: carrinho em aba lateral](docs/prints/desktop-1366-carrinho.png)

![Desktop: comprovante](docs/prints/desktop-1366-comprovante.png)

### `/menu-html-js`

| Celular                                                      | Desktop com o pedido aberto                                                               |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| ![Cardápio HTML no celular](docs/prints/html-mobile-360.png) | ![Cardápio HTML no desktop com o pedido aberto](docs/prints/html-desktop-1366-pedido.png) |

---

## Uso de IA

Usei o Claude (Anthropic) como par de programação: discussão de decisões, revisão de código e geração pontual de boilerplate e testes. Todo o código foi revisado por mim.
