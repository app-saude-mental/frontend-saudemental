import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Paginacao from "../../components/Paginacao";
import { buscarAuditoriaDe } from "../../services/auditoriaService";
import Estado, { EstadoVazio } from "../../ui/Estado";
import Secao from "../../ui/Secao";
import TituloPagina from "../../ui/TituloPagina";
import { dataHora, descrever, haQuanto, nomeDoSom, nomeDoTipoDePlano } from "../../utils/auditoria";

export default function AuditoriaDetalhe() {
  const id = Number(useParams().id);
  const [pagina, setPagina] = useState(0);
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["admin", "auditoria", "pessoa", id, pagina],
    queryFn: () => buscarAuditoriaDe(id, pagina),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="tela larga">
      <Link to="/admin/auditoria" className="link">
        <ArrowLeft size={16} aria-hidden="true" /> Auditoria
      </Link>
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando atividade..." />
      {data && (
        <>
          <TituloPagina
            titulo={data.pessoa.nome}
            sub={`${data.pessoa.online ? "Online agora" : `Último acesso ${haQuanto(data.pessoa.ultimoAcessoEm)}`} · ${nomeDoTipoDePlano(data.pessoa.plano)}`}
            acao={
              <Link to={`/admin/usuarios/${data.pessoa.id}`} className="btn">
                Ver ficha
              </Link>
            }
          />
          {data.pessoa.alerta && <p className="aviso atencao">{data.pessoa.alerta}</p>}

          {!data.completo ? (
            <EstadoVazio
              titulo="Linha do tempo disponível só para Premium Paciente."
              texto="Para os demais planos o app registra apenas o último acesso."
            />
          ) : (
            <>
              <Secao titulo="Últimos 7 dias">
                <ul className="resumo-semana">
                  <li>
                    <strong>{data.diasAtivos}</strong>
                    <span>{data.diasAtivos === 1 ? "dia com uso" : "dias com uso"}</span>
                  </li>
                  <li>
                    <strong>{data.minutosSom}</strong>
                    <span>minutos de som</span>
                  </li>
                </ul>
                {data.sons.length > 0 && (
                  <p className="nota">
                    Mais ouvidos: {data.sons.map((s) => `${nomeDoSom(s.som)} (${s.minutos || "menos de 1"} min)`).join(", ")}
                  </p>
                )}
              </Secao>

              <Secao titulo="Linha do tempo">
                {data.eventos.conteudo.length === 0 ? (
                  <EstadoVazio titulo="Nada registrado ainda." />
                ) : (
                  <>
                    <ul className="eventos">
                      {data.eventos.conteudo.map((e) => (
                        <li key={e.id}>
                          <time dateTime={e.criadoEm}>{dataHora(e.criadoEm)}</time>
                          <span>{descrever(e)}</span>
                        </li>
                      ))}
                    </ul>
                    <Paginacao
                      pagina={data.eventos.pagina}
                      totalPaginas={data.eventos.totalPaginas}
                      onMudar={setPagina}
                    />
                  </>
                )}
              </Secao>
            </>
          )}
        </>
      )}
    </div>
  );
}
