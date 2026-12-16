import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { buscarRanking } from "../../services/auditoriaService";
import Chips, { type Opcao } from "../../ui/Chips";
import Estado, { EstadoVazio } from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import TituloPagina from "../../ui/TituloPagina";
import { haQuanto, nomeDoTipoDePlano, plural, tempoDeUso } from "../../utils/auditoria";

type Periodo = "1" | "7" | "30";
type Filtro = "todos" | "online" | "sumidos";

const PERIODOS: Opcao<Periodo>[] = [
  { valor: "1", rotulo: "Hoje" },
  { valor: "7", rotulo: "7 dias" },
  { valor: "30", rotulo: "30 dias" },
];
const FILTROS: Opcao<Filtro>[] = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "online", rotulo: "Online" },
  { valor: "sumidos", rotulo: "Sem entrar há 7+ dias" },
];
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

// Só acesso: online, último acesso, tempo de uso e ranking. Nada do que a pessoa faz.
export default function Auditoria() {
  const [periodo, setPeriodo] = useState<Periodo>("7");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");
  const { data, isPending, error, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "auditoria", periodo],
    queryFn: () => buscarRanking(Number(periodo)),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  // a posição no ranking vem do servidor e não muda com o filtro
  const lista = (data ?? [])
    .map((p, i) => ({ ...p, posicao: i + 1 }))
    .filter((p) => {
      if (!p.nome.toLowerCase().includes(busca.trim().toLowerCase())) return false;
      if (filtro === "online") return p.online;
      if (filtro === "sumidos") {
        return p.ultimoAcessoEm !== null && dataUpdatedAt - new Date(p.ultimoAcessoEm).getTime() > SETE_DIAS;
      }
      return true;
    });

  const online = data?.filter((p) => p.online).length ?? 0;
  const ativos = data?.filter((p) => p.acessos > 0).length ?? 0;
  const minutos = data?.reduce((soma, p) => soma + p.minutos, 0) ?? 0;

  return (
    <div className="tela larga">
      <TituloPagina titulo="Auditoria" sub="Ranking de quem mais acessa o app." />
      <Chips rotulo="Período" opcoes={PERIODOS} valor={periodo} onMudar={setPeriodo} />
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando auditoria..." />
      {data && (
        <>
          <ul className="resumo-acesso">
            <li>
              <strong>{online}</strong>
              <span>online agora</span>
            </li>
            <li>
              <strong>{ativos}</strong>
              <span>{ativos === 1 ? "acessou" : "acessaram"}</span>
            </li>
            <li>
              <strong>{tempoDeUso(minutos)}</strong>
              <span>de uso</span>
            </li>
          </ul>
          <label className="campo">
            <span>Buscar por nome</span>
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <Chips rotulo="Filtro" opcoes={FILTROS} valor={filtro} onMudar={setFiltro} />
          {lista.length === 0 ? (
            <EstadoVazio titulo="Ninguém neste filtro." />
          ) : (
            <ol className="lista">
              {lista.map((p) => (
                <LinhaLista
                  key={p.id}
                  to={`/admin/usuarios/${p.id}`}
                  inicio={<span className="posicao">{p.posicao}º</span>}
                  titulo={
                    <>
                      <span className={`ponto-presenca ${p.online ? "online" : ""}`} aria-hidden="true" /> {p.nome}
                    </>
                  }
                  sub={
                    <>
                      {p.online ? "Online" : `Último acesso ${haQuanto(p.ultimoAcessoEm)}`} ·{" "}
                      {nomeDoTipoDePlano(p.plano)}
                      <br />
                      {plural(p.acessos, "acesso", "acessos")} · {tempoDeUso(p.minutos)} ·{" "}
                      {plural(p.diasAtivos, "dia", "dias")}
                    </>
                  }
                />
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
