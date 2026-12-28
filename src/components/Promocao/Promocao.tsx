import { useSyncExternalStore } from 'react';
import { pedir } from '../../conteudo';
import Onda from '../Onda/Onda';
import styles from './Promocao.module.css';

// Segunda não abre (ter a dom): a chamada já anuncia a terça.
const DIAS = [
  'Domingo',
  'Terça',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
];
const semMudanca = () => () => {};

export default function Promocao() {
  // O HTML é gerado no build, sem saber o dia: ele só entra no navegador.
  const dia = useSyncExternalStore(
    semMudanca,
    () => DIAS[new Date().getDay()],
    () => 'Dia'
  );
  return (
    <section
      data-tinta="clara"
      className={styles.secao}
      aria-labelledby="promo-titulo"
    >
      <Onda cor="var(--tomate-escuro)" />
      <div className={`conteudo ${styles.grade}`}>
        <h2 id="promo-titulo">{dia} da pizza</h2>
        <div className={styles.oferta}>
          <p className={styles.conta}>
            <strong>2 pizzas</strong> pelo valor de <strong>1</strong>
          </p>
          <p>Em pizzas selecionadas, para pedidos via WhatsApp e iFood.</p>
          <a
            href={pedir(
              'Olá! Quero aproveitar a promoção de 2 pizzas pelo valor de 1.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="botao claro"
          >
            Aproveitar agora
          </a>
        </div>
      </div>
    </section>
  );
}
