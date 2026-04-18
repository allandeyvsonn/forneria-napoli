import React from 'react';
import { motion } from 'framer-motion';
import styles from './PromoBanner.module.css';

export const PromoBanner: React.FC = () => {
  const days = [
    'DOMINGO',
    'SEGUNDA',
    'TERÇA',
    'QUARTA',
    'QUINTA',
    'SEXTA',
    'SÁBADO',
  ];
  const today = days[new Date().getDay()];

  return (
    <section className={styles.promoSection}>
      <div className="container">
        <div className={styles.banner}>
          <div className={styles.content}>
            <h2>🍕 {today} DA PIZZA</h2>
            <p>2 pizzas pelo valor de 1 em pizzas selecionadas</p>
            <p className={styles.subtext}>
              Válido para pedidos via WhatsApp e iFood. Aproveite agora!
            </p>
            <motion.a
              href="#menu"
              className={styles.promoBtn}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              Aproveitar agora
            </motion.a>
          </div>
        </div>
      </div>
    </section>
  );
};
