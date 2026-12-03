import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import Paginacao from "../../components/Paginacao";
import { useAdminUsuarios } from "../../hooks/useAdmin";
import type { FiltroUsuarios } from "../../types/admin";
import type { StatusPlano } from "../../types/auth";
import Chips, { type Opcao } from "../../ui/Chips";
import Estado, { EstadoVazio } from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import Selo from "../../ui/Selo";
import TituloPagina from "../../ui/TituloPagina";
import { ROTULO_STATUS, nomeDoPlano, textoVigencia } from "../../utils/plano";

const PLANOS = ["GRATUITO", "ASSINANTE", "PACIENTE"] as const;
const STATUS: StatusPlano[] = ["ATIVO", "SUSPENSO", "VENCIDO", "CANCELADO"];

// filtros rápidos: cada chip define os parâmetros abaixo e limpa os outros desta lista
type Rapido = "todos" | "gratuito" | "assinante" | "paciente" | "vencendo" | "duvida" | "solicitacao";
const CHAVES_RAPIDAS = ["plano", "vencendoEmDias", "comDuvidaPendente", "comSolicitacaoPendente"];
const RAPIDOS: (Opcao<Rapido> & { params: Record<string, string> })[] = [
  { valor: "todos", rotulo: "Todos", params: {} },
  { valor: "gratuito", rotulo: "Gratuito", params: { plano: "GRATUITO" } },
  { valor: "assinante", rotulo: "Assinante", params: { plano: "ASSINANTE" } },
  { valor: "paciente", rotulo: "Paciente", params: { plano: "PACIENTE" } },
  { valor: "vencendo", rotulo: "Vencendo", params: { vencendoEmDias: "7" } },
  { valor: "duvida", rotulo: "Com dúvida", params: { comDuvidaPendente: "true" } },
  { valor: "solicitacao", rotulo: "Com solicitação", params: { comSolicitacaoPendente: "true" } },
];

// Filtros ficam na URL: os números da visão geral abrem a lista já filtrada
function lerFiltro(params: URLSearchParams): FiltroUsuarios {
  const plano = params.get("plano");
  const status = params.get("status");
  const dias = Number(params.get("vencendoEmDias"));
  const ordenar = params.get("ordenar");
  return {
    busca: params.get("busca") || undefined,
    plano: PLANOS.find((p) => p === plano),
    status: STATUS.find((s) => s === status),
    vencendoEmDias: dias > 0 ? dias : undefined,
    comSolicitacaoPendente: params.get("comSolicitacaoPendente") === "true" || undefined,
    comDuvidaPendente: params.get("comDuvidaPendente") === "true" || undefined,
    ordenar: ordenar === "email" || ordenar === "venceEm" || ordenar === "criadoEm" ? ordenar : "nome",
    direcao: params.get("direcao") === "desc" ? "desc" : "asc",
    pagina: Math.max(Number(params.get("pagina")) || 0, 0),
  };
}

function rapidoAtivo(f: FiltroUsuarios): Rapido | null {
  const ativos = [f.plano, f.vencendoEmDias, f.comDuvidaPendente, f.comSolicitacaoPendente].filter(Boolean).length;
  if (ativos === 0) return "todos";
  if (ativos > 1) return null;
  if (f.plano) return f.plano.toLowerCase() as Rapido;
  if (f.vencendoEmDias) return "vencendo";
  return f.comDuvidaPendente ? "duvida" : "solicitacao";
}

export default function Usuarios() {
  const [params, setParams] = useSearchParams();
  const filtro = lerFiltro(params);
  const [busca, setBusca] = useState(filtro.busca ?? "");
  const { data, isPending, error, refetch, isPlaceholderData } = useAdminUsuarios(filtro);

  // altera parâmetros e volta para a primeira página
  function definir(mudancas: Record<string, string | undefined>) {
    const novos = new URLSearchParams(params);
    if (!("pagina" in mudancas)) novos.delete("pagina");
    for (const [chave, valor] of Object.entries(mudancas)) {
      if (valor) novos.set(chave, valor);
      else novos.delete(chave);
    }
    setParams(novos, { replace: true });
  }

  function buscar(e: FormEvent) {
    e.preventDefault();
    definir({ busca: busca.trim() || undefined });
  }

  function escolherRapido(valor: Rapido) {
    const limpar = Object.fromEntries(CHAVES_RAPIDAS.map((c) => [c, undefined as string | undefined]));
    definir({ ...limpar, ...RAPIDOS.find((r) => r.valor === valor)?.params });
  }

  return (
    <div className="tela larga">
      <TituloPagina
        titulo="Usuários"
        sub={data ? `${data.totalElementos} ${data.totalElementos === 1 ? "pessoa" : "pessoas"}` : undefined}
      />

      <form className="busca" onSubmit={buscar} role="search">
        <label className="campo">
          <span>Buscar por nome ou e-mail</span>
          <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </label>
        <button type="submit" className="btn primario" aria-label="Buscar">
          <Search size={18} aria-hidden="true" />
        </button>
      </form>

      <div className="filtros">
        <Chips rotulo="Filtro rápido" opcoes={RAPIDOS} valor={rapidoAtivo(filtro)} onMudar={escolherRapido} />
        <details className="mais">
          <summary>Mais filtros</summary>
          <div className="mais-filtros">
            <label className="campo">
              <span>Situação</span>
              <select value={filtro.status ?? ""} onChange={(e) => definir({ status: e.target.value || undefined })}>
                <option value="">Todas</option>
                {STATUS.map((s) => (
                  <option key={s} value={s}>
                    {ROTULO_STATUS[s]}
                  </option>
                ))}
              </select>
            </label>
            <label className="campo">
              <span>Vencendo em</span>
              <select
                value={filtro.vencendoEmDias ?? ""}
                onChange={(e) => definir({ vencendoEmDias: e.target.value || undefined })}
              >
                <option value="">Qualquer data</option>
                <option value="3">3 dias</option>
                <option value="7">7 dias</option>
                <option value="15">15 dias</option>
              </select>
            </label>
            <label className="campo">
              <span>Ordenar por</span>
              <select
                value={`${filtro.ordenar}-${filtro.direcao}`}
                onChange={(e) => {
                  const [ordenar, direcao] = e.target.value.split("-");
                  definir({ ordenar, direcao });
                }}
              >
                <option value="nome-asc">Nome (A–Z)</option>
                <option value="venceEm-asc">Vencimento mais próximo</option>
                <option value="criadoEm-desc">Cadastro mais recente</option>
                <option value="email-asc">E-mail (A–Z)</option>
              </select>
            </label>
          </div>
        </details>
      </div>

      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando usuários..." />
      {data && data.conteudo.length === 0 && <EstadoVazio titulo="Nenhum usuário encontrado com esses filtros." />}

      {data && data.conteudo.length > 0 && (
        <>
          <div className="usuarios-cabecalho" aria-hidden="true">
            <span>Usuário</span>
            <span>Plano e vigência</span>
            <span>Pendências</span>
          </div>
          <ul className={`lista usuarios ${isPlaceholderData ? "carregando" : ""}`}>
            {data.conteudo.map((u) => {
              const vigencia = textoVigencia(u.planoEfetivo);
              const status = u.planoEfetivo.status;
              return (
                <LinhaLista
                  key={u.id}
                  to={`/admin/usuarios/${u.id}`}
                  titulo={u.nome}
                  sub={u.email}
                  fim={
                    <>
                      <span className="usuario-plano">
                        <span>
                          {nomeDoPlano(u.planoEfetivo)}
                          {status && status !== "ATIVO" && ` · ${ROTULO_STATUS[status]}`}
                        </span>
                        {vigencia && <small>{vigencia}</small>}
                      </span>
                      <span className="usuario-pendencias">
                        {u.solicitacaoPendente && <Selo tom="atencao">Solicitação</Selo>}
                        {u.duvidasPendentes > 0 && (
                          <Selo tom="atencao">
                            {u.duvidasPendentes} {u.duvidasPendentes > 1 ? "dúvidas" : "dúvida"}
                          </Selo>
                        )}
                      </span>
                    </>
                  }
                />
              );
            })}
          </ul>
          <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={(p) => definir({ pagina: String(p) })} />
        </>
      )}
    </div>
  );
}
