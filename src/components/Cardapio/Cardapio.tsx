import { pedir, PRATOS } from '../../conteudo';
import styles from './Cardapio.module.css';

export default function Cardapio() {
  return (
    <section
      id="cardapio"
      data-tinta="clara"
      className={styles.secao}
      aria-labelledby="cardapio-titulo"
    >
      <div className="conteudo">
        <div className={styles.cabeca}>
          <h2 id="cardapio-titulo">As pizzas mais pedidas</h2>
          <p>Escolha sua favorita e sinta o sabor da Itália em casa.</p>
        </div>
        <ul className={styles.lista}>
          {PRATOS.map((p) => (
            <li key={p.id} className={styles.prato}>
              <div className={styles.disco}>
                <img
                  src={`/pratos/${p.id}.webp`}
                  alt={`Pizza ${p.nome}`}
                  width="560"
                  height="560"
                  loading="lazy"
                />
              </div>
              <h3>{p.nome}</h3>
              {p.maisVendida && (
                <span className={styles.selo}>Mais vendida</span>
              )}
              <p>{p.descricao}</p>
              <a
                href={pedir(`Olá! Quero pedir uma pizza ${p.nome}.`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Pedir ${p.nome} pelo WhatsApp`}
              >
                Pedir agora
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
