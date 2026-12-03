import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Apple, Brain, Check, Dumbbell, Flower2, MessagesSquare, Palette, Sparkles } from "lucide-react";
import type { Habito } from "../types/habito";
import { useHabitosDoDia, useMarcarHabito } from "../hooks/useHabitos";
import { getErrorMessage } from "../services/apiError";
import { hojeISO } from "../utils/data";
import Estado from "../ui/Estado";
import Secao from "../ui/Secao";

// cada hábito com seu ícone e sua cor
const VISUAL: Record<Habito, { Icone: LucideIcon; cor: string }> = {
  HOBBY: { Icone: Palette, cor: "var(--primaria)" },
  MEDITACAO: { Icone: Flower2, cor: "var(--primaria)" },
  TERAPIA: { Icone: Brain, cor: "var(--primaria)" },
  CONVERSA: { Icone: MessagesSquare, cor: "var(--primaria)" },
  ESPORTE: { Icone: Dumbbell, cor: "var(--primaria)" },
  ALIMENTACAO: { Icone: Apple, cor: "var(--primaria)" },
  GRATIDAO: { Icone: Sparkles, cor: "var(--primaria)" },
};

// Hábitos de hoje, marcáveis com um toque (usado no Início e em Hábitos).
export default function HabitosHoje({ titulo, acao }: { titulo: string; acao?: ReactNode }) {
  const hoje = hojeISO();
  const { data, isPending, error, refetch } = useHabitosDoDia(hoje);
  const marcar = useMarcarHabito(hoje);
  const completo = !!data && data.total > 0 && data.concluidos === data.total;

  return (
    <Secao
      titulo={titulo}
      acao={
        <span className="secao-extra">
          {data && (
            <span className="secao-contagem" role="status">
              {data.concluidos} de {data.total}
            </span>
          )}
          {acao}
        </span>
      }
    >
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando seus hábitos..." />
      {data && (
        <ul className="habitos-hoje">
          {data.habitos.map(({ habito, texto, concluido }) => {
            const { Icone, cor } = VISUAL[habito] ?? VISUAL.GRATIDAO;
            return (
              <li key={habito}>
                <label className="habito" style={{ "--cor-habito": cor } as CSSProperties}>
                  <input
                    type="checkbox"
                    checked={concluido}
                    onChange={(e) => marcar.mutate({ habito, concluido: e.target.checked })}
                  />
                  <span className="habito-icone" aria-hidden="true">
                    {concluido ? <Check size={18} strokeWidth={2.6} /> : <Icone size={18} />}
                  </span>
                  <span className="habito-texto">{texto}</span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
      {completo && <p className="habitos-parabens">Todos os cuidados de hoje feitos. Orgulhe-se!</p>}
      {marcar.isError && (
        <p className="erro" role="alert">
          {getErrorMessage(marcar.error)}
        </p>
      )}
    </Secao>
  );
}
