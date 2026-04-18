import React from 'react';
import { Flame, Timer, UserCheck, Star } from 'lucide-react';
import styles from './Differentials.module.css';

export const Differentials: React.FC = () => {
  const items = [
    { icon: <Flame color="#C41E24" />, text: 'Forno a lenha' },
    { icon: <Timer color="#C41E24" />, text: 'Entrega em 30min' },
    { icon: <UserCheck color="#C41E24" />, text: 'Pizzaiolo italiano' },
    { icon: <Star color="#F5A623" fill="#F5A623" />, text: '4.9 no iFood' },
  ];

  return (
    <div className={styles.differentialsBar}>
      <div className={styles.diffContainer}>
        <div className={styles.track}>
          {Array.from({ length: 8 }, () => items)
            .flat()
            .map((item, index) => (
              <div key={index} className={styles.diffItem}>
                <div className={styles.iconWrapper}>{item.icon}</div>
                <span>{item.text}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
