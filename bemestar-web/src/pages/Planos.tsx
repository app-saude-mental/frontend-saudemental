import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { AtualizarStatus } from "../components/BloqueioPremium";
import DesistirPlano from "../components/DesistirPlano";
import { useAuth } from "../contexts/useAuth";
import { DETALHES_PLANO, REGRAS_PLANO, TEXTOS_ASSINATURA, type ChavePlano } from "../data/regrasPlano";
import { usePagamento } from "../hooks/useAssinatura";
import type { PlanoPremium, TipoPlano } from "../types/auth";
import Selo from "../ui/Selo";
import TituloPagina from "../ui/TituloPagina";
import { ROTULO_STATUS, formatarValor, nomeDoPlano, textoVigencia } from "../utils/plano";

const CHAVES: ChavePlano[] = ["gratuito", "assinante", "paciente"];
const TIPO: Record<ChavePlano, TipoPlano> = { gratuito: "GRATUITO", assinante: "ASSINANTE", paciente: "PACIENTE" };
const HERDA: Partial<Record<ChavePlano, string>> = {
  assinante: "Tudo do Gratuito, mais:",
  paciente: "Tudo do Premium Assinante, mais:",
};

export default function Planos() {
  const { usuario } = useAuth();
  const pagamento = usePagamento();
  if (!usuario) return null;

  const plano = usuario.planoEfetivo;
  const vigencia = textoVigencia(plano);
  const contratado: TipoPlano = plano.contratado ?? plano.tipo;
  const pendente = usuario.solicitacaoPendente;
  const ehAdmin = usuario.perfil === "ADMIN";

  // o plano da pessoa vem primeiro
  const ordem = [...CHAVES].sort((a, b) => Number(TIPO[b] === contratado) - Number(TIPO[a] === contratado));

  function preco(chave: ChavePlano) {
    if (chave === "gratuito") return "R$ 0";
    const valor = formatarValor(pagamento.data?.planos.find((p) => p.plano === TIPO[chave])?.valor);
    if (chave === "assinante") return `R$ ${valor ?? "20"} / mês`;
    return valor ? `R$ ${valor} / mês` : "Valor definido na consulta";
  }

  function acao(chave: ChavePlano) {
    if (chave === "gratuito" || ehAdmin) return null;
    const p = TIPO[chave] as PlanoPremium;
    if (pendente) return <p className="nota">Aguardando o enfermeiro.</p>;
    if (contratado === p && plano.status === "SUSPENSO") return <p className="nota">Plano suspenso.</p>;
    const rotulo = plano.tipo === p ? "Renovar" : p === "PACIENTE" ? "Sou paciente" : "Assinar Premium";
    return (
      <Link to={`/planos/premium?plano=${p}`} className={`btn ${plano.tipo === p || p === "ASSINANTE" ? "primario" : ""}`}>
        {rotulo}
      </Link>
    );
  }

  return (
    <div className="tela larga">
      <TituloPagina
        titulo="Planos"
        sub={`Seu plano: ${nomeDoPlano(plano)}${plano.status ? ` · ${ROTULO_STATUS[plano.status]}` : ""}${vigencia ? ` · ${vigencia}` : ""}`}
      />

      {plano.status === "SUSPENSO" && (
        <p className="aviso atencao" role="status">
          Seu plano {plano.nomeContratado} está suspenso. Fale com o enfermeiro para reativá-lo.
        </p>
      )}
      {plano.status === "VENCIDO" && (
        <p className="aviso atencao" role="status">
          Seu plano venceu e sua conta voltou ao Gratuito. Seus registros continuam guardados.
        </p>
      )}
      {pendente && pendente.tipo !== "ARREPENDIMENTO" && (
        <p className="aviso" role="status">
          {TEXTOS_ASSINATURA.aguardando}
        </p>
      )}

      <div className="planos">
        {ordem.map((chave) => {
          const d = DETALHES_PLANO[chave];
          const meu = TIPO[chave] === contratado;
          // a primeira linha ("Tudo o que o plano anterior oferece") vira o título da lista
          const itens: readonly string[] = HERDA[chave] ? d.itens.slice(1) : d.itens;
          return (
            <article key={chave} className={`cartao plano ${meu ? "meu" : ""}`}>
              <header>
                <h2>{chave === "gratuito" ? "Gratuito" : d.titulo}</h2>
                {meu && <Selo tom="primario">Seu plano</Selo>}
              </header>
              <p className="preco">{preco(chave)}</p>
              <p className="nota">{d.resumo}</p>
              {HERDA[chave] && <p className="herda">{HERDA[chave]}</p>}
              <ul className="itens">
                {itens.map((item) => (
                  <li key={item}>
                    <Check size={16} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {chave !== "gratuito" && <p className="nota">{d.rodape}</p>}
              {acao(chave)}
            </article>
          );
        })}
      </div>

      {!ehAdmin && <AtualizarStatus />}
      <DesistirPlano />

      <details className="mais cartao">
        <summary>{REGRAS_PLANO.titulo}</summary>
        <ul className="regras">
          {REGRAS_PLANO.itens.map((regra) => (
            <li key={regra}>{regra}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
