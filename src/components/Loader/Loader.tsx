import React from 'react';
import { motion } from 'framer-motion';
import { Pizza } from 'lucide-react';
import styles from './Loader.module.css';

const BRAND = ['F', 'O', 'R', 'N', 'E', 'R', 'I', 'A'];
const SUB = ['N', 'A', 'P', 'O', 'L', 'I'];

const embers = [
  { x: '48%', delay: 0.2, duration: 2.8, size: 4 },
  { x: '52%', delay: 0.9, duration: 3.5, size: 3 },
  { x: '44%', delay: 1.6, duration: 3.1, size: 5 },
];

export const Loader: React.FC = () => (
  <motion.div
    key="loader"
    className={styles.root}
    initial={{ opacity: 1 }}
    exit={{ opacity: 0, scale: 1.04 }}
    transition={{ duration: 0.55, ease: 'easeInOut' }}
  >
    {/* Radial glow background */}
    <div className={styles.glow} />

    {/* Pizza icon */}
    <motion.div
      className={styles.iconWrap}
      initial={{ scale: 0.5, opacity: 0, rotate: -30 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className={styles.iconRotate}
      >
        <Pizza size={72} strokeWidth={1.2} className={styles.pizzaIcon} />
      </motion.div>

      {/* Pulse ring */}
      <motion.div
        className={styles.ring}
        animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </motion.div>

    {/* Brand text — staggered letters */}
    <motion.div
      className={styles.brand}
      initial="hidden"
      animate="visible"
      variants={{
        visible: { transition: { staggerChildren: 0.06, delayChildren: 0.4 } },
      }}
    >
      {BRAND.map((l, i) => (
        <motion.span
          key={i}
          variants={{
            hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
            visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
          }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={styles.letter}
        >
          {l}
        </motion.span>
      ))}

      <span className={styles.spacer} />

      {SUB.map((l, i) => (
        <motion.span
          key={`s${i}`}
          variants={{
            hidden: { opacity: 0, y: 20, filter: 'blur(6px)' },
            visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
          }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.05 * i }}
          className={`${styles.letter} ${styles.accent}`}
        >
          {l}
        </motion.span>
      ))}
    </motion.div>

    {/* Progress bar */}
    <motion.div className={styles.progressTrack}>
      <motion.div
        className={styles.progressFill}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.8, ease: [0.4, 0, 0.2, 1], delay: 0.3 }}
      />
    </motion.div>

    {/* Embers */}
    {embers.map((e, i) => (
      <motion.div
        key={i}
        className={styles.ember}
        style={{ left: e.x, bottom: '38%', width: e.size, height: e.size }}
        animate={{ y: -140, opacity: [0, 0.85, 0] }}
        transition={{
          duration: e.duration,
          repeat: Infinity,
          delay: e.delay,
          ease: 'easeInOut',
        }}
      />
    ))}
  </motion.div>
);
