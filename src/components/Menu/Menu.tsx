import React from 'react';
import { motion } from 'framer-motion';
import { TRANSITIONS } from '../../lib/motion';
import styles from './Menu.module.css';

interface Pizza {
  id: number;
  name: string;
  description: string;
  image: string;
  bestSeller?: boolean;
}

const pizzas: Pizza[] = [
  {
    id: 1,
    name: 'Margherita Especial',
    description:
      'Molho pomodoro pelati, mozzarella di bufala, manjericão fresco e azeite extra virgem.',
    image:
      'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?q=80&w=600&auto=format&fit=crop',
    bestSeller: true,
  },
  {
    id: 2,
    name: 'Pepperoni Supreme',
    description:
      'Mozzarella, pepperoni artesanal crocante, cebola roxa e orégano chileno.',
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=600&auto=format&fit=crop',
    bestSeller: true,
  },
  {
    id: 3,
    name: 'Quatro Queijos Trufada',
    description:
      'Mozzarella, gorgonzola dolce, parmesão 12 meses, catupiry original e toque de mel trufado.',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 4,
    name: 'Calabresa Gourmet',
    description:
      'Calabresa defumada artesanal, cebola caramelizada, azeitonas pretas e mozzarella.',
    image:
      'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 5,
    name: 'Burrata & Presunto',
    description:
      'Presunto di parma, burrata inteira ao centro, rúcula baby e redução de balsâmico.',
    image:
      'https://images.unsplash.com/photo-1593504049359-74330189a345?q=80&w=600&auto=format&fit=crop',
    bestSeller: true,
  },
  {
    id: 6,
    name: 'Veggie Garden',
    description:
      'Abobrinha grelhada, berinjela, pimentões coloridos, cogumelos paris e pesto de manjericão.',
    image:
      'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?q=80&w=600&auto=format&fit=crop',
  },
];

export const Menu: React.FC = () => {
  return (
    <section id="menu" className={styles.menuSection}>
      <div className="container">
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={TRANSITIONS.default}
        >
          <h2>As Mais Pedidas</h2>
          <p>Escolha sua favorita e sinta o sabor da Itália em casa</p>
        </motion.div>

        <div className={styles.grid}>
          {pizzas.map((pizza, index) => (
            <motion.div
              key={pizza.id}
              className={styles.card}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.35,
                ease: 'easeOut',
                delay: index * 0.07,
              }}
              whileHover={{ y: -10 }}
            >
              <div className={styles.imageWrapper}>
                <img
                  src={pizza.image}
                  alt={pizza.name}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
                {pizza.bestSeller && (
                  <span className={styles.badge}>🔥 Mais Vendida</span>
                )}
              </div>
              <div className={styles.cardContent}>
                <h3>{pizza.name}</h3>
                <p>{pizza.description}</p>
                <div className={styles.footer}>
                  <motion.a
                    href="https://wa.me/5500000000000"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.9 }}
                    className={styles.orderBtn}
                  >
                    Pedir Agora
                  </motion.a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
