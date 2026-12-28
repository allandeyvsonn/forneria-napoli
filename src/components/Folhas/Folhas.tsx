import type { CSSProperties } from 'react';
import styles from './Folhas.module.css';

/** [folha, esquerda %, topo %, tamanho em rem, giro, velocidade] */
export type Folha = [1 | 2 | 3, number, number, number, number, number];

/** Manjericão solto que passa em velocidades diferentes conforme a rolagem. */
export default function Folhas({ folhas }: { folhas: Folha[] }) {
  return (
    <div className={styles.folhas} aria-hidden="true">
      {folhas.map(([n, x, y, tamanho, giro, ritmo], i) => (
        <img
          key={i}
          src={`/ambiente/folha-${n}.webp`}
          alt=""
          width="240"
          height="240"
          loading="lazy"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: `${tamanho}rem`,
              rotate: `${giro}deg`,
              '--anda': `${ritmo * 10}rem`,
              filter: ritmo > 1.4 ? 'blur(3px)' : undefined,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
