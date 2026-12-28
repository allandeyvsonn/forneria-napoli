import Onda from '../Onda/Onda';
import styles from './Galeria.module.css';

const FOTOS = [
  ['forno', 'Forno a lenha', 'Pizza napolitana saindo do forno a lenha aceso'],
  [
    'fatia',
    'Queijo de verdade',
    'Fatia levantada com fios longos de queijo derretido',
  ],
  [
    'mesa',
    'Massa artesanal',
    'Mão puxando uma fatia de pizza com cogumelos e mozzarella',
  ],
  [
    'cozinha',
    'Nossa cozinha',
    'Equipe cozinhando em uma cozinha de azulejos brancos',
  ],
  [
    'pepperoni',
    'Pepperoni Supreme',
    'Pizza inteira vista de cima sobre fundo laranja',
  ],
  [
    'panela',
    'Ingredientes frescos',
    'Pizza com tomate, pimentão e cogumelos frescos',
  ],
];

export default function Galeria() {
  return (
    <section
      data-tinta="clara"
      className={styles.secao}
      aria-labelledby="galeria-titulo"
    >
      <Onda cor="var(--carvao)" />
      <div className="conteudo">
        <div className={styles.cabeca}>
          <h2 id="galeria-titulo">Nossa galeria</h2>
          <p>Um pouco do que acontece nos bastidores da Forneria Napoli.</p>
        </div>
        <ul className={styles.grade}>
          {FOTOS.map(([arquivo, nome, alt]) => (
            <li key={arquivo}>
              <figure>
                <div>
                  <img
                    src={`/galeria/${arquivo}.webp`}
                    alt={alt}
                    width="900"
                    height="600"
                    loading="lazy"
                  />
                </div>
                <figcaption>{nome}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
