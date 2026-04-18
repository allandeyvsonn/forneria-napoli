import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, MessageSquare } from 'lucide-react';
import { TRANSITIONS } from '../../lib/motion';
import styles from './Navbar.module.css';
import { clsx } from 'clsx';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Início', href: '#home' },
    { name: 'Cardápio', href: '#menu' },
    { name: 'Sobre', href: '#about' },
    { name: 'Como Funciona', href: '#how-it-works' },
    { name: 'Depoimentos', href: '#testimonials' },
  ];

  return (
    <nav className={clsx(styles.navbar, isScrolled && styles.scrolled)}>
      <div className={clsx('container', styles.navContainer)}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={TRANSITIONS.default}
          className={styles.logo}
        >
          <a href="#home">
            FORNERIA <span>NAPOLI</span>
          </a>
        </motion.div>

        {/* Desktop Menu */}
        <ul className={styles.desktopMenu}>
          {navLinks.map((link, index) => (
            <motion.li
              key={link.name}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...TRANSITIONS.default, delay: index * 0.08 }}
            >
              <a href={link.href}>{link.name}</a>
            </motion.li>
          ))}
        </ul>

        <div className={styles.navActions}>
          <motion.a
            href="https://wa.me/5500000000000"
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              styles.orderBtn,
              !isScrolled && styles.orderBtnOutlined
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...TRANSITIONS.default, delay: 0.4 }}
          >
            <MessageSquare size={18} />
            <span>Peça Agora</span>
          </motion.a>

          <button
            className={styles.mobileMenuToggle}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence mode="wait">
        {isMobileMenuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={TRANSITIONS.fast}
          >
            <ul>
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="https://wa.me/5500000000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileOrderBtn}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Peça pelo WhatsApp
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
