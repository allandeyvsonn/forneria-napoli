import { useEffect, useState } from 'react';
import { pedir } from '../../conteudo';
import styles from './Jornada.module.css';
import { menosMovimento } from '../../movimento';

const DESTAQUES = ['de verdade', 'napolitana', 'do forno'];

const ETAPAS = [
  {
    id: 'massa',
    quadro: 'massa',
    tinta: 'escura',
    titulo: '72 horas de massa',
    texto:
      'Farinha italiana tipo 00 e fermentação natural, sem pressa. Aberta à mão, fica leve, aerada e fácil de digerir.',
  },
  {
    id: 'molho',
    quadro: 'molho',
    tinta: 'clara',
    titulo: 'Tomate San Marzano',
    texto:
      'O molho pomodoro entra no centro e abre em espiral até quase a borda.',
  },
  {
    id: 'queijo',
    quadro: 'queijo',
    tinta: 'clara',
    titulo: 'Queijo e pepperoni',
    texto:
      'Mozzarella de produtores locais, pepperoni artesanal e folhas de manjericão, colocados à mão.',
  },
  {
    id: 'forno',
    quadro: 'forno',
    tinta: 'clara',
    titulo: 'Forno a lenha a 450 °C',
    texto:
      'O calor levanta a borda, o cornicione, tosta a massa e deixa aquele sabor defumado inconfundível.',
  },
  {
    id: 'fatia',
    quadro: 'fatia',
    tinta: 'clara',
    titulo: 'Quentinha em 30 min',
    texto: 'Sai do forno, vai pra caixa e chega na sua casa em até 30 minutos.',
  },
];

const CAMADAS = [
  { camada: 'folhas', nome: 'Manjericão fresco' },
  { camada: 'pepperoni', nome: 'Pepperoni artesanal' },
  { camada: 'queijo', nome: 'Mozzarella derretida' },
  { camada: 'molho', nome: 'Molho San Marzano' },
  { camada: 'massa', nome: 'Massa de 72 horas' },
];

const SELOS = [
  'Forno a lenha',
  'Entrega em 30 min',
  'Pizzaiolo italiano',
  '4.9 no iFood',
];

/** Quadro parado da cena: aparece até o 3D carregar e quando ele não roda. */
export function Reserva({
  nome,
  primeira = false,
}: {
  nome: string;
  primeira?: boolean;
}) {
  return (
    <picture className={styles.reserva}>
      <source
        media="(max-width: 859px)"
        srcSet={`/quadros/${nome}-celular.webp`}
      />
      <img
        src={`/quadros/${nome}.webp`}
        alt=""
        width="1600"
        height="1000"
        fetchPriority={primeira ? 'high' : 'auto'}
        loading={primeira ? 'eager' : 'lazy'}
      />
    </picture>
  );
}

function Destaque() {
  const [atual, setAtual] = useState(0);
  useEffect(() => {
    if (menosMovimento()) return;
    const id = setInterval(
      () => setAtual((a) => (a + 1) % DESTAQUES.length),
      2800
    );
    return () => clearInterval(id);
  }, []);
  return (
    <em className={styles.destaque}>
      <span className="so-leitor">{DESTAQUES[0]}</span>
      {DESTAQUES.map((d, i) => (
        <span key={d} aria-hidden="true" data-ativo={i === atual || undefined}>
          {d}
        </span>
      ))}
    </em>
  );
}

/**
 * Abertura e receita numa sequência só: a cena 3D fica fixa atrás do texto e
 * cada etapa sobe com a própria cor enquanto a pizza é montada no centro.
 */
export default function Jornada() {
  return (
    <div className={styles.jornada} id="home">
      <div className={styles.trilho} aria-hidden="true">
        <div className={styles.palco} data-lugar="jornada">
          {CAMADAS.map((c) => (
            <span
              key={c.camada}
              className={styles.etiqueta}
              data-etiqueta={c.camada}
            >
              {c.nome}
            </span>
          ))}
        </div>
      </div>

      <section
        data-capitulo
        data-tinta="clara"
        className={`${styles.etapa} ${styles.primeira}`}
      >
        <div className={`${styles.cena} ${styles.abertura}`}>
          <Reserva nome="abertura" primeira />
          <div className={styles.apresenta}>
            <h1>
              Pizza artesanal <Destaque />
            </h1>
            <p>
              Massa fermentada por 72 horas, ingredientes selecionados e entrega
              em até 30 minutos.
            </p>
            <div className={styles.acoes}>
              <a
                href={pedir()}
                target="_blank"
                rel="noopener noreferrer"
                className="botao"
              >
                Pedir pelo WhatsApp
              </a>
              <a href="#cardapio" className="botao contorno">
                Ver cardápio
              </a>
            </div>
          </div>
          <div className={styles.selos}>
            <span className="so-leitor">{SELOS.join(', ')}</span>
            <div aria-hidden="true">
              {[0, 1].map((volta) => (
                <ul key={volta}>
                  {[...SELOS, ...SELOS, ...SELOS].map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </section>

      {ETAPAS.map((e) => (
        <section
          key={e.id}
          id={e.id}
          data-capitulo
          data-tinta={e.tinta}
          aria-labelledby={`${e.id}-titulo`}
          className={`${styles.etapa} ${styles[e.id]}`}
        >
          <div className={styles.cena}>
            <Reserva nome={e.quadro} />
            <h2 id={`${e.id}-titulo`}>{e.titulo}</h2>
            <div className={styles.corpo}>
              <p>{e.texto}</p>
              {e.id === 'fatia' && (
                <a
                  href={pedir()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="botao"
                >
                  Pedir a minha
                </a>
              )}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
