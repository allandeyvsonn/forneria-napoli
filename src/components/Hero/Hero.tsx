import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './Hero.module.css';
import { clsx } from 'clsx';

const highlights = ['de Verdade', 'Napolitana', 'do Forno', 'Artesanal'];

export const Hero: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % highlights.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const embers = [
    { x: '62%', delay: 0, duration: 4.5, size: 4 },
    { x: '72%', delay: 1.8, duration: 6, size: 3 },
    { x: '80%', delay: 3.2, duration: 5, size: 5 },
  ];

  return (
    <section id="home" className={styles.hero}>
      <motion.div
        className={styles.heroBg}
        animate={{ scale: 1.06, x: -10 }}
        initial={{ scale: 1, x: 0 }}
        transition={{
          duration: 14,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
        }}
      />

      <div className={styles.heroOverlay}></div>

      <div className={clsx('container', styles.heroContent)}>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className={styles.textSide}
        >
          <motion.h1
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...TRANSITIONS.default, delay: 0.15 }}
          >
            Pizza Artesanal
            <br />
            <span className={styles.highlightWrapper}>
              <AnimatePresence mode="wait">
                <motion.span
                  key={current}
                  className={styles.highlightWord}
                  initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -18, filter: 'blur(4px)' }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                >
                  {highlights[current]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...TRANSITIONS.default, delay: 0.3 }}
            className={styles.shimmerText}
          >
            Massa fermentada 72h • Ingredientes selecionados • Entrega em até
            30min
          </motion.p>

          <div className={styles.ctaGroup}>
            <motion.a
              href="https://wa.me/5500000000000"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.primaryBtn}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Peça agora pelo WhatsApp
            </motion.a>

            <motion.a
              href="#menu"
              className={styles.secondaryBtn}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ver cardápio
            </motion.a>
          </div>
        </motion.div>
      </div>

      {embers.map((ember, idx) => (
        <motion.div
          key={idx}
          className={styles.ember}
          style={{
            left: ember.x,
            bottom: '20%',
            width: ember.size,
            height: ember.size,
          }}
          animate={{ y: -120, opacity: [0, 0.7, 0] }}
          transition={{
            duration: ember.duration,
            repeat: Infinity,
            delay: ember.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </section>
  );
};
