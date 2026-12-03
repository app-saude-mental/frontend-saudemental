import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AnexosLista from "../../components/AnexosLista";
import Paginacao from "../../components/Paginacao";
import RespostaDuvidaForm from "../../components/admin/RespostaDuvidaForm";
import {
  useAdminDuvidas,
  useAdminSolicitacoes,
  useAdminUsuario,
  useAtenderSolicitacao,
  useFilasAbertas,
  useRecusarSolicitacao,
  useSolicitacoesResolvidas,
} from "../../hooks/useAdmin";
import { usePaginaLocal } from "../../hooks/usePaginaLocal";
import { getErrorMessage } from "../../services/apiError";
import type { AdminDuvida, AdminSolicitacao } from "../../types/admin";
import type { StatusSolicitacao, TipoSolicitacao } from "../../types/assinatura";
import Chips, { type Opcao } from "../../ui/Chips";
import Confirmacao from "../../ui/Confirmacao";
import Estado, { EstadoVazio } from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import Painel from "../../ui/Painel";
import Secao from "../../ui/Secao";
import Selo from "../../ui/Selo";
import TituloPagina from "../../ui/TituloPagina";
import { formatarDataHora } from "../../utils/data";

type Tipo = "todas" | "duvidas" | "solicitacoes";
type Situacao = "abertas" | "resolvidas" | "todas" | "atendidas" | "recusadas";
type Selecionada = { tipo: "solicitacao"; item: AdminSolicitacao } | { tipo: "duvida"; item: AdminDuvida };

const TIPOS: Opcao<Tipo>[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "duvidas", rotulo: "Dúvidas" },
  { valor: "solicitacoes", rotulo: "Solicitações" },
];

const SITUACOES: Opcao<Situacao>[] = [
  { valor: "abertas", rotulo: "Abertas" },
  { valor: "resolvidas", rotulo: "Resolvidas" },
  { valor: "todas", rotulo: "Todas" },
];

const SITUACOES_SOLICITACAO: Opcao<Situacao>[] = [
  ...SITUACOES,
  { valor: "atendidas", rotulo: "Atendidas" },
  { valor: "recusadas", rotulo: "Recusadas" },
];

// aceita também os valores dos endereços antigos (PENDENTE, RESPONDIDA, TODAS...)
const DE_PARA: Record<string, Situacao> = {
  resolvidas: "resolvidas",
  RESPONDIDA: "resolvidas",
  todas: "todas",
  TODAS: "todas",
  atendidas: "atendidas",
  ATENDIDA: "atendidas",
  recusadas: "recusadas",
  RECUSADA: "recusadas",
};

const ROTULO_TIPO: Record<TipoSolicitacao, string> = {
  PIX_INFORMADO: "Informou PIX",
  CONTATO_ENFERMEIRO: "Quer falar com o enfermeiro",
  ARREPENDIMENTO: "Quer desistir (arrependimento)",
};

const ROTULO_STATUS: Record<StatusSolicitacao, string> = {
  PENDENTE: "Aberta",
  ATENDIDA: "Atendida",
  RECUSADA: "Recusada",
};

const nomePlano = (p: "ASSINANTE" | "PACIENTE") => (p === "PACIENTE" ? "Premium Paciente" : "Premium Assinante");

// mesma chave de antes: o que chegou depois da última visita ganha o marcador "novo"
const CHAVE_VISTO = "respire-notificacoes-vistas";
function lerVisto(): string {
  try {
    return localStorage.getItem(CHAVE_VISTO) ?? "";
  } catch {
    return "";
  }
}

const dataDe = (s: Selecionada) => (s.tipo === "solicitacao" ? s.item.solicitacao.criadaEm : s.item.criadoEm);
const chaveDe = (s: Selecionada) => (s.tipo === "solicitacao" ? `s${s.item.solicitacao.id}` : `d${s.item.id}`);

export default function Pendencias() {
  const [params, setParams] = useSearchParams();
  const brutoTipo = params.get("tipo");
  const situacao: Situacao = DE_PARA[params.get("status") ?? ""] ?? "abertas";
  const soSolicitacao = situacao === "atendidas" || situacao === "recusadas";
  const tipo: Tipo = soSolicitacao
    ? "solicitacoes"
    : brutoTipo === "duvidas" || brutoTipo === "solicitacoes"
      ? brutoTipo
      : "todas";

  const [selecionada, setSelecionada] = useState<Selecionada | null>(null);
  const [feito, setFeito] = useState<string | null>(null);
  const [visto] = useState(lerVisto);

  function filtrar(novoTipo: Tipo, nova: Situacao) {
    const s = novoTipo !== "solicitacoes" && (nova === "atendidas" || nova === "recusadas") ? "resolvidas" : nova;
    setFeito(null);
    setParams({ tipo: novoTipo, status: s }, { replace: true });
  }

  function abrir(s: Selecionada) {
    setFeito(null);
    setSelecionada(s);
  }

  function concluir(mensagem: string) {
    setSelecionada(null);
    setFeito(mensagem);
  }

  return (
    <div className="tela">
      <TituloPagina titulo="Pendências" sub="Dúvidas e solicitações em um só lugar." />
      <div className="filtros">
        <Chips rotulo="Tipo" opcoes={TIPOS} valor={tipo} onMudar={(t) => filtrar(t, situacao)} />
        <Chips
          rotulo="Situação"
          opcoes={tipo === "solicitacoes" ? SITUACOES_SOLICITACAO : SITUACOES}
          valor={situacao}
          onMudar={(s) => filtrar(tipo, s)}
        />
      </div>

      {feito && (
        <p className="ok" role="status">
          {feito}
        </p>
      )}

      {situacao === "abertas" ? (
        <Abertas tipo={tipo} visto={visto} abrir={abrir} />
      ) : (
        <>
          {tipo !== "duvidas" && <HistoricoSolicitacoes key={`s-${situacao}`} situacao={situacao} abrir={abrir} />}
          {tipo !== "solicitacoes" && <HistoricoDuvidas key={`d-${situacao}`} situacao={situacao} abrir={abrir} />}
        </>
      )}

      {selecionada?.tipo === "solicitacao" && (
        <DetalheSolicitacao item={selecionada.item} onFechar={() => setSelecionada(null)} onFeito={concluir} />
      )}
      {selecionada?.tipo === "duvida" && (
        <DetalheDuvida item={selecionada.item} onFechar={() => setSelecionada(null)} onFeito={concluir} />
      )}
    </div>
  );
}

function Linha({ s, novo, abrir }: { s: Selecionada; novo?: boolean; abrir: (s: Selecionada) => void }) {
  if (s.tipo === "solicitacao") {
    const sol = s.item.solicitacao;
    return (
      <LinhaLista
        onClick={() => abrir(s)}
        titulo={s.item.usuario.nome}
        sub={`${ROTULO_TIPO[sol.tipo]} · ${nomePlano(sol.planoDesejado)} · ${formatarDataHora(sol.criadaEm)}`}
        fim={
          <>
            {novo && <Selo tom="primario">novo</Selo>}
            <Selo tom={sol.status === "PENDENTE" ? "atencao" : "neutro"}>
              {sol.status === "PENDENTE" ? "Solicitação" : ROTULO_STATUS[sol.status]}
            </Selo>
          </>
        }
      />
    );
  }
  const d = s.item;
  return (
    <LinhaLista
      onClick={() => abrir(s)}
      titulo={d.usuario.nome}
      sub={
        <>
          <span className="recorte uma">{d.mensagem}</span>
          <span>{formatarDataHora(d.criadoEm)}</span>
        </>
      }
      fim={
        <>
          {novo && <Selo tom="primario">novo</Selo>}
          <Selo tom={d.resposta ? "neutro" : "atencao"}>{d.resposta ? "Respondida" : "Dúvida"}</Selo>
        </>
      }
    />
  );
}

function Abertas({ tipo, visto, abrir }: { tipo: Tipo; visto: string; abrir: (s: Selecionada) => void }) {
  const { data, isPending, error, refetch } = useFilasAbertas();
  const todas: Selecionada[] = data
    ? [
        ...(tipo !== "duvidas" ? data.solicitacoes.map((item) => ({ tipo: "solicitacao" as const, item })) : []),
        ...(tipo !== "solicitacoes" ? data.duvidas.map((item) => ({ tipo: "duvida" as const, item })) : []),
      ].sort((a, b) => dataDe(b).localeCompare(dataDe(a)))
    : [];
  const paginas = usePaginaLocal(todas, 8);
  const maisRecente = todas[0] ? dataDe(todas[0]) : "";

  useEffect(() => {
    if (!maisRecente || maisRecente <= lerVisto()) return;
    try {
      localStorage.setItem(CHAVE_VISTO, maisRecente);
    } catch {
      // sem localStorage: o marcador "novo" vale só nesta visita
    }
  }, [maisRecente]);

  return (
    <>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando pendências..." />
      {data && todas.length === 0 && <EstadoVazio titulo="Tudo em dia" texto="Nada aguardando você." />}
      {todas.length > 0 && (
        <ul className="lista">
          {paginas.itens.map((s) => (
            <Linha key={chaveDe(s)} s={s} novo={dataDe(s) > visto} abrir={abrir} />
          ))}
        </ul>
      )}
      <Paginacao
        pagina={paginas.pagina}
        totalPaginas={paginas.totalPaginas}
        onMudar={paginas.setPagina}
        rotulo="Páginas de pendências"
        totalItens={paginas.total}
        nomeItem={["pendência", "pendências"]}
      />
    </>
  );
}

function HistoricoSolicitacoes({ situacao, abrir }: { situacao: Situacao; abrir: (s: Selecionada) => void }) {
  return (
    <Secao titulo="Solicitações">
      {situacao === "resolvidas" ? (
        <SolicitacoesResolvidas abrir={abrir} />
      ) : (
        <SolicitacoesDoServidor
          status={situacao === "atendidas" ? "ATENDIDA" : situacao === "recusadas" ? "RECUSADA" : undefined}
          abrir={abrir}
        />
      )}
    </Secao>
  );
}

function ListaSolicitacoes({ itens, abrir }: { itens: AdminSolicitacao[]; abrir: (s: Selecionada) => void }) {
  if (itens.length === 0) return <EstadoVazio titulo="Nenhuma solicitação aqui." />;
  return (
    <ul className="lista">
      {itens.map((item) => (
        <Linha key={item.solicitacao.id} s={{ tipo: "solicitacao", item }} abrir={abrir} />
      ))}
    </ul>
  );
}

function SolicitacoesResolvidas({ abrir }: { abrir: (s: Selecionada) => void }) {
  const { data, isPending, error, refetch } = useSolicitacoesResolvidas();
  const paginas = usePaginaLocal(data, 8);
  return (
    <>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && <ListaSolicitacoes itens={paginas.itens} abrir={abrir} />}
      <Paginacao
        pagina={paginas.pagina}
        totalPaginas={paginas.totalPaginas}
        onMudar={paginas.setPagina}
        rotulo="Páginas de solicitações"
      />
    </>
  );
}

function SolicitacoesDoServidor({
  status,
  abrir,
}: {
  status: StatusSolicitacao | undefined;
  abrir: (s: Selecionada) => void;
}) {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useAdminSolicitacoes(status, pagina);
  return (
    <>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && <ListaSolicitacoes itens={data.conteudo} abrir={abrir} />}
      {data && (
        <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} rotulo="Páginas de solicitações" />
      )}
    </>
  );
}

function HistoricoDuvidas({ situacao, abrir }: { situacao: Situacao; abrir: (s: Selecionada) => void }) {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useAdminDuvidas(situacao === "resolvidas" ? "RESPONDIDA" : undefined, pagina);
  return (
    <Secao titulo="Dúvidas">
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.conteudo.length === 0 && <EstadoVazio titulo="Nenhuma dúvida aqui." />}
      {data && data.conteudo.length > 0 && (
        <ul className="lista">
          {data.conteudo.map((item) => (
            <Linha key={item.id} s={{ tipo: "duvida", item }} abrir={abrir} />
          ))}
        </ul>
      )}
      {data && <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} rotulo="Páginas de dúvidas" />}
    </Secao>
  );
}

function DetalheDuvida({ item, onFechar, onFeito }: { item: AdminDuvida; onFechar: () => void; onFeito: (m: string) => void }) {
  return (
    <Painel titulo="Dúvida" onFechar={onFechar} className="cheio">
      <p className="meta">
        <Link to={`/admin/usuarios/${item.usuario.id}`} className="link">
          {item.usuario.nome}
        </Link>
        {formatarDataHora(item.criadoEm)}
      </p>
      <p className="texto-longo">{item.mensagem}</p>
      <AnexosLista anexos={item.anexos ?? []} comoAdmin />
      <RespostaDuvidaForm duvidaId={item.id} respostaAtual={item.resposta} onSalvo={() => onFeito("Resposta enviada.")} />
      {item.respondidaEm && (
        <p className="nota">
          Respondida em {formatarDataHora(item.respondidaEm)}
          {item.respondidaPorNome && ` por ${item.respondidaPorNome}`}
        </p>
      )}
    </Painel>
  );
}

function DetalheSolicitacao({
  item,
  onFechar,
  onFeito,
}: {
  item: AdminSolicitacao;
  onFechar: () => void;
  onFeito: (m: string) => void;
}) {
  const s = item.solicitacao;
  const usuario = useAdminUsuario(item.usuario.id);
  const atender = useAtenderSolicitacao();
  const recusar = useRecusarSolicitacao();
  const [acao, setAcao] = useState<"atender" | "recusar" | null>(null);

  const desistencia = s.tipo === "ARREPENDIMENTO";
  const plano = usuario.data?.planoEfetivo;
  const vigente = !!plano && (plano.status === "ATIVO" || plano.status === "SUSPENSO") && !!plano.venceEm;
  const rotuloAtender = desistencia ? "Devolvi o PIX: cancelar plano" : vigente ? "Renovar" : "Ativar plano";
  const mutacao = acao === "recusar" ? recusar : atender;

  function abrir(nova: "atender" | "recusar") {
    atender.reset();
    recusar.reset();
    setAcao(nova);
  }

  function confirmar({ plano: escolhido, texto }: { plano?: "ASSINANTE" | "PACIENTE"; texto: string }) {
    if (acao === "atender") {
      atender.mutate(
        { id: s.id, plano: escolhido ?? s.planoDesejado, observacao: texto || undefined },
        { onSuccess: () => onFeito(desistencia ? "Plano cancelado." : "Plano liberado.") },
      );
    } else {
      recusar.mutate({ id: s.id, motivo: texto }, { onSuccess: () => onFeito("Solicitação recusada.") });
    }
  }

  return (
    <Painel titulo="Solicitação" onFechar={onFechar} className="cheio">
      <p className="meta">
        <Link to={`/admin/usuarios/${item.usuario.id}`} className="link">
          {item.usuario.nome}
        </Link>
        {item.usuario.email}
      </p>
      <dl className="dados">
        <div>
          <dt>Pedido</dt>
          <dd>{ROTULO_TIPO[s.tipo]}</dd>
        </div>
        <div>
          <dt>Plano</dt>
          <dd>{nomePlano(s.planoDesejado)}</dd>
        </div>
        <div>
          <dt>Enviado em</dt>
          <dd>{formatarDataHora(s.criadaEm)}</dd>
        </div>
        <div>
          <dt>Situação</dt>
          <dd>
            {ROTULO_STATUS[s.status]}
            {s.atendidaEm && ` em ${formatarDataHora(s.atendidaEm)}`}
            {item.atendidaPorNome && ` por ${item.atendidaPorNome}`}
          </dd>
        </div>
        {s.motivoRecusa && (
          <div>
            <dt>Motivo da recusa</dt>
            <dd>{s.motivoRecusa}</dd>
          </div>
        )}
      </dl>
      {s.mensagem && <p className="texto-longo">“{s.mensagem}”</p>}

      {s.status === "PENDENTE" && (
        <div className="acoes separadas">
          <button
            type="button"
            className={`btn ${desistencia ? "perigo" : "primario"}`}
            onClick={() => abrir("atender")}
            disabled={usuario.isPending}
          >
            {rotuloAtender}
          </button>
          <button type="button" className="btn perigo" onClick={() => abrir("recusar")}>
            Recusar
          </button>
        </div>
      )}

      {acao && (
        <Confirmacao
          titulo={
            acao === "recusar"
              ? `Recusar: ${item.usuario.nome}`
              : desistencia
                ? `Desistência: ${item.usuario.nome}`
                : `${rotuloAtender}: ${item.usuario.nome}`
          }
          descricao={
            acao === "recusar"
              ? "A solicitação é encerrada e o usuário verá o motivo."
              : desistencia
                ? "Devolva o valor pago pelo mesmo PIX e confirme: o plano é cancelado agora e a conta volta ao Gratuito."
                : "Confirme que o PIX caiu (ou que a consulta foi feita). O plano é ativado por 30 dias, ou somado ao vencimento atual."
          }
          rotuloConfirmar={acao === "recusar" ? "Recusar" : desistencia ? "Cancelar plano" : rotuloAtender}
          perigo={acao === "recusar" || desistencia}
          pedirPlano={acao === "atender" && !desistencia}
          planoInicial={s.planoDesejado}
          texto={
            acao === "atender"
              ? { rotulo: "Observação (opcional)", obrigatorio: false }
              : { rotulo: "Motivo", obrigatorio: true }
          }
          carregando={mutacao.isPending}
          erro={mutacao.isError ? getErrorMessage(mutacao.error) : null}
          onConfirmar={confirmar}
          onCancelar={() => setAcao(null)}
        />
      )}
    </Painel>
  );
}
