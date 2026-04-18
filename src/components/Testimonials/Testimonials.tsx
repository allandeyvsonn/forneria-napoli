import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { TRANSITIONS } from '../../lib/motion';
import styles from './Testimonials.module.css';

const testimonials = [
  {
    id: 1,
    name: 'Ricardo Silva',
    text: 'A melhor pizza artesanal que já comi! A massa é incrivelmente leve e os ingredientes são nitidamente frescos. Chegou em 30 minutos.',
    source: 'Pediu pelo iFood',
    rating: 5,
  },
  {
    id: 2,
    name: 'Ana Oliveira',
    text: 'Sou cliente VIP e não troco por nada. A Margherita Especial é divina. O atendimento pelo WhatsApp é super rápido e prático.',
    source: 'Cliente VIP',
    rating: 5,
  },
  {
    id: 3,
    name: 'Marcos Souza',
    text: 'O mel trufado na pizza de quatro queijos é um diferencial absurdo. Experiência gastronômica de alto nível no conforto de casa.',
    source: 'Pediu pelo iFood',
    rating: 5,
  },
  {
    id: 4,
    name: 'Juliana Costa',
    text: 'Finalmente uma pizzaria que entrega o que promete. Borda crocante, recheio generoso e entrega pontual. Recomendo muito!',
    source: 'Cliente Recorrente',
    rating: 5,
  },
];

export const Testimonials: React.FC = () => {
  return (
    <section id="testimonials" className={styles.testimonialsSection}>
      <div className="container">
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={TRANSITIONS.default}
        >
          <h2>O que nossos clientes dizem</h2>
          <p>A satisfação de quem já provou a verdadeira pizza artesanal</p>
        </motion.div>

        <div className={styles.carousel}>
          <div className={styles.track}>
            {[...testimonials, ...testimonials].map((item, index) => (
              <div key={index} className={styles.card}>
                <div className={styles.stars}>
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} size={16} fill="#F5A623" color="#F5A623" />
                  ))}
                </div>
                <p className={styles.text}>"{item.text}"</p>
                <div className={styles.footer}>
                  <strong>{item.name}</strong>
                  <span>{item.source}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
