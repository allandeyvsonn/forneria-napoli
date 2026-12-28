import { Star } from 'lucide-react';
import Folhas from '../Folhas/Folhas';
import Onda from '../Onda/Onda';
import styles from './Depoimentos.module.css';

const DEPOIMENTOS = [
  {
    nome: 'Ricardo Silva',
    texto:
      'A melhor pizza artesanal que já comi! A massa é incrivelmente leve e os ingredientes são nitidamente frescos. Chegou em 30 minutos.',
    origem: 'Pediu pelo iFood',
  },
  {
    nome: 'Ana Oliveira',
    texto:
      'Sou cliente VIP e não troco por nada. A Margherita Especial é divina. O atendimento pelo WhatsApp é super rápido e prático.',
    origem: 'Cliente VIP',
  },
  {
    nome: 'Marcos Souza',
    texto:
      'O mel trufado na pizza de quatro queijos é um diferencial absurdo. Experiência gastronômica de alto nível no conforto de casa.',
    origem: 'Pediu pelo iFood',
  },
  {
    nome: 'Juliana Costa',
    texto:
      'Finalmente uma pizzaria que entrega o que promete. Borda crocante, recheio generoso e entrega pontual. Recomendo muito!',
    origem: 'Cliente recorrente',
  },
];

export default function Depoimentos() {
  return (
    <section
      id="depoimentos"
      data-tinta="escura"
      className={styles.secao}
      aria-labelledby="depoimentos-titulo"
    >
      <Onda cor="var(--farinha)" />
      <Folhas
        folhas={[
          [1, 74, 6, 13, 200, 1.1],
          [2, 90, 26, 8, 60, 1.7],
        ]}
      />
      <div className="conteudo">
        <h2 id="depoimentos-titulo">O que nossos clientes dizem</h2>
      </div>
      <div className={styles.esteira}>
        <div className={styles.trilha}>
          {[0, 1].map((volta) => (
            <ul key={volta} aria-hidden={volta === 1 || undefined}>
              {DEPOIMENTOS.map((d) => (
                <li key={d.nome}>
                  <div
                    className={styles.estrelas}
                    role="img"
                    aria-label="Nota 5 de 5"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={20}
                        fill="currentColor"
                        strokeWidth={0}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote>{d.texto}</blockquote>
                  <p>
                    <strong>{d.nome}</strong>
                    <span>{d.origem}</span>
                  </p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
