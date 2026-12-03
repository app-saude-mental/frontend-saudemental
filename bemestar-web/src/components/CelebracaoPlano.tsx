import { Check } from "lucide-react";
import { useAuth } from "../contexts/useAuth";
import { BENEFICIOS } from "../data/beneficios";
import { usePlanoLiberado } from "../hooks/usePlanoLiberado";
import Painel from "../ui/Painel";
import { formatarData } from "../utils/data";

/**
 * Aviso ao voltar ao app depois que o enfermeiro liberou ou renovou o plano.
 * Aparece uma vez por liberação (controle em usePlanoLiberado).
 */
export default function CelebracaoPlano() {
  const { usuario } = useAuth();
  const { evento, plano, confirmar } = usePlanoLiberado(usuario);

  if (!evento || !plano) return null;

  const chave = plano.tipo === "PACIENTE" ? "paciente" : "assinante";
  // o que o plano tem a mais que o Gratuito
  const ganhos = BENEFICIOS.filter((b) => b[chave] !== false && b[chave] !== b.gratuito).map((b) =>
    typeof b[chave] === "string" ? `${b.texto}: ${b[chave]}` : b.texto,
  );

  return (
    <Painel titulo={evento === "renovado" ? "Plano renovado!" : `Seu plano ${plano.nome} foi liberado!`} onFechar={confirmar}>
      {plano.venceEm && <p className="nota">Válido até {formatarData(plano.venceEm)}</p>}
      {evento === "liberado" && ganhos.length > 0 && (
        <ul className="itens">
          {ganhos.map((g) => (
            <li key={g}>
              <Check size={16} aria-hidden="true" /> <span>{g}</span>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn primario" onClick={confirmar}>
        Começar
      </button>
    </Painel>
  );
}
