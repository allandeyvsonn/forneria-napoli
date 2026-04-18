import React from 'react';
import { motion } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './Gallery.module.css';

const images = [
  {
    url: 'https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?q=80&w=600&auto=format&fit=crop',
    name: 'Forno a Lenha',
  },
  {
    url: 'https://images.unsplash.com/photo-1555072956-7758afb20e8f?q=80&w=600&auto=format&fit=crop',
    name: 'Massa Artesanal',
  },
  {
    url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=600&auto=format&fit=crop',
    name: 'Pepperoni Supreme',
  },
  {
    url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=600&auto=format&fit=crop',
    name: 'Nossa Cozinha',
  },
  {
    url: 'https://images.unsplash.com/photo-1593504049359-74330189a345?q=80&w=600&auto=format&fit=crop',
    name: 'Burrata & Presunto',
  },
  {
    url: 'https://images.unsplash.com/photo-1574126154517-d1e0d89ef734?q=80&w=600&auto=format&fit=crop',
    name: 'Ingredientes Frescos',
  },
];

export const Gallery: React.FC = () => {
  return (
    <section id="gallery" className={styles.gallerySection}>
      <div className="container">
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={TRANSITIONS.default}
        >
          <h2>Nossa Galeria</h2>
          <p>Um pouco do que acontece nos bastidores da Forneria Napoli</p>
        </motion.div>

        <div className={styles.grid}>
          {images.map((img, index) => (
            <motion.div
              key={index}
              className={styles.item}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ ...TRANSITIONS.default, delay: index * 0.08 }}
            >
              <img
                src={img.url}
                alt={img.name}
                referrerPolicy="no-referrer"
                loading="lazy"
              />
              <div className={styles.caption}>
                <span>{img.name}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
