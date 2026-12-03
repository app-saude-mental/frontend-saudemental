import HabitosEvolucao from "../components/HabitosEvolucao";
import HabitosHoje from "../components/HabitosHoje";
import Secao from "../ui/Secao";
import TituloPagina from "../ui/TituloPagina";

export default function HabitosPage() {
  return (
    <div className="tela larga">
      <TituloPagina titulo="Hábitos" sub="Marque o que fez hoje e acompanhe sua evolução." />
      <div className="colunas">
        <HabitosHoje titulo="Hoje" />
        <Secao titulo="Evolução">
          <HabitosEvolucao />
        </Secao>
      </div>
    </div>
  );
}
