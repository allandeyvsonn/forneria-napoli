import Cardapio from './components/Cardapio/Cardapio';
import ChamadaFinal from './components/ChamadaFinal/ChamadaFinal';
import ComoFunciona from './components/ComoFunciona/ComoFunciona';
import Depoimentos from './components/Depoimentos/Depoimentos';
import Galeria from './components/Galeria/Galeria';
import Jornada from './components/Jornada/Jornada';
import BotaoAnimacoes from './components/BotaoAnimacoes/BotaoAnimacoes';
import Navbar from './components/Navbar/Navbar';
import Palco from './components/Palco/Palco';
import Promocao from './components/Promocao/Promocao';
import Rodape from './components/Rodape/Rodape';
import Sobre from './components/Sobre/Sobre';

export default function App() {
  return (
    <>
      <Navbar />
      <BotaoAnimacoes />
      <main id="conteudo">
        <Jornada />
        <Cardapio />
        <Sobre />
        <ComoFunciona />
        <Depoimentos />
        <Galeria />
        <Promocao />
        <ChamadaFinal />
      </main>
      <Rodape />
      <Palco />
    </>
  );
}
