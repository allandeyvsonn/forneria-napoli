import Folhas from '../Folhas/Folhas';
import Onda from '../Onda/Onda';
import styles from './Sobre.module.css';

export default function Sobre() {
  return (
    <section
      id="sobre"
      data-tinta="escura"
      className={styles.secao}
      aria-labelledby="sobre-titulo"
    >
      <Onda cor="var(--farinha)" />
      <Folhas
        folhas={[
          [1, 80, 2, 11, 30, 1],
          [3, 84, 30, 6, -60, 1.6],
          [2, 95, 78, 9, 120, 0.7],
        ]}
      />
      <div className={`conteudo ${styles.grade}`}>
        <h2 id="sobre-titulo">Tradição italiana com toque contemporâneo</h2>
        <figure className={styles.foto}>
          <img
            src="/galeria/salao.webp"
            alt="Salão da Forneria Napoli, com mesas de madeira e janelas altas"
            width="1100"
            height="733"
            loading="lazy"
          />
          <figcaption>
            Desde <strong>2018</strong>
          </figcaption>
        </figure>
        <div className={styles.texto}>
          <p>
            Na Forneria Napoli, acreditamos que a pizza perfeita começa com
            paciência. Nossa massa é fermentada naturalmente por 72 horas,
            resultando em uma base leve, aerada e de fácil digestão.
          </p>
          <p>
            Utilizamos apenas ingredientes premium: farinha italiana tipo 00,
            tomates San Marzano e queijos selecionados de produtores locais.
            Cada pizza é aberta à mão e assada em nosso forno a lenha a 450 °C,
            garantindo aquela borda &ldquo;cornicione&rdquo; perfeita e o sabor
            defumado inconfundível.
          </p>
          <dl className={styles.numeros}>
            <div>
              <dt>Pizzas entregues</dt>
              <dd>+50.000</dd>
            </div>
            <div>
              <dt>Clientes felizes</dt>
              <dd>+15.000</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
