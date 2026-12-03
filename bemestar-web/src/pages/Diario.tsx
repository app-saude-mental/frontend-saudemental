import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Lock, Pencil, Trash2 } from "lucide-react";
import DiarioForm from "../components/DiarioForm";
import Paginacao from "../components/Paginacao";
import { buscarHumor } from "../data/humores";
import { useDiarios, useExcluirDiario } from "../hooks/useDiarios";
import { getErrorMessage } from "../services/apiError";
import { HUMORES_VALORES, type Diario, type Humor } from "../types/diario";
import Confirmacao from "../ui/Confirmacao";
import Estado, { EstadoVazio } from "../ui/Estado";
import LinhaLista from "../ui/LinhaLista";
import Painel from "../ui/Painel";
import Secao from "../ui/Secao";
import TituloPagina from "../ui/TituloPagina";

function formatarData(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "long", timeStyle: "short" });
}

export default function DiarioPage() {
  const [pagina, setPagina] = useState(0);
  const [aberta, setAberta] = useState<Diario | null>(null);
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const { data, isPending, error, isPlaceholderData, refetch } = useDiarios(pagina);
  const excluir = useExcluirDiario();

  // /diario?humor=TRISTE (check-in do Início) já abre com o humor marcado
  const [params, setParams] = useSearchParams();
  const humorUrl = params.get("humor");
  const humorInicial = HUMORES_VALORES.includes(humorUrl as Humor) ? (humorUrl as Humor) : null;

  function abrir(diario: Diario) {
    excluir.reset();
    setEditando(false);
    setAberta(diario);
  }

  function confirmarExclusao() {
    if (!aberta) return;
    excluir.mutate(aberta.id, {
      onSuccess: () => {
        // apagou o último item de uma página que não é a primeira: volta uma página
        if (data?.conteudo.length === 1 && pagina > 0) setPagina(pagina - 1);
        setExcluindo(false);
        setAberta(null);
      },
    });
  }

  const humorAberta = buscarHumor(aberta?.humor ?? null);

  return (
    <div className="tela larga">
      <TituloPagina
        titulo="Diário"
        sub={
          <span className="privado">
            <Lock size={15} aria-hidden="true" /> Só você pode ler o que escreve aqui. Nem o enfermeiro tem acesso.
          </span>
        }
      />

      <div className="colunas">
        {/* a key recria o formulário quando o humor chega pela URL */}
        <section className="cartao" aria-label="Nova entrada">
          <DiarioForm
            key={humorInicial ?? "novo"}
            editando={null}
            humorInicial={humorInicial}
            onFinalizar={() => {
              if (humorInicial) setParams({}, { replace: true });
              setPagina(0);
            }}
          />
        </section>

        <Secao
          titulo="Suas entradas"
          acao={data && data.totalElementos > 0 ? <span className="secao-contagem">{data.totalElementos}</span> : undefined}
        >
          <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando suas entradas..." />

          {data && data.conteudo.length === 0 && (
            <EstadoVazio titulo="Seu diário está esperando" texto="Escreva sem pressa e sem julgamento." />
          )}

          {data && data.conteudo.length > 0 && (
            <>
              <ul className={`lista ${isPlaceholderData ? "carregando" : ""}`}>
                {data.conteudo.map((d) => {
                  const humor = buscarHumor(d.humor);
                  return (
                    <LinhaLista
                      key={d.id}
                      onClick={() => abrir(d)}
                      inicio={<span className="humor-ponto grande" style={{ backgroundColor: humor?.cor }} aria-hidden="true" />}
                      titulo={<span className="recorte">{d.texto}</span>}
                      sub={`${humor?.rotulo ?? ""} · ${formatarData(d.criadoEm)}`}
                    />
                  );
                })}
              </ul>
              <Paginacao
                pagina={pagina}
                totalPaginas={data.totalPaginas}
                onMudar={setPagina}
                rotulo="Páginas do diário"
                totalItens={data.totalElementos}
                nomeItem={["entrada", "entradas"]}
              />
            </>
          )}
        </Secao>
      </div>

      {aberta && (
        <Painel titulo={editando ? "Editar entrada" : "Entrada do diário"} onFechar={() => setAberta(null)}>
          {editando ? (
            <DiarioForm editando={aberta} onFinalizar={() => setAberta(null)} />
          ) : (
            <>
              <p className="meta">
                {humorAberta && (
                  <span className="selo neutro">
                    <span className="humor-ponto" style={{ backgroundColor: humorAberta.cor }} aria-hidden="true" />
                    {humorAberta.rotulo}
                  </span>
                )}
                {formatarData(aberta.criadoEm)}
                {aberta.atualizadoEm !== aberta.criadoEm && " · editada"}
              </p>
              <p className="texto-longo">{aberta.texto}</p>
              <div className="acoes separadas">
                <button type="button" className="btn primario" onClick={() => setEditando(true)}>
                  <Pencil size={16} aria-hidden="true" /> Editar
                </button>
                <button type="button" className="btn perigo" onClick={() => setExcluindo(true)}>
                  <Trash2 size={16} aria-hidden="true" /> Excluir
                </button>
              </div>
            </>
          )}
        </Painel>
      )}

      {excluindo && (
        <Confirmacao
          titulo="Excluir esta entrada?"
          descricao="Essa ação não pode ser desfeita."
          rotuloConfirmar="Excluir"
          rotuloCarregando="Excluindo..."
          perigo
          carregando={excluir.isPending}
          erro={excluir.isError ? getErrorMessage(excluir.error) : null}
          onConfirmar={confirmarExclusao}
          onCancelar={() => setExcluindo(false)}
        />
      )}
    </div>
  );
}
