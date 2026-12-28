export const WHATSAPP = 'https://wa.me/5500000000000';
export const IFOOD = 'https://www.ifood.com.br';
export const ENDERECO_DO_SITE = 'https://forneria-napoli.pages.dev';

/** Abre o WhatsApp com o pedido já escrito. */
export const pedir = (texto = 'Olá! Quero pedir uma pizza.') =>
  `${WHATSAPP}?text=${encodeURIComponent(texto)}`;

export interface Prato {
  id: string;
  nome: string;
  descricao: string;
  maisVendida?: boolean;
}

export const PRATOS: Prato[] = [
  {
    id: 'margherita',
    nome: 'Margherita Especial',
    descricao:
      'Molho pomodoro pelati, mozzarella di bufala, manjericão fresco e azeite extra virgem.',
    maisVendida: true,
  },
  {
    id: 'pepperoni',
    nome: 'Pepperoni Supreme',
    descricao:
      'Mozzarella, pepperoni artesanal crocante, cebola roxa e orégano chileno.',
    maisVendida: true,
  },
  {
    id: 'quatro-queijos',
    nome: 'Quatro Queijos Trufada',
    descricao:
      'Mozzarella, gorgonzola dolce, parmesão 12 meses, catupiry original e toque de mel trufado.',
  },
  {
    id: 'calabresa',
    nome: 'Calabresa Gourmet',
    descricao:
      'Calabresa defumada artesanal, cebola caramelizada, azeitonas pretas e mozzarella.',
  },
  {
    id: 'burrata',
    nome: 'Burrata & Presunto',
    descricao:
      'Presunto di parma, burrata inteira ao centro, rúcula baby e redução de balsâmico.',
    maisVendida: true,
  },
  {
    id: 'veggie',
    nome: 'Veggie Garden',
    descricao:
      'Abobrinha grelhada, berinjela, pimentões coloridos, cogumelos paris e pesto de manjericão.',
  },
];
