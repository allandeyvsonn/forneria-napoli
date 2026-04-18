import React from 'react';
import { motion } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './About.module.css';
import { clsx } from 'clsx';

const Counter = ({ value, label }: { value: number; label: string }) => {
  return (
    <div className={styles.counterItem}>
      <motion.span
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={TRANSITIONS.default}
      >
        +{value.toLocaleString()}
      </motion.span>
      <p>{label}</p>
    </div>
  );
};

export const About: React.FC = () => {
  return (
    <section id="about" className={styles.aboutSection}>
      <div className={clsx('container', styles.aboutGrid)}>
        <motion.div
          className={styles.imageSide}
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ ...TRANSITIONS.default, duration: 0.5 }}
        >
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=800&auto=format&fit=crop"
            alt="Forno a Lenha"
            referrerPolicy="no-referrer"
          />
          <div className={styles.experienceBadge}>
            <span>Desde</span>
            <strong>2018</strong>
          </div>
        </motion.div>

        <motion.div
          className={styles.textSide}
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ ...TRANSITIONS.default, duration: 0.5 }}
        >
          <span className={styles.subtitle}>Nossa História</span>
          <h2>
            Tradição Italiana com <br /> Toque Contemporâneo
          </h2>
          <p>
            Na Forneria Napoli, acreditamos que a pizza perfeita começa com
            paciência. Nossa massa é fermentada naturalmente por 72 horas,
            resultando em uma base leve, aerada e de fácil digestão.
          </p>
          <p>
            Utilizamos apenas ingredientes premium: farinha italiana tipo 00,
            tomates San Marzano e queijos selecionados de produtores locais.
            Cada pizza é aberta à mão e assada em nosso forno a lenha a 450°C,
            garantindo aquela borda "cornicione" perfeita e o sabor defumado
            inconfundível.
          </p>

          <div className={styles.counters}>
            <Counter value={50000} label="Pizzas entregues" />
            <Counter value={15000} label="Clientes felizes" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
