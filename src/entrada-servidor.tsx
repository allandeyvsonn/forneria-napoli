import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { ENDERECO_DO_SITE as SITE, PRATOS } from './conteudo';

export const html = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );

export const dadosDoCardapio = () => ({
  '@context': 'https://schema.org',
  '@type': 'Menu',
  '@id': `${SITE}/#cardapio`,
  name: 'Cardápio da Forneria Napoli',
  inLanguage: 'pt-BR',
  hasMenuSection: {
    '@type': 'MenuSection',
    name: 'As mais pedidas',
    hasMenuItem: PRATOS.map((p) => ({
      '@type': 'MenuItem',
      name: p.nome,
      description: p.descricao,
      image: `${SITE}/pratos/${p.id}.webp`,
    })),
  },
});
