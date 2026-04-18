import React from 'react';
import { motion } from 'framer-motion';
import styles from './FloatingWhatsApp.module.css';

export const FloatingWhatsApp: React.FC = () => {
  return (
    <motion.a
      href="https://wa.me/5500000000000"
      target="_blank"
      rel="noopener noreferrer"
      className={styles.floatingBtn}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 2 }}
    >
      <img src="/whatsapp-logo.svg" alt="WhatsApp" width="32" height="32" />
      <span className={styles.tooltip}>Peça agora!</span>
    </motion.a>
  );
};
