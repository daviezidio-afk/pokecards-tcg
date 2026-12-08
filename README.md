# 🃏 PokéCards TCG — Portal Elemental de Cartas Colecionáveis

Portal web multipáginas desenvolvido como Projeto Integrador do Curso Técnico em Desenvolvimento de Sistemas, integrando **HTML5 semântico**, **CSS3 Grid/Flexbox**, **JavaScript ES6 assíncrono** (consumo nativo da PokéAPI REST via `fetch` e `Promise.all`), **Engenharia de Requisitos** e **Gestão Ágil (Scrum/Kanban)** no GitHub.

---

## 1. Descrição da Página Inicial (`index.html`)
A página inicial adota um layout editorial de portal com cabeçalho institucional, faixa de destaque principal, grade de acesso rápido aos 5 decks elementais (`Fogo`, `Água`, `Planta`, `Terra` e `Elétrico`), tabela de tecnologias utilizadas e barra lateral com atalhos e especificações técnicas da PokéAPI.

---

## 2. Levantamento de Requisitos

### Requisitos Funcionais (RF)
- **[RF01]** A página de cada tipo elemental deve consultar o endpoint de tipos da PokéAPI (`https://pokeapi.co/api/v2/type/{elemento}`) e renderizar dinamicamente pelo menos 6 cartas de personagens pertencentes àquela categoria.
- **[RF02]** O sistema deve disponibilizar uma barra de navegação superior global (`<nav>`) acessível em todas as 7 páginas (`index.html`, 5 páginas elementais e `equipe.html`).
- **[RF03]** Cada carta colecionável deve exibir obrigatoriamente: número identificador (`#ID`), nome do Pokémon, ilustração oficial (`official-artwork`), badges de tipos, altura, peso e pontos de vida (`HP`).
- **[RF04]** A página inicial deve exibir uma visão geral dos decks disponíveis e a matriz de arquitetura técnica do portal.
- **[RF05]** A página `equipe.html` deve listar todos os integrantes do grupo contendo fotografia local, nome completo, papel ágil desempenhado, atribuições técnicas e link direto para o perfil do GitHub.
- **[RF06]** O sistema deve exibir um indicador visual de carregamento (*loading*) enquanto aguarda a resolução das requisições assíncronas da API.

### Requisitos Não Funcionais (RNF)
- **[RNF01]** A listagem de cartas colecionáveis deve ser responsiva, exibindo 3 colunas em telas Desktop, 2 colunas em Tablets e 1 coluna em Smartphones através de CSS Grid, além de menu recolhível (`☰`) em dispositivos móveis.
- **[RNF02]** O código HTML5 deve utilizar tags semânticas (`<header>`, `<nav>`, `<main>`, `<section>`, `<aside>`, `<article>`, `<footer>`) e atributos `alt` descritivos em todas as imagens.
- **[RNF03]** As requisições múltiplas aos detalhes dos Pokémon devem ser executadas em paralelo utilizando `async/await` e `Promise.all()`.
- **[RNF04]** Em caso de indisponibilidade de rede ou falha na PokéAPI, a interface deve exibir uma mensagem de erro amigável com opção de tentar novamente sem quebrar o layout.
- **[RNF05]** Os estilos devem ser modularizados em três arquivos (`global.css`, `cards.css` e `temas.css`) utilizando variáveis CSS para aplicar a identidade visual de cada elemento.

### Regras de Negócio (RN)
- **[RN01]** Como a PokéAPI devolve a altura em decímetros e o peso em hectogramas, o sistema deve obrigatoriamente converter esses dados dividindo-os por 10, exibindo metros (`m`) e quilogramas (`kg`) com uma casa decimal.
- **[RN02]** Filtro Restrito: cada página temática deve exibir exclusivamente Pokémon que pertençam ao tipo elemental correspondente ao endpoint consultado.
- **[RN03]** Normalização Textual: o nome de cada Pokémon no cabeçalho da carta deve ser exibido integralmente em letras maiúsculas (`toUpperCase()`), acompanhado do `#ID`.
- **[RN04]** Integridade de Ativos: caso um Pokémon não possua ilustração `official-artwork`, o sistema deve aplicar um fallback para o sprite padrão (`front_default`).

---

## 3. Gestão Ágil e Cronograma (20h por Integrante)

| Marco | Entregável Principal | Responsáveis | Carga Estimada |
| :--- | :--- | :--- | :---: |
| **Marco 1** | Levantamento de Requisitos (`README.md`), Kanban e descrição da Home | Product Owner & Scrum Master | 6h |
| **Marco 2** | Setup do Repositório, Wireframe, HTML semântico e CSS Grid/Temas | Devs Frontend (Marcação/Estilos) | 7h |
| **Marco 3** | Integração `js/api.js` (`Promise.all`), testes de erro e Code Review | Devs JS & QA Reviewer | 7h |

---

## 4. Fluxo Git (Regra de Ouro)
1. Nenhum commit é realizado diretamente na branch `main`.
2. Cada funcionalidade é desenvolvida em uma branch própria (`git checkout -b feature/nome-tarefa`).
3. Toda entrega passa por **Pull Request (PR)** e revisão de código antes do *merge*.