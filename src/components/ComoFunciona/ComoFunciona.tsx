import Folhas from '../Folhas/Folhas';
import Onda from '../Onda/Onda';
import styles from './ComoFunciona.module.css';

const PASSOS = ['Escolha sua pizza', 'Faça seu pedido', 'Receba quentinha'];

export default function ComoFunciona() {
  return (
    <section
      id="como-funciona"
      data-tinta="clara"
      className={styles.secao}
      aria-labelledby="como-titulo"
    >
      <Onda cor="var(--manjericao)" />
      <Folhas
        folhas={[
          [2, 52, 6, 8, 20, 1.2],
          [1, 90, 60, 13, -50, 1.8],
          [3, 26, 84, 6, 70, 0.8],
        ]}
      />
      <div className="conteudo">
        <div className={styles.cabeca}>
          <h2 id="como-titulo">Como funciona</h2>
          <p>Seu pedido em 3 passos simples.</p>
        </div>
        <ol className={styles.passos}>
          {PASSOS.map((p, i) => (
            <li key={p}>
              <Fatias n={i + 1} />
              <h3>
                {i + 1}. {p}
              </h3>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Pizza dividida em três: cada passo completa mais um pedaço. */
function Fatias({ n }: { n: number }) {
  const ponto = (g: number, r: number) => {
    const a = ((g - 90) * Math.PI) / 180;
    return `${(60 + r * Math.cos(a)).toFixed(2)} ${(60 + r * Math.sin(a)).toFixed(2)}`;
  };
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={styles.fatias}>
      {[0, 1, 2].map((i) => {
        const [a, b] = [i * 120 + 3, i * 120 + 117];
        const cheia = i < n;
        return (
          <g key={i} data-cheia={cheia || undefined}>
            <path
              d={`M60 60 L${ponto(a, 56)} A56 56 0 0 1 ${ponto(b, 56)} Z`}
            />
            {cheia && (
              <>
                <path
                  d={`M60 60 L${ponto(a, 46)} A46 46 0 0 1 ${ponto(b, 46)} Z`}
                  className={styles.recheio}
                />
                {[
                  [i * 120 + 30, 33, 7],
                  [i * 120 + 62, 22, 5],
                  [i * 120 + 88, 35, 8],
                ].map(([g, r, t]) => {
                  const [cx, cy] = ponto(g, r).split(' ');
                  return (
                    <circle
                      key={g}
                      cx={cx}
                      cy={cy}
                      r={t}
                      className={styles.queijo}
                    />
                  );
                })}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
