import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './HowItWorks.module.css';

const MOBILE_BREAKPOINT = 768;

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined'
      ? window.innerWidth <= MOBILE_BREAKPOINT
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    setIsMobile(mq.matches);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isMobile;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.45 },
  },
};

const stepVariantsMobile = {
  hidden: { opacity: 0, y: -40, scale: 0.88 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

const stepVariantsDesktop = {
  hidden: { opacity: 0, x: -40, scale: 0.88 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

const arrowVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
};

const pathVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.32, ease: 'easeOut' },
  },
};

const Step = ({
  number,
  icon,
  title,
  isMobile,
}: {
  number: number;
  icon: string;
  title: string;
  isMobile: boolean;
}) => (
  <motion.div
    className={styles.step}
    variants={isMobile ? stepVariantsMobile : stepVariantsDesktop}
  >
    <div className={styles.iconWrapper}>
      <span className={styles.stepNumber}>{number}</span>
      <span className={styles.emoji}>{icon}</span>
    </div>
    <h3>{title}</h3>
  </motion.div>
);

const Arrow = () => (
  <motion.div className={styles.arrowContainer} variants={arrowVariants}>
    <svg width="60" height="20" viewBox="0 0 60 20" fill="none">
      <motion.path
        d="M2 10H58M58 10L50 2M58 10L50 18"
        stroke="#F5A623"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={pathVariants}
      />
    </svg>
  </motion.div>
);

export const HowItWorks: React.FC = () => {
  const isMobile = useIsMobile();

  return (
    <section id="how-it-works" className={styles.howSection}>
      <div className="container">
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={TRANSITIONS.default}
        >
          <h2>Como Funciona</h2>
          <p>Seu pedido em 3 passos simples</p>
        </motion.div>

        <motion.div
          className={styles.stepsGrid}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
        >
          <Step
            number={1}
            icon="🍕"
            title="Escolha sua pizza"
            isMobile={isMobile}
          />
          <Arrow />
          <Step
            number={2}
            icon="📱"
            title="Faça seu pedido"
            isMobile={isMobile}
          />
          <Arrow />
          <Step
            number={3}
            icon="🛵"
            title="Receba quentinha"
            isMobile={isMobile}
          />
        </motion.div>
      </div>
    </section>
  );
};
