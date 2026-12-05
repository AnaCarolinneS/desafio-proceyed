# Cozinha da Vila — Desafio Técnico Proceyed (Front-End Pleno)

Delivery de um restaurante único (fictício), pensado primeiro para o celular.

| Pasta                           | Conteúdo                                                                                                                              |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [`/react-app`](react-app)       | Jornada completa em React + TypeScript: cardápio, busca e filtros, detalhe, carrinho, cadastro, finalização, comprovante e histórico. |
| [`/menu-html-js`](menu-html-js) | Cardápio independente em HTML5, CSS3 e JavaScript puro, com dados em JSON local.                                                      |

## Demonstração online

| Entrega                 | Link                                                                                                                    |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Aplicação React         | [anacarolinnes.github.io/desafio-proceyed](https://anacarolinnes.github.io/desafio-proceyed/)                           |
| Cardápio em HTML/CSS/JS | [anacarolinnes.github.io/desafio-proceyed/menu-html-js](https://anacarolinnes.github.io/desafio-proceyed/menu-html-js/) |

> A aplicação React usa um **mock da API (MSW)** com o mesmo contrato da spec, já que nenhuma API Spring foi fornecida. Ver [API e modo mock](#api-e-modo-mock).

## Sumário

- [Como rodar](#como-rodar)
- [API e modo mock](#api-e-modo-mock)
- [Funcionalidades](#funcionalidades)
- [Decisões de UX/UI](#decisões-de-uxui)
- [Arquitetura](#arquitetura)
- [Stack](#stack)
- [Acessibilidade e segurança](#acessibilidade-e-segurança)
- [Desempenho (Lighthouse)](#desempenho-lighthouse)
- [Testes](#testes)
- [Limitações](#limitações)
- [Capturas de tela](#capturas-de-tela)
- [Uso de IA e licença](#uso-de-ia-e-licença)

## Como rodar

**Pré-requisitos:** Node.js 20.19+ ou 22.12+ (exigência do Vite 8) e npm. Testado no Google Chrome atualizado.

### `/react-app`

```bash
cd react-app
npm install
cp .env.example .env   # opcional: sem .env o mock já fica ligado
npm run dev            # http://localhost:5173
```

| Comando         | O que faz                               |
| --------------- | --------------------------------------- |
| `npm run dev`   | Servidor de desenvolvimento             |
| `npm run build` | Checagem de tipos e build de produção   |
| `npm test`      | Testes (Vitest + React Testing Library) |

### `/menu-html-js`

A página carrega o JSON com `fetch`, então precisa de um servidor estático (abrir o arquivo direto não funciona). Na raiz do repositório:

```bash
python -m http.server 5500 --directory menu-html-js   # http://localhost:5500
```

### Deploy

Cada push na `main` roda lint e testes e, se passarem, publica as duas entregas no GitHub Pages ([workflow](.github/workflows/deploy.yml)).

## API e modo mock

| Variável        | Padrão               | Uso                                                                |
| --------------- | -------------------- | ------------------------------------------------------------------ |
| `VITE_API_URL`  | vazio (mesma origem) | URL base da API, por exemplo `http://localhost:8080`               |
| `VITE_USE_MOCK` | ligado               | Com `false`, o mock não sobe e as chamadas vão para `VITE_API_URL` |

O mock ([MSW](https://mswjs.io), em `react-app/src/mocks/`) implementa os endpoints da seção 7 da spec: clientes (`GET`, `POST`, `PUT`), produtos (`GET`) e pedidos (`GET`, `POST`).

- O front envia só `{ clienteId, itens: [{ produtoId, quantidade }] }`. O mock calcula preços e total, valida o estoque somando linhas repetidas do mesmo produto e grava no pedido o preço unitário, o nome do cliente e o endereço da compra (RN-007).
- `nomeCliente` é um campo extra do pedido. Se a API real não o enviar, o comprovante busca o cliente atual.
- Erros no formato do Spring: produto indisponível retorna `409` e cliente inexistente `422`.
- Latência aleatória de 300 a 1000 ms e dados persistidos no `localStorage`, com cópia em memória se o navegador não deixar gravar.
- Para forçar erro: `?mockError=1` (tudo) ou `?mockError=produtos|clientes|pedidos`.

Não há segredos no projeto e todos os dados são fictícios.

## Funcionalidades

### `/react-app`

| Requisito            | Como foi atendido                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| RF-01 Cliente        | Cadastro e edição com nome, telefone, e-mail e endereço; mensagens por campo e foco no primeiro erro.                                |
| RF-02 Cardápio       | Cards com foto, descrição, categoria, preço e disponibilidade (texto e ícone, não só cor).                                           |
| RF-03 Busca/filtros  | Busca sem depender de acento, chips de categoria com setas, favoritos e "Limpar filtros". Filtros ficam na URL.                      |
| RF-04 Detalhe        | Folha inferior no celular, modal no desktop, quantidade limitada ao estoque.                                                         |
| RF-05 Carrinho       | Seletor de quantidade sem campo numérico (só inteiros válidos), miniatura, subtotal, total, "Limpar carrinho" e "Desfazer".          |
| RF-06 Finalização    | Escolher ou cadastrar cliente, revisar e confirmar. O carrinho só é limpo após 2xx (RN-005) e é preservado em caso de erro (RN-006). |
| RF-07 Histórico      | Pedidos com número, data, status e total, por cliente.                                                                               |
| RF-08 Comprovante    | Todos os campos da spec, com os valores da compra (RN-007) e layout de impressão.                                                    |
| RF-09 Estados        | Skeleton, erro com "Tentar novamente", vazio com ação e confirmações por `aria-live`. Nenhum `alert()`.                              |
| RF-10 Responsividade | Verificado de 320 a 1366 px, sem rolagem horizontal.                                                                                 |
| RF-11 Acessibilidade | Ver [Acessibilidade e segurança](#acessibilidade-e-segurança).                                                                       |

**Diferenciais (RF-12):**

- **Favoritos**, com atalho no cabeçalho.
- **Mais pedidos**, calculado a partir dos pedidos não cancelados.
- **Pedir de novo**, com preço e estoque atuais. A mensagem fica verde, âmbar ou vermelha conforme todos, parte ou nenhum dos itens tenham entrado.
- **Saudação** com o endereço de entrega; tocar nela mostra e permite editar os dados do cliente.
- **Animações discretas**, desligadas com `prefers-reduced-motion`.

### `/menu-html-js`

Atende a seção 6 da spec: cardápio carregado de `data/cardapio.json` com validação de cada item, busca com debounce, filtro por categoria, pedido com quantidade e total, e mensagens para lista vazia, erro e indisponibilidade. Como diferenciais, tem pedido salvo no `localStorage`, "Desfazer" ao remover itens, favoritos, "Mais pedidos" e CSP via `<meta>`. O visual segue o do React: mesmo cabeçalho, chips, cards (o "Adicionar" vira contador depois do primeiro toque) e painel do pedido.

## Decisões de UX/UI

- **Identidade:** tons quentes (terracota `#a8401b` como cor de ação) e os mesmos tokens nas duas entregas.
- **Celular:** card horizontal, mais denso; busca e categorias fixas no topo; barra do carrinho no rodapé; alvos de toque de no mínimo 44 px.
- **Desktop:** grade de 3 colunas e carrinho em aba lateral, que abre ao adicionar um item.
- **Cabeçalho fixo:** carrinho, pedidos e favoritos ficam sempre a um toque.
- **Adicionar vira seletor de quantidade** no mesmo lugar, com lixeira na quantidade 1.
- **Preços com `tabular-nums`**, para os valores não "pularem" quando o total muda.
- **"Desfazer" em vez de confirmação:** remover um item ou limpar o carrinho é imediato, e uma faixa permite desfazer por 5 segundos. Menos cliques que um "Tem certeza?" e o engano tem volta.
- **"Pedir de novo" usa o preço atual**, enquanto o histórico mostra o que foi pago.

## Arquitetura

SPA com **arquitetura modular por funcionalidade** (_feature-based_): cada feature reúne seus componentes, hooks, serviço de API e testes. O que é comum fica em `shared/`. As dependências seguem um só sentido:

```
Componentes                      o que a pessoa vê e aciona
    │
Estado e hooks (useApi, carrinho) loading/erro/sucesso, regras de tela
    │
Serviços (features/*/api.ts)      uma função por endpoint
    │
httpClient                        URL base, timeout, erros tipados, validação Zod
    │
API REST ou mock MSW
```

- Componentes não chamam `fetch`; trocar o mock pela API real é só configuração.
- Regras de negócio ficam em funções puras (reducer do carrinho, filtros, ranking, "pedir de novo"), testadas sem renderizar.
- O estado fica perto de quem usa: `useState` local, URL para filtros, Context + `useReducer` para o carrinho.

```
react-app/src/
  app/        rotas e layout
  features/   catalog, cart, customers, checkout, orders, favorites
  shared/     api (httpClient, useApi, schemas), ui, lib, styles
  mocks/      handlers MSW, seed e "banco" em localStorage
```

O `/menu-html-js` segue a mesma ideia em módulos ES: `data`, `cart`, `favorites`, `filters`, `render` e `main`.

## Stack

| Tecnologia               | Versão     | Motivo                                                       |
| ------------------------ | ---------- | ------------------------------------------------------------ |
| React + TypeScript       | 18.3 / 5.9 | Tipos derivados dos schemas da API                           |
| Vite                     | 8.4        | Indicado pela spec                                           |
| React Router             | 7.18       | Rotas e filtros na URL                                       |
| React Hook Form + Zod    | 7.92 / 4.6 | Formulários e validação de toda resposta da API e do storage |
| MSW                      | 3.0        | Mock do contrato sem alterar o código da aplicação           |
| lucide-react             | 1.87       | Ícones                                                       |
| Vitest + Testing Library | 5.1 / 16.3 | Testes do ponto de vista do usuário                          |
| ESLint + Prettier        | 9 / 3      | Inclui regras de acessibilidade (`jsx-a11y`) e de hooks      |

Sem biblioteca de UI: componentes próprios com CSS Modules e custom properties.

## Acessibilidade e segurança

- HTML semântico, `label` em todo campo, erros ligados por `aria-describedby` e foco visível em tudo.
- Navegação completa por teclado; modais com `<dialog>` nativo, que prende e devolve o foco.
- Status anunciados por `aria-live`; imagens com `alt`, `width`/`height` e `loading="lazy"`.
- Nenhum `dangerouslySetInnerHTML` nem `innerHTML` com dados; elementos criados com `textContent` no JS puro.
- Toda resposta da API e leitura do `localStorage` é validada, inclusive as regras do carrinho (um item por produto, quantidade dentro do estoque); dado inválido é descartado. UF só aceita as 27 siglas, no formulário e no mock.
- O front nunca define preço nem total. A página HTML tem Content Security Policy restritiva.

## Desempenho (Lighthouse)

Site publicado no GitHub Pages, Lighthouse 12, mediana de 3 execuções. "Mobile" simula um celular intermediário em 4G lento.

| Entrega               | Desempenho | Acessibilidade | Boas práticas | SEO |
| --------------------- | :--------: | :------------: | :-----------: | :-: |
| React — mobile        |     93     |      100       |      100      | 100 |
| React — desktop       |    100     |      100       |      100      | 100 |
| HTML/CSS/JS — mobile  |    100     |      100       |      100      | 100 |
| HTML/CSS/JS — desktop |    100     |      100       |      100      | 100 |

O que foi feito a partir da auditoria:

- **Imagens:** cada foto tem uma versão de 320 px. Com `srcset`/`sizes`, miniaturas e cards do celular baixam a menor e o desktop usa a de 640 px.
- **Foto da capa** com `preload` e `fetchpriority="high"`, por ser o maior elemento da tela.
- **Layout estável (CLS 0)** no HTML: chips, "Mais pedidos" e contador têm espaço reservado antes do JSON chegar.
- **Rotas de checkout e pedidos** carregadas sob demanda.
- **`meta description`** nas duas entregas.

Antes dessas mudanças, o React mobile marcava 63 em desempenho e 91 em SEO. O que ainda pesa no celular é o mock: o app só abre depois que o service worker do MSW sobe, e esse código não existiria com a API real.

## Testes

**100 testes** (Vitest + React Testing Library), além de ESLint, TypeScript em modo `strict` e Prettier sem avisos. Cobrem regras puras (carrinho, filtros, ranking, "pedir de novo", formatação), a camada de API (timeout, cancelamento, erros), o mock (estoque, persistência) e os fluxos de tela: catálogo, carrinho (incluindo "Desfazer"), checkout (incluindo o carrinho travado durante o envio), histórico, comprovante e página não encontrada.

## Limitações

- **Sem API real:** a integração com `VITE_API_URL` existe, mas não foi testada contra a API Spring.
- **Sem autenticação:** a finalização lista os clientes cadastrados para escolher quem recebe.
- **"Mais pedidos" usa `GET /api/pedidos` sem filtro;** numa API real o ideal seria um endpoint agregado.
- **A página HTML não finaliza pedido;** checkout e histórico ficam no React.
- **Deploy só com mock:** no GitHub Pages os dados ficam no `localStorage` de cada visitante.

## Capturas de tela

Geradas no Chrome em 360 px (celular), 768 px (tablet) e 1366 px (desktop).

### Celular — `/react-app`

| Cardápio                                        | Carregando                                                        | Detalhe                                                  | Carrinho                                        |
| ----------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------- |
| ![Cardápio](docs/prints/mobile-01-catalogo.png) | ![Skeleton de carregamento](docs/prints/mobile-02-carregando.png) | ![Detalhe do produto](docs/prints/mobile-03-detalhe.png) | ![Carrinho](docs/prints/mobile-04-carrinho.png) |

| Favoritos                                         | Sem resultados                                                    | Erro da API                                             | Indisponível                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Favoritos](docs/prints/mobile-05-favoritos.png) | ![Busca sem resultados](docs/prints/mobile-06-sem-resultados.png) | ![Erro ao carregar](docs/prints/mobile-07-erro-api.png) | ![Produto indisponível](docs/prints/mobile-12-estoque-indisponivel.png) |

| Finalização                                        | Validação                                                           | Pedido confirmado                                     | Histórico                                         |
| -------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------- |
| ![Finalização](docs/prints/mobile-08-checkout.png) | ![Erros de validação](docs/prints/mobile-09-cadastro-validacao.png) | ![Comprovante](docs/prints/mobile-10-comprovante.png) | ![Histórico](docs/prints/mobile-11-historico.png) |

| Desfazer remoção                                        | Página não encontrada                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Desfazer remoção](docs/prints/mobile-15-desfazer.png) | ![Página não encontrada](docs/prints/mobile-16-nao-encontrada.png) |

### Tablet e desktop — `/react-app`

![Tablet 768 px](docs/prints/tablet-768.png)

![Desktop: cardápio](docs/prints/desktop-1366-catalogo.png)

![Desktop: carrinho](docs/prints/desktop-1366-carrinho.png)

![Desktop: comprovante](docs/prints/desktop-1366-comprovante.png)

### `/menu-html-js`

| Celular                                           | Indisponível                                                     | Desfazer remoção                                              | Desktop com o pedido aberto                                |
| ------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------- |
| ![Cardápio HTML](docs/prints/html-mobile-360.png) | ![Produto indisponível](docs/prints/html-mobile-360-estoque.png) | ![Desfazer remoção](docs/prints/html-mobile-360-desfazer.png) | ![Pedido aberto](docs/prints/html-desktop-1366-pedido.png) |

## Uso de IA e licença

**Uso de IA:** usei o Claude (Anthropic) como par de programação, para discutir decisões, revisar código e gerar boilerplate e testes pontuais. Todo o código foi revisado por mim.

**Autoria e licença:** © 2026 Ana Carolinne Silva da Costa. Todos os direitos reservados.
