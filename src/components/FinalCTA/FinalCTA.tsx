import React from 'react';
import { motion } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './FinalCTA.module.css';

export const FinalCTA: React.FC = () => {
  return (
    <section className={styles.ctaSection}>
      <div className={styles.texture}></div>
      <div className="container">
        <motion.div
          className={styles.content}
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={TRANSITIONS.default}
        >
          <h2>Bateu a fome?</h2>
          <p>Peça agora e receba em até 30 minutos</p>

          <div className={styles.btnGroup}>
            <motion.a
              href="https://wa.me/5500000000000"
              className={styles.whatsappBtn}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <img
                src="/whatsapp-logo.svg"
                alt="WhatsApp"
                width="28"
                height="28"
              />
              WhatsApp
            </motion.a>

            <motion.a
              href="https://www.ifood.com.br"
              className={styles.ifoodBtn}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <img src="/ifood-logo.svg" alt="iFood" width="28" height="28" />
              iFood
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
