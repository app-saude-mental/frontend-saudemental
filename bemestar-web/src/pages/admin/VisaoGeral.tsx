import { Link } from "react-router-dom";
import { CalendarClock, CheckCircle2, CircleDollarSign, MessageCircleQuestion, TriangleAlert } from "lucide-react";
import { useAdminResumo } from "../../hooks/useAdmin";
import Estado from "../../ui/Estado";
import LinhaLista from "../../ui/LinhaLista";
import Secao from "../../ui/Secao";
import TituloPagina from "../../ui/TituloPagina";

// O que precisa do enfermeiro agora e quantas pessoas há em cada plano.
export default function VisaoGeral() {
  const { data, isPending, error, refetch } = useAdminResumo();

  const pendencias = data
    ? [
        {
          valor: data.solicitacoesPendentes,
          titulo: "Solicitações aguardando",
          to: "/admin/pendencias?tipo=solicitacoes",
          Icone: CircleDollarSign,
        },
        {
          valor: data.duvidasPendentes,
          titulo: "Dúvidas sem resposta",
          to: "/admin/pendencias?tipo=duvidas",
          Icone: MessageCircleQuestion,
        },
        {
          valor: data.vencendoEm7Dias,
          titulo: "Planos vencendo em 7 dias",
          to: "/admin/usuarios?vencendoEmDias=7&ordenar=venceEm",
          Icone: CalendarClock,
        },
        {
          valor: data.premiumSemVigencia,
          titulo: "Premium sem vigência registrada",
          sub: "Tratados como Gratuito até rodar o backfill de planos.",
          to: "/admin/usuarios",
          Icone: TriangleAlert,
        },
      ].filter((p) => p.valor > 0)
    : [];

  const planos = data
    ? [
        { rotulo: "Gratuito", valor: data.gratuitos, to: "/admin/usuarios?plano=GRATUITO" },
        { rotulo: "Assinante", valor: data.assinantes, to: "/admin/usuarios?plano=ASSINANTE" },
        { rotulo: "Paciente", valor: data.pacientes, to: "/admin/usuarios?plano=PACIENTE" },
        { rotulo: "Suspensos", valor: data.suspensos, to: "/admin/usuarios?status=SUSPENSO" },
        { rotulo: "Vencidos", valor: data.vencidos, to: "/admin/usuarios?status=VENCIDO" },
      ]
    : [];

  return (
    <div className="tela">
      <TituloPagina titulo="Visão geral" sub="O diário dos usuários não aparece no painel." />
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando o resumo..." />
      {data && (
        <>
          <Secao titulo="Precisa de você">
            {pendencias.length === 0 ? (
              <p className="tudo-em-dia">
                <CheckCircle2 size={20} aria-hidden="true" /> Tudo em dia.
              </p>
            ) : (
              <ul className="lista">
                {pendencias.map((p) => (
                  <LinhaLista
                    key={p.titulo}
                    to={p.to}
                    inicio={<p.Icone size={20} aria-hidden="true" />}
                    titulo={p.titulo}
                    sub={p.sub}
                    fim={<strong className="numero">{p.valor}</strong>}
                  />
                ))}
              </ul>
            )}
          </Secao>

          <Secao titulo="Planos">
            <ul className="resumo-planos">
              {planos.map((p) => (
                <li key={p.rotulo}>
                  <Link to={p.to}>
                    <strong>{p.valor}</strong>
                    <span>{p.rotulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Secao>
        </>
      )}
    </div>
  );
}
