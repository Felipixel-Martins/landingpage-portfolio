# Portfólio Pessoal

Um portfólio pessoal interativo, desenvolvido para apresentar projetos de desenvolvimento de software, trabalhos acadêmicos e experimentos criativos por meio de uma experiência digital imersiva.

🌐 **Acesse o projeto:** https://felipixel-martins.github.io/landingpage-portfolio/

O projeto combina ambiente 3D, animações de personagem, navegação interativa e uma galeria visual de projetos, com o objetivo de oferecer uma experiência mais envolvente do que a de um portfólio tradicional.

## Visão Geral

O portfólio é estruturado em torno de duas experiências principais:

- **Ambiente 3D Interativo:** Um espaço de trabalho digital estilizado, com um personagem em frente ao computador, monitores, móveis e elementos decorativos. Esse ambiente funciona como a primeira apresentação do portfólio ao visitante.
- **Galeria de Projetos em 3D:** Uma galeria imersiva no formato Spiral 3D, na qual os projetos são apresentados em cartões interativos. O visitante pode explorar os trabalhos, selecionar um projeto, consultar sua descrição e acessar a demonstração ou o código-fonte.

A proposta é unir apresentação visual, interatividade e organização dos projetos em uma única experiência.

## Principais Funcionalidades

- Ambiente de trabalho 3D interativo.
- Personagem 3D com animações de repouso, digitação e movimentos de cabeça.
- Interações sutis com o cursor e movimento de paralaxe da câmera.
- Movimentação da câmera e transições controladas pela rolagem da página.
- Galeria de projetos interativa em Spiral 3D.
- Páginas individuais com detalhes e informações dos projetos.
- Organização por categorias, tecnologias e links externos.
- Layout responsivo e otimizações de desempenho.
- Suporte a conteúdo em múltiplos idiomas.

## Tecnologias Utilizadas

| Tecnologia | Finalidade |
|---|---|
| Vue 3 | Desenvolvimento da interface e componentes |
| TypeScript | Tipagem estática e lógica da aplicação |
| Vite | Ambiente de desenvolvimento e compilação |
| Three.js | Renderização 3D e WebGL |
| GSAP | Animações e transições |
| Lenis | Rolagem suave da página |
| Howler | Gerenciamento de áudio |
| GLSL | Criação de shaders e efeitos visuais |
| SCSS | Estilização e organização de estilos reutilizáveis |

Ferramentas e recursos adicionais de modelagem 3D poderão ser utilizados na criação, preparação e animação do personagem e dos elementos do ambiente.

## Gerenciamento de Conteúdo

### Projetos

As descrições e informações dos projetos são organizadas por idioma:

```text
src/content/projects/{en,de}/<slug>.ts
```

Cada projeto pode conter:

- Título e descrição.
- Categoria e etiquetas de tecnologias.
- Imagens e outros arquivos de mídia.
- Links externos, como demonstrações e repositórios do GitHub.

## Instalação e Execução

### Pré-requisitos

- Node.js
- npm

### Clonando o repositório

```bash
git clone <url-do-repositorio>
cd <pasta-do-projeto>
```

### Instalando as dependências

```bash
npm install
```

### Executando o projeto

Para iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

O servidor será iniciado na porta **3000**, utilizando a configuração `strictPort`.

### Scripts Disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento na porta 3000 |
| `npm run build` | Executa o `vue-tsc` e gera a versão de produção na pasta `dist/` |
| `npm run preview` | Executa localmente a versão compilada para produção |
| `npm run typecheck` | Verifica os tipos TypeScript utilizando `vue-tsc -b` |

## Conceito e Direção Visual

O desenvolvimento do portfólio é orientado por três princípios:

**Imersão** — Criar um ambiente que transmita a sensação de entrar em um espaço de trabalho digital pessoal, em vez de simplesmente navegar por um site convencional.

**Interatividade** — Utilizar animações, elementos 3D, movimentação de câmera e transições controladas pela rolagem para tornar a navegação mais natural e envolvente.

**Clareza** — Mesmo com uma apresentação visual elaborada, manter os projetos fáceis de encontrar, compreender e acessar.

O desempenho, a acessibilidade e a adaptação a diferentes dispositivos também são considerados durante o desenvolvimento.
