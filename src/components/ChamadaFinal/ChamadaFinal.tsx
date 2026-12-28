import { ShoppingBag } from 'lucide-react';
import { IFOOD, pedir } from '../../conteudo';
import WhatsApp from '../icones/WhatsApp';
import { Reserva } from '../Jornada/Jornada';
import styles from './ChamadaFinal.module.css';

export default function ChamadaFinal() {
  return (
    <section
      data-tinta="clara"
      className={styles.secao}
      aria-labelledby="final-titulo"
    >
      <div className={styles.palco} data-lugar="final" aria-hidden="true">
        <Reserva nome="final" />
      </div>
      <h2 id="final-titulo">Bateu a fome?</h2>
      <div className={styles.pedido}>
        <p>Peça agora e receba em até 30 minutos.</p>
        <div>
          <a
            href={pedir()}
            target="_blank"
            rel="noopener noreferrer"
            className="botao zap"
          >
            <WhatsApp />
            Pedir pelo WhatsApp
          </a>
          <a
            href={IFOOD}
            target="_blank"
            rel="noopener noreferrer"
            className="botao"
          >
            <ShoppingBag size={20} aria-hidden="true" />
            Pedir pelo iFood
          </a>
        </div>
      </div>
    </section>
  );
}
