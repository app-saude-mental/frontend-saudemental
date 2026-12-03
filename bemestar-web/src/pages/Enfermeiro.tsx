import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import AnexosLista from "../components/AnexosLista";
import BloqueioPremium, { AtualizarStatus } from "../components/BloqueioPremium";
import DuvidaForm from "../components/DuvidaForm";
import MedicamentoForm from "../components/MedicamentoForm";
import Paginacao from "../components/Paginacao";
import { useAuth } from "../contexts/useAuth";
import { useDicas } from "../hooks/useDicas";
import { useDuvidas, useExcluirDuvida } from "../hooks/useDuvidas";
import { useExcluirMedicamento, useMedicamentos } from "../hooks/useMedicamentos";
import { usePaginaLocal } from "../hooks/usePaginaLocal";
import { useRolarParaSecao } from "../hooks/useRolarParaSecao";
import { getErrorMessage } from "../services/apiError";
import type { Duvida } from "../types/duvida";
import type { Medicamento } from "../types/medicamento";
import type { Recurso } from "../types/auth";
import Confirmacao from "../ui/Confirmacao";
import Estado, { EstadoVazio } from "../ui/Estado";
import LinhaLista from "../ui/LinhaLista";
import Painel from "../ui/Painel";
import Secao from "../ui/Secao";
import Selo from "../ui/Selo";
import TituloPagina from "../ui/TituloPagina";
import { formatarDataHora } from "../utils/data";

// Tudo o que liga a pessoa ao enfermeiro: orientações, dúvidas e medicamentos.
export default function EnfermeiroPage() {
  const { pode } = useAuth();
  useRolarParaSecao();

  const secoes: { recurso: Recurso; id: string; titulo: string; Conteudo: () => ReactNode }[] = [
    { recurso: "ORIENTACOES", id: "orientacoes", titulo: "Orientações", Conteudo: Orientacoes },
    { recurso: "DUVIDAS", id: "duvidas", titulo: "Dúvidas", Conteudo: Duvidas },
    { recurso: "MEDICAMENTOS", id: "medicamentos", titulo: "Medicamentos", Conteudo: Medicamentos },
  ];
  // o que o plano inclui vem primeiro
  const ordenadas = [...secoes].sort((a, b) => Number(pode(b.recurso)) - Number(pode(a.recurso)));
  const temBloqueio = secoes.some((s) => !pode(s.recurso));

  return (
    <div className="tela">
      <TituloPagina titulo="Enfermeiro" sub="Orientações, dúvidas e seus remédios." />
      {ordenadas.map(({ recurso, id, titulo, Conteudo }) =>
        pode(recurso) ? (
          <Conteudo key={id} />
        ) : (
          <Secao key={id} id={id} titulo={titulo}>
            <BloqueioPremium recurso={recurso} />
          </Secao>
        ),
      )}
      {temBloqueio && <AtualizarStatus />}
    </div>
  );
}

// ---------- Orientações (somente leitura; a mais recente aberta) ----------
function Orientacoes() {
  const { data, isPending, error, refetch } = useDicas(true);
  const paginas = usePaginaLocal(data, 4);
  return (
    <Secao id="orientacoes" titulo="Orientações">
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando suas orientações..." />
      {data && data.length === 0 && <EstadoVazio titulo="Seu enfermeiro ainda não enviou orientações." />}
      {data && data.length > 0 && (
        <ul className="dicas">
          {paginas.itens.map((dica, i) => (
            <li key={dica.id}>
              <details open={paginas.pagina === 0 && i === 0}>
                <summary>{dica.titulo}</summary>
                <p>{dica.texto}</p>
              </details>
            </li>
          ))}
        </ul>
      )}
      <Paginacao
        pagina={paginas.pagina}
        totalPaginas={paginas.totalPaginas}
        onMudar={paginas.setPagina}
        rotulo="Páginas de orientações"
        totalItens={paginas.total}
        nomeItem={["orientação", "orientações"]}
      />
    </Secao>
  );
}

// ---------- Dúvidas ----------
type PainelDuvida = { modo: "nova" } | { modo: "ver" | "editar"; id: number; copia: Duvida };

function Duvidas() {
  const [pagina, setPagina] = useState(0);
  const [painel, setPainel] = useState<PainelDuvida | null>(null);
  const [excluindo, setExcluindo] = useState<Duvida | null>(null);
  const [enviada, setEnviada] = useState(false);
  const { data, isPending, error, refetch, isFetching } = useDuvidas(pagina);
  const excluir = useExcluirDuvida();

  // a versão mais nova da lista (ex.: depois de remover um anexo); senão, a copiada ao abrir
  const atual = painel && painel.modo !== "nova" ? (data?.conteudo.find((d) => d.id === painel.id) ?? painel.copia) : null;

  function confirmarExclusao() {
    if (!excluindo) return;
    excluir.mutate(excluindo.id, {
      onSuccess: () => {
        if (data?.conteudo.length === 1 && pagina > 0) setPagina(pagina - 1);
        setExcluindo(null);
        setPainel(null);
      },
    });
  }

  return (
    <Secao
      id="duvidas"
      titulo="Dúvidas"
      acao={
        <button
          type="button"
          className="btn primario"
          onClick={() => {
            setEnviada(false);
            setPainel({ modo: "nova" });
          }}
        >
          <Plus size={17} aria-hidden="true" /> Nova dúvida
        </button>
      }
    >
      {enviada && (
        <p className="ok" role="status">
          Dúvida enviada ao enfermeiro.
        </p>
      )}
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando suas dúvidas..." />
      {data && data.conteudo.length === 0 && (
        <EstadoVazio titulo="Nenhuma dúvida ainda" texto="Pergunte o que quiser sobre seu cuidado. Pode anexar foto ou documento." />
      )}
      {data && data.conteudo.length > 0 && (
        <ul className="lista" aria-busy={isFetching}>
          {data.conteudo.map((d) => (
            <LinhaLista
              key={d.id}
              onClick={() => setPainel({ modo: "ver", id: d.id, copia: d })}
              titulo={<span className="recorte">{d.mensagem}</span>}
              sub={formatarDataHora(d.criadoEm)}
              fim={<Selo tom={d.resposta ? "primario" : "atencao"}>{d.resposta ? "Respondida" : "Aguardando"}</Selo>}
            />
          ))}
        </ul>
      )}
      {data && (
        <Paginacao
          pagina={data.pagina}
          totalPaginas={data.totalPaginas}
          onMudar={setPagina}
          rotulo="Páginas de dúvidas"
          totalItens={data.totalElementos}
          nomeItem={["dúvida", "dúvidas"]}
        />
      )}

      {painel?.modo === "nova" && (
        <Painel titulo="Nova dúvida" onFechar={() => setPainel(null)}>
          <DuvidaForm
            editando={null}
            onConcluir={() => setPainel(null)}
            onEnviada={() => {
              setPagina(0);
              setEnviada(true);
              setPainel(null);
            }}
          />
        </Painel>
      )}

      {painel && painel.modo !== "nova" && atual && (
        <Painel titulo={painel.modo === "editar" ? "Editar dúvida" : "Dúvida"} onFechar={() => setPainel(null)}>
          {painel.modo === "editar" ? (
            <DuvidaForm key={atual.id} editando={atual} onConcluir={() => setPainel(null)} />
          ) : (
            <>
              <p className="meta">
                <Selo tom={atual.resposta ? "primario" : "atencao"}>
                  {atual.resposta ? "Respondida" : "Aguardando resposta"}
                </Selo>
                {formatarDataHora(atual.criadoEm)}
                {atual.atualizadoEm !== atual.criadoEm && " · editada"}
              </p>
              <p className="texto-longo">{atual.mensagem}</p>
              <AnexosLista anexos={atual.anexos ?? []} />
              <div className="resposta">
                <h3>Resposta do enfermeiro</h3>
                {atual.resposta ? (
                  <>
                    <p className="texto-longo">{atual.resposta}</p>
                    {atual.respondidaEm && <p className="nota">Respondida em {formatarDataHora(atual.respondidaEm)}</p>}
                  </>
                ) : (
                  <p className="nota">O enfermeiro ainda não respondeu.</p>
                )}
              </div>
              <div className="acoes separadas">
                {/* depois de respondida, a pergunta não muda (o back também recusa com 409) */}
                {!atual.resposta && (
                  <button type="button" className="btn primario" onClick={() => setPainel({ ...painel, modo: "editar" })}>
                    <Pencil size={16} aria-hidden="true" /> Editar
                  </button>
                )}
                <button
                  type="button"
                  className="btn perigo"
                  onClick={() => {
                    excluir.reset();
                    setExcluindo(atual);
                  }}
                >
                  <Trash2 size={16} aria-hidden="true" /> Excluir
                </button>
              </div>
            </>
          )}
        </Painel>
      )}

      {excluindo && (
        <Confirmacao
          titulo="Excluir esta dúvida?"
          descricao="A pergunta, os anexos e a resposta são apagados. Não pode ser desfeito."
          rotuloConfirmar="Excluir"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={excluir.isError ? getErrorMessage(excluir.error) : null}
          onConfirmar={confirmarExclusao}
          onCancelar={() => setExcluindo(null)}
        />
      )}
    </Secao>
  );
}

// ---------- Medicamentos ----------
type PainelMed = { modo: "novo" } | { modo: "ver" | "editar"; medicamento: Medicamento };

function horaAgora() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function Medicamentos() {
  const [pagina, setPagina] = useState(0);
  const [painel, setPainel] = useState<PainelMed | null>(null);
  const [excluindo, setExcluindo] = useState<Medicamento | null>(null);
  const { data, isPending, error, refetch, isFetching } = useMedicamentos(pagina);
  const excluir = useExcluirMedicamento();

  // próximo horário de hoje (a lista vem em ordem de horário); se já passou de todos, o primeiro
  const lista = data?.conteudo ?? [];
  const agora = horaAgora();
  const proximoId = (lista.find((m) => m.horas >= agora) ?? lista[0])?.id;

  function confirmarExclusao() {
    if (!excluindo) return;
    excluir.mutate(excluindo.id, {
      onSuccess: () => {
        if (data?.conteudo.length === 1 && pagina > 0) setPagina(pagina - 1);
        setExcluindo(null);
        setPainel(null);
      },
    });
  }

  return (
    <Secao
      id="medicamentos"
      titulo="Medicamentos"
      acao={
        <button type="button" className="btn" onClick={() => setPainel({ modo: "novo" })}>
          <Plus size={17} aria-hidden="true" /> Adicionar
        </button>
      }
    >
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando suas medicações..." />
      {data && data.conteudo.length === 0 && (
        <EstadoVazio titulo="Nenhum remédio por aqui" texto="Cadastre o que você toma e os horários." />
      )}
      {lista.length > 0 && (
        <ul className="lista" aria-busy={isFetching}>
          {lista.map((m) => (
            <LinhaLista
              key={m.id}
              className={m.id === proximoId ? "destaque" : ""}
              onClick={() => setPainel({ modo: "ver", medicamento: m })}
              inicio={<time className="hora">{m.horas}</time>}
              titulo={m.nome}
              sub={m.dosagem}
              fim={m.id === proximoId ? <Selo tom="primario">Próximo</Selo> : undefined}
            />
          ))}
        </ul>
      )}
      {data && (
        <Paginacao
          pagina={data.pagina}
          totalPaginas={data.totalPaginas}
          onMudar={setPagina}
          rotulo="Páginas de medicações"
          totalItens={data.totalElementos}
          nomeItem={["medicação", "medicações"]}
        />
      )}

      {painel && (
        <Painel
          titulo={painel.modo === "novo" ? "Nova medicação" : painel.modo === "editar" ? "Editar medicação" : "Medicação"}
          onFechar={() => setPainel(null)}
        >
          {painel.modo === "ver" ? (
            <>
              <p className="hora grande">{painel.medicamento.horas}</p>
              <p className="texto-longo">
                <strong>{painel.medicamento.nome}</strong>
                <br />
                {painel.medicamento.dosagem}
              </p>
              <div className="acoes separadas">
                <button type="button" className="btn primario" onClick={() => setPainel({ ...painel, modo: "editar" })}>
                  <Pencil size={16} aria-hidden="true" /> Editar
                </button>
                <button
                  type="button"
                  className="btn perigo"
                  onClick={() => {
                    excluir.reset();
                    setExcluindo(painel.medicamento);
                  }}
                >
                  <Trash2 size={16} aria-hidden="true" /> Excluir
                </button>
              </div>
            </>
          ) : (
            <MedicamentoForm
              medicamento={painel.modo === "editar" ? painel.medicamento : null}
              onFechar={() => setPainel(null)}
            />
          )}
        </Painel>
      )}

      {excluindo && (
        <Confirmacao
          titulo="Excluir medicação?"
          descricao={`Você vai excluir ${excluindo.nome} (${excluindo.dosagem}) das ${excluindo.horas}. Essa ação não pode ser desfeita.`}
          rotuloConfirmar="Excluir"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={excluir.isError ? getErrorMessage(excluir.error) : null}
          onConfirmar={confirmarExclusao}
          onCancelar={() => setExcluindo(null)}
        />
      )}
    </Secao>
  );
}
