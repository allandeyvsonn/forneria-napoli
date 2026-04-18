import React from 'react';
import { Instagram, Facebook, Phone, MapPin, Clock } from 'lucide-react';
import styles from './Footer.module.css';

export const Footer: React.FC = () => {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brand}>
            <h3>
              FORNERIA <span>NAPOLI</span>
            </h3>
            <p>
              A verdadeira pizza artesanal napolitana, com massa de longa
              fermentação e ingredientes premium.
            </p>
            <div className={styles.socials}>
              <a href="#">
                <Instagram />
              </a>
              <a href="#">
                <Facebook />
              </a>
            </div>
          </div>

          <div className={styles.info}>
            <h4>Contato & Endereço</h4>
            <ul>
              <li>
                <Phone size={18} /> (11) 99999-9999
              </li>
              <li>
                <MapPin size={18} /> Rua das Pizzas, 123 - Bairro Gourmet, SP
              </li>
              <li>
                <Clock size={18} /> Ter - Dom: 18:00 às 23:30
              </li>
            </ul>
          </div>

          <div className={styles.payments}>
            <h4>Pagamento</h4>
            <p>Aceitamos todos os cartões e pagamento na entrega.</p>
            <div className={styles.badges}>
              <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                xmlns="http://www.w3.org/2000/svg"
                style={{ filter: 'grayscale(1) brightness(2)', opacity: 0.5 }}
              >
                <circle cx="15" cy="20" r="12" fill="#EB001B" />
                <circle cx="25" cy="20" r="12" fill="#F79E1B" />
              </svg>
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg"
                alt="PayPal"
                width="40"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>
            &copy; 2026 Forneria Napoli. Todos os direitos reservados.{' '}
            <span className={styles.separator}>|</span> Desenvolvido por{' '}
            <a
              href="https://www.linkedin.com/in/allandeyvson/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Allan Deyvson
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
