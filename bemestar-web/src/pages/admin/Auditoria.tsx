import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Paginacao from "../../components/Paginacao";
import { buscarPessoas, buscarRegistroEnfermeiro } from "../../services/auditoriaService";
import Chips, { type Opcao } from "../../ui/Chips";
import Estado, { EstadoVazio } from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import Selo from "../../ui/Selo";
import TituloPagina from "../../ui/TituloPagina";
import { dataHora, descrever, haQuanto, nomeDoTipoDePlano } from "../../utils/auditoria";

type Aba = "pessoas" | "acoes";
type Filtro = "todos" | "online" | "sumidos" | "alerta";

const ABAS: Opcao<Aba>[] = [
  { valor: "pessoas", rotulo: "Pessoas" },
  { valor: "acoes", rotulo: "Minhas ações" },
];
const FILTROS: Opcao<Filtro>[] = [
  { valor: "todos", rotulo: "Todos" },
  { valor: "online", rotulo: "Online" },
  { valor: "sumidos", rotulo: "Sem entrar há 7+ dias" },
  { valor: "alerta", rotulo: "Precisam de atenção" },
];
const SETE_DIAS = 7 * 24 * 60 * 60 * 1000;

function Pessoas() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");
  const { data, isPending, error, refetch, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "auditoria", "pessoas"],
    queryFn: buscarPessoas,
    refetchInterval: 30_000,
  });

  const lista = (data ?? []).filter((p) => {
    if (!p.nome.toLowerCase().includes(busca.trim().toLowerCase())) return false;
    if (filtro === "online") return p.online;
    if (filtro === "alerta") return p.alerta !== null;
    if (filtro === "sumidos") {
      return p.ultimoAcessoEm !== null && dataUpdatedAt - new Date(p.ultimoAcessoEm).getTime() > SETE_DIAS;
    }
    return true;
  });
  const online = data?.filter((p) => p.online).length ?? 0;

  return (
    <>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando auditoria..." />
      {data && (
        <>
          <p className="nota">
            {online} online agora · {data.length} {data.length === 1 ? "pessoa" : "pessoas"}
          </p>
          <label className="campo">
            <span>Buscar por nome</span>
            <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </label>
          <Chips rotulo="Filtro" opcoes={FILTROS} valor={filtro} onMudar={setFiltro} />
          {lista.length === 0 ? (
            <EstadoVazio titulo="Ninguém neste filtro." />
          ) : (
            <ul className="lista">
              {lista.map((p) => (
                <LinhaLista
                  key={p.id}
                  to={`/admin/auditoria/${p.id}`}
                  inicio={<span className={`ponto-presenca ${p.online ? "online" : ""}`} aria-hidden="true" />}
                  titulo={p.nome}
                  sub={`${p.online ? "Online" : haQuanto(p.ultimoAcessoEm)} · ${nomeDoTipoDePlano(p.plano)}`}
                  fim={p.alerta && <Selo tom="atencao">{p.alerta}</Selo>}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}

function Acoes() {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["admin", "auditoria", "enfermeiro", pagina],
    queryFn: () => buscarRegistroEnfermeiro(pagina),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando registro..." />
      {data && data.conteudo.length === 0 && <EstadoVazio titulo="Nenhuma ação registrada ainda." />}
      {data && data.conteudo.length > 0 && (
        <>
          <ul className="eventos">
            {data.conteudo.map((e) => (
              <li key={e.id}>
                <time dateTime={e.criadoEm}>{dataHora(e.criadoEm)}</time>
                <span>
                  {descrever(e)}
                  {e.sobre && <strong> · {e.sobre}</strong>}
                </span>
              </li>
            ))}
          </ul>
          <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} />
        </>
      )}
    </>
  );
}

export default function Auditoria() {
  const [aba, setAba] = useState<Aba>("pessoas");
  return (
    <div className="tela larga">
      <TituloPagina titulo="Auditoria" sub="Quem está usando o app e o que fez. Nunca inclui o diário." />
      <Chips rotulo="Visão" opcoes={ABAS} valor={aba} onMudar={setAba} />
      {aba === "pessoas" ? <Pessoas /> : <Acoes />}
    </div>
  );
}
