import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Trash2 } from "lucide-react";
import AnexosLista from "../../components/AnexosLista";
import Paginacao from "../../components/Paginacao";
import AcoesPlano from "../../components/admin/AcoesPlano";
import OrientacaoForm from "../../components/admin/OrientacaoForm";
import RespostaDuvidaForm from "../../components/admin/RespostaDuvidaForm";
import {
  useAdminUsuario,
  useDuvidasDoUsuario,
  useExcluirOrientacao,
  useExcluirUsuario,
  useHabitosSemana,
  useHistoricoPlano,
  useMedicamentosDoUsuario,
  useOrientacoes,
} from "../../hooks/useAdmin";
import { usePaginaLocal } from "../../hooks/usePaginaLocal";
import { getErrorMessage } from "../../services/apiError";
import type { AdminUsuarioDetalhe, TipoEventoPlano } from "../../types/admin";
import type { Perfil } from "../../types/auth";
import type { Dica } from "../../types/dica";
import Confirmacao from "../../ui/Confirmacao";
import Estado from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import Painel from "../../ui/Painel";
import Secao from "../../ui/Secao";
import Selo from "../../ui/Selo";
import TituloPagina from "../../ui/TituloPagina";
import { formatarData, formatarDataHora, hojeISO } from "../../utils/data";
import { ROTULO_STATUS, nomeDoPlano, textoVigencia } from "../../utils/plano";

const ROTULO_EVENTO: Record<TipoEventoPlano, string> = {
  ATIVACAO: "Ativação",
  RENOVACAO: "Renovação",
  SUSPENSAO: "Suspensão",
  REATIVACAO: "Reativação",
  CANCELAMENTO: "Cancelamento",
  EXPIRACAO: "Expiração",
};

// o histórico guarda o perfil: mostra com o mesmo nome de plano do resto do app
const NOME_PERFIL: Record<Perfil, string> = {
  COMUM: "Gratuito",
  ASSINANTE: "Premium Assinante",
  PACIENTE: "Premium Paciente",
  ADMIN: "Enfermeiro",
};
const nomePerfil = (p: Perfil | null) => (p ? NOME_PERFIL[p] : "—");

// ---------- Histórico do plano ----------
function Historico({ usuarioId }: { usuarioId: number }) {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useHistoricoPlano(usuarioId, pagina);
  return (
    <details className="mais">
      <summary>Histórico do plano</summary>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.conteudo.length === 0 && <p className="nota">Nenhuma mudança de plano registrada.</p>}
      {data && data.conteudo.length > 0 && (
        <ul className="blocos">
          {data.conteudo.map((e) => (
            <li key={e.id}>
              <strong>{ROTULO_EVENTO[e.tipo]}</strong> · {formatarDataHora(e.criadoEm)}
              <span className="nota">
                {nomePerfil(e.perfilAnterior)} → {nomePerfil(e.perfilNovo)}
                {e.venceEmNovo && ` · vence em ${formatarData(e.venceEmNovo)}`}
                {` · ${e.adminNome ?? "automático"}`}
              </span>
              {e.observacao && <span className="nota">“{e.observacao}”</span>}
            </li>
          ))}
        </ul>
      )}
      {data && (
        <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} rotulo="Histórico" rolar={false} />
      )}
    </details>
  );
}

// "2026-11-26" + n dias, sem passar por fuso (data local)
function somarDias(iso: string, dias: number) {
  const [a, m, d] = iso.split("-").map(Number);
  const data = new Date(a, m - 1, d + dias);
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`;
}

// ---------- Hábitos: 7 dias até a data escolhida ----------
function Habitos({ usuarioId }: { usuarioId: number }) {
  const [ate, setAte] = useState(hojeISO());
  const { data, isPending, error, refetch } = useHabitosSemana(usuarioId, ate);
  return (
    <div className="bloco">
      <h3>Hábitos</h3>
      {/* navegação por semana (7 dias até a data escolhida) */}
      <div className="semana">
        <button
          type="button"
          className="btn"
          onClick={() => setAte(somarDias(ate, -7))}
          aria-label="Semana anterior"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <label className="campo">
          <span>7 dias até</span>
          <input type="date" value={ate} max={hojeISO()} onChange={(e) => e.target.value && setAte(e.target.value)} />
        </label>
        <button
          type="button"
          className="btn"
          onClick={() => setAte(somarDias(ate, 7) > hojeISO() ? hojeISO() : somarDias(ate, 7))}
          disabled={ate >= hojeISO()}
          aria-label="Próxima semana"
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.length > 0 && (
        <div className="rolagem">
          <table className="tabela-habitos">
            <caption className="sr-only">Hábitos marcados por dia</caption>
            <thead>
              <tr>
                <th scope="col">Hábito</th>
                {data.map((dia) => (
                  <th key={dia.data} scope="col">
                    {formatarData(dia.data).slice(0, 5)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data[0].habitos.map((h, i) => (
                <tr key={h.habito}>
                  <th scope="row">{h.texto}</th>
                  {data.map((dia) => (
                    <td key={dia.data}>
                      {dia.habitos[i]?.concluido ? (
                        <Check size={16} className="feito" aria-label="feito" />
                      ) : (
                        <Minus size={16} className="nao-feito" aria-label="não feito" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="total">
                <th scope="row">Total</th>
                {data.map((dia) => (
                  <td key={dia.data}>
                    {dia.concluidos}/{dia.total}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------- Medicamentos (somente leitura) ----------
function Medicamentos({ usuarioId }: { usuarioId: number }) {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useMedicamentosDoUsuario(usuarioId, pagina);
  return (
    <div className="bloco">
      <h3>Medicamentos</h3>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.conteudo.length === 0 && <p className="nota">Nenhum medicamento cadastrado.</p>}
      {data && data.conteudo.length > 0 && (
        <ul className="blocos">
          {data.conteudo.map((m) => (
            <li key={m.id}>
              <span>
                <strong>{m.horas}</strong> · {m.nome}
              </span>
              <span className="nota">{m.dosagem}</span>
            </li>
          ))}
        </ul>
      )}
      {data && <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} rotulo="Medicamentos" />}
    </div>
  );
}

// ---------- Dúvidas do usuário, com resposta ----------
function Duvidas({ usuarioId }: { usuarioId: number }) {
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useDuvidasDoUsuario(usuarioId, pagina);
  return (
    <Secao titulo="Dúvidas">
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.conteudo.length === 0 && <p className="nota">Nenhuma dúvida enviada.</p>}
      {data && data.conteudo.length > 0 && (
        <ul className="blocos">
          {data.conteudo.map((d) => (
            <li key={d.id}>
              <span className="nota">{formatarDataHora(d.criadoEm)}</span>
              <p className="texto-longo">{d.mensagem}</p>
              <AnexosLista anexos={d.anexos ?? []} comoAdmin />
              <RespostaDuvidaForm key={`${d.id}-${d.resposta ?? ""}`} duvidaId={d.id} respostaAtual={d.resposta} />
            </li>
          ))}
        </ul>
      )}
      {data && <Paginacao pagina={data.pagina} totalPaginas={data.totalPaginas} onMudar={setPagina} rotulo="Dúvidas" />}
    </Secao>
  );
}

// ---------- Orientações do enfermeiro ----------
function Orientacoes({ usuario }: { usuario: AdminUsuarioDetalhe }) {
  const { data, isPending, error, refetch } = useOrientacoes(usuario.id);
  const excluir = useExcluirOrientacao(usuario.id);
  // null = fechado; "nova" ou a orientação em edição
  const [aberta, setAberta] = useState<Dica | "nova" | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const ehPaciente = usuario.planoEfetivo.tipo === "PACIENTE";
  const paginas = usePaginaLocal(data, 5);
  const editando = aberta === "nova" ? null : aberta;

  return (
    <Secao
      titulo="Orientações"
      acao={
        <button type="button" className="btn" onClick={() => setAberta("nova")}>
          <Plus size={17} aria-hidden="true" /> Nova orientação
        </button>
      }
    >
      {!ehPaciente && (
        <p className="aviso atencao">
          Fora do Premium Paciente, as orientações ficam guardadas e só aparecem quando a pessoa tiver o plano.
        </p>
      )}
      <Estado carregando={isPending} erro={error} aoTentar={refetch} />
      {data && data.length === 0 && <p className="nota">Nenhuma orientação enviada.</p>}
      {data && data.length > 0 && (
        <ul className="lista">
          {paginas.itens.map((d) => (
            <LinhaLista key={d.id} onClick={() => setAberta(d)} titulo={d.titulo} sub={<span className="recorte uma">{d.texto}</span>} />
          ))}
        </ul>
      )}
      <Paginacao
        pagina={paginas.pagina}
        totalPaginas={paginas.totalPaginas}
        onMudar={paginas.setPagina}
        rotulo="Orientações"
        totalItens={paginas.total}
        nomeItem={["orientação", "orientações"]}
      />

      {aberta && (
        <Painel titulo={editando ? "Editar orientação" : "Nova orientação"} onFechar={() => setAberta(null)}>
          <OrientacaoForm key={editando?.id ?? "nova"} usuarioId={usuario.id} editando={editando} onConcluir={() => setAberta(null)} />
          {editando && (
            <div className="acoes separadas">
              <button
                type="button"
                className="btn perigo"
                onClick={() => {
                  excluir.reset();
                  setExcluindo(true);
                }}
              >
                <Trash2 size={16} aria-hidden="true" /> Excluir orientação
              </button>
            </div>
          )}
        </Painel>
      )}

      {excluindo && editando && (
        <Confirmacao
          titulo="Excluir esta orientação?"
          descricao={`"${editando.titulo}" deixa de aparecer para a pessoa. Não pode ser desfeito.`}
          rotuloConfirmar="Excluir"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={excluir.isError ? getErrorMessage(excluir.error) : null}
          onConfirmar={() =>
            excluir.mutate(editando.id, {
              onSuccess: () => {
                setExcluindo(false);
                setAberta(null);
              },
            })
          }
          onCancelar={() => setExcluindo(false)}
        />
      )}
    </Secao>
  );
}

// ---------- Excluir a conta do usuário ----------
function ExcluirConta({ usuario }: { usuario: AdminUsuarioDetalhe }) {
  const navigate = useNavigate();
  const excluir = useExcluirUsuario();
  const [aberto, setAberto] = useState(false);
  const [ciente, setCiente] = useState(false);

  if (usuario.perfil === "ADMIN") return null; // administradores não são excluídos pelo painel

  return (
    <Secao titulo="Excluir conta">
      <p className="nota">
        Apaga a conta de {usuario.nome} e todos os dados dela: diário, hábitos, medicamentos, dúvidas, orientações,
        histórico de plano e solicitações. Não pode ser desfeito.
      </p>
      <button
        type="button"
        className="btn perigo"
        onClick={() => {
          excluir.reset();
          setCiente(false);
          setAberto(true);
        }}
      >
        Excluir conta
      </button>

      {aberto && (
        <Confirmacao
          titulo={`Excluir a conta de ${usuario.nome}?`}
          descricao="Todos os dados desta pessoa serão apagados definitivamente."
          rotuloConfirmar="Excluir conta"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={excluir.isError ? getErrorMessage(excluir.error) : null}
          confirmarDesabilitado={!ciente}
          onConfirmar={() => excluir.mutate(usuario.id, { onSuccess: () => navigate("/admin/usuarios", { replace: true }) })}
          onCancelar={() => setAberto(false)}
        >
          <label className="marcar">
            <input type="checkbox" checked={ciente} onChange={(e) => setCiente(e.target.checked)} />
            Entendo que esta ação não pode ser desfeita.
          </label>
        </Confirmacao>
      )}
    </Secao>
  );
}

export default function UsuarioDetalhe() {
  const { id } = useParams();
  const usuarioId = Number(id);
  const { data, isPending, error, refetch } = useAdminUsuario(usuarioId);

  return (
    <div className="tela">
      <Link to="/admin/usuarios" className="link voltar">
        <ArrowLeft size={16} aria-hidden="true" /> Usuários
      </Link>

      <Estado carregando={isPending} erro={error} aoTentar={refetch} />

      {data && (
        <>
          <TituloPagina titulo={data.nome} sub={`${data.email} · cadastro em ${formatarData(data.criadoEm)}`} />

          <Secao titulo="Plano">
            <div className="cartao">
              <p className="plano-atual">
                <strong>{nomeDoPlano(data.planoEfetivo)}</strong>
                {data.planoEfetivo.status && (
                  <Selo tom={data.planoEfetivo.status === "ATIVO" ? "primario" : "atencao"}>
                    {ROTULO_STATUS[data.planoEfetivo.status]}
                  </Selo>
                )}
              </p>
              <p className="nota">{textoVigencia(data.planoEfetivo) ?? "Sem vigência"}</p>
              {data.solicitacaoPendente && (
                <Link to="/admin/pendencias?tipo=solicitacoes" className="aviso atencao">
                  <span>
                    Pediu {nomePerfil(data.solicitacaoPendente.planoDesejado)} em{" "}
                    {formatarDataHora(data.solicitacaoPendente.criadaEm)}. Ver em Pendências
                  </span>
                </Link>
              )}
              <AcoesPlano usuario={data} />
              <Historico usuarioId={usuarioId} />
            </div>
          </Secao>

          <Secao titulo="Acompanhamento">
            <Habitos usuarioId={usuarioId} />
            <Medicamentos usuarioId={usuarioId} />
          </Secao>
          <Duvidas usuarioId={usuarioId} />
          <Orientacoes usuario={data} />
          <ExcluirConta usuario={data} />
        </>
      )}
    </div>
  );
}
