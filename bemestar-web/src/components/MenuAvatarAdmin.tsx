import { useState } from "react";
import { Crown, Download, User } from "lucide-react";
import { useSaida } from "../hooks/useSaida";
import { useTema, type Tema } from "../hooks/useTema";
import Chips from "../ui/Chips";
import LinhaLista from "../ui/LinhaLista";
import Painel from "../ui/Painel";

const TEMAS: { valor: Tema; rotulo: string }[] = [
  { valor: "claro", rotulo: "Claro" },
  { valor: "escuro", rotulo: "Escuro" },
];

// Conta do enfermeiro: o que não é uma das três abas fica atrás do avatar
export default function MenuAvatarAdmin({ inicial, nome }: { inicial: string; nome: string }) {
  const [aberto, setAberto] = useState(false);
  const { tema, definir } = useTema();
  const sair = useSaida();
  const fechar = () => setAberto(false);

  return (
    <>
      <button type="button" className="avatar" onClick={() => setAberto(true)} aria-label="Sua conta" aria-haspopup="dialog">
        {inicial}
      </button>
      {aberto && (
        <Painel titulo={nome} onFechar={fechar}>
          <ul className="lista">
            <LinhaLista to="/perfil" onClick={fechar} inicio={<User size={18} aria-hidden="true" />} titulo="Perfil" />
            <LinhaLista to="/planos" onClick={fechar} inicio={<Crown size={18} aria-hidden="true" />} titulo="Planos" />
            <LinhaLista to="/instalar" onClick={fechar} inicio={<Download size={18} aria-hidden="true" />} titulo="Instalar o app" />
          </ul>
          <div className="linha-simples">
            <span>Tema</span>
            <Chips rotulo="Tema" opcoes={TEMAS} valor={tema} onMudar={definir} />
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              fechar();
              sair();
            }}
          >
            Sair
          </button>
        </Painel>
      )}
    </>
  );
}
