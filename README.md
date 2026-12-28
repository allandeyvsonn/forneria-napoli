# forneria-napoli

Site da Forneria Napoli: a pizza é montada em 3D conforme a página rola (massa,
molho, mozzarella, forno a lenha e fatia).

## Tech Stack

- **React** 19, **TypeScript** e **Vite** 6, com CSS Modules
- **Three.js**: cena 3D em `src/cena`, baixada só depois da página pronta
- **Pré-renderização**: `yarn build` grava o HTML completo em `dist/index.html`

## Prerequisites

- Node.js (v16+)
- Yarn 1.22.22

## Installation

```bash
# Install dependencies with Yarn
yarn install
```

## Development

```bash
# Start dev server (http://localhost:5173)
yarn dev

# Build for production
yarn build

# Preview production build locally
yarn preview

# Clean dist folder
yarn clean
```

## Code Quality

```bash
# Type check
yarn type:check

# Lint code
yarn lint:check

# Format code
yarn format

# Check formatting without modifying
yarn format:check
```

## Project Structure

```
src/
├── cena/               # Pizza 3D: formas, materiais, ambiente e coreografia
├── components/         # Seções da página
├── conteudo.ts         # Cardápio, links de pedido
├── entrada-servidor.tsx# HTML e JSON-LD gerados no build
└── main.tsx            # Entrada no navegador
scripts/
├── prerender.mjs       # Último passo do build
├── quadros.cjs         # Imagens usadas quando o 3D não roda
└── texturas/           # Texturas da pizza a partir de fotos
```

`?3d=1` no endereço força o 3D em máquinas sem placa de vídeo.

## Fotos

Do [Unsplash](https://unsplash.com/license), guardadas em `public/`. As texturas
da pizza 3D vêm de três fotos: `photo-1604068549290-dea0e4a305ca` (borda, molho e
manjericão), `photo-1564128442383-9201fcc740eb` (queijo) e
`photo-1534308983496-4fabb1a015ee` (pepperoni).
