import { Facebook, Instagram } from 'lucide-react';
import styles from './Rodape.module.css';

export default function Rodape() {
  return (
    <footer data-tinta="clara" className={styles.rodape}>
      <div className={`conteudo ${styles.grade}`}>
        <div>
          <p className={styles.marca}>
            Forneria <span>Napoli</span>
          </p>
          <p>
            A verdadeira pizza artesanal napolitana, com massa de longa
            fermentação e ingredientes premium.
          </p>
          <div className={styles.redes}>
            <a href="#home" aria-label="Instagram da Forneria Napoli">
              <Instagram aria-hidden="true" />
            </a>
            <a href="#home" aria-label="Facebook da Forneria Napoli">
              <Facebook aria-hidden="true" />
            </a>
          </div>
        </div>
        <div>
          <h2>Contato e endereço</h2>
          <address>
            <a href="tel:+5511999999999">(11) 99999-9999</a>
            <span>Rua das Pizzas, 123, Bairro Gourmet, SP</span>
            <span>Ter a dom, das 18:00 às 23:30</span>
          </address>
        </div>
        <div>
          <h2>Pagamento</h2>
          <p>Aceitamos todos os cartões, PayPal e pagamento na entrega.</p>
        </div>
      </div>
      <div className="conteudo">
        <p className={styles.fim}>
          &copy; 2026 Forneria Napoli. Todos os direitos reservados.
          Desenvolvido por{' '}
          <a
            href="https://www.linkedin.com/in/allandeyvson/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Allan Deyvson
          </a>
        </p>
      </div>
    </footer>
  );
}
