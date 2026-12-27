import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { BookOpen, Headphones, House, Inbox, LayoutDashboard, ListChecks, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { useRegistroAtividade } from "../atividade/useRegistroAtividade";
import AvisoAtividade from "../components/AvisoAtividade";
import AjudaAgora from "../components/AjudaAgora";
import NovidadesV2 from "../components/NovidadesV2";
import CelebracaoPlano from "../components/CelebracaoPlano";
import Logo from "../components/Logo";
import MenuAvatarAdmin from "../components/MenuAvatarAdmin";
import MiniPlayer from "../components/MiniPlayer";
import { useAuth } from "../contexts/useAuth";
import { useNotificacoes } from "../hooks/useAdmin";
import { useUsuarioAtual } from "../hooks/usePerfil";
import { useSinalPendencias } from "../hooks/useSinalPendencias";
import { nomeDoPlano } from "../utils/plano";

const CHAVE_NOVIDADES = "respire-novidades-v2";

interface Destino {
  to: string;
  rotulo: string;
  Icone: LucideIcon;
  fim?: boolean;
  contador?: number;
}

const PACIENTE: Destino[] = [
  { to: "/inicio", rotulo: "Início", Icone: House },
  { to: "/diario", rotulo: "Diário", Icone: BookOpen },
  { to: "/habitos", rotulo: "Hábitos", Icone: ListChecks },
  { to: "/meditacao", rotulo: "Meditar", Icone: Headphones },
  { to: "/enfermeiro", rotulo: "Enfermeiro", Icone: MessageCircle },
];

function Navegacao({ destinos, className }: { destinos: Destino[]; className: string }) {
  return (
    <nav className={className} aria-label="Principal">
      {destinos.map(({ to, rotulo, Icone, fim, contador }) => (
        <NavLink key={to} to={to} end={fim} className={({ isActive }) => `nav-item ${isActive ? "ativo" : ""}`}>
          <span className="nav-icone">
            <Icone size={21} aria-hidden="true" />
            {!!contador && (
              <span className="contador-selo" aria-hidden="true">
                {contador > 99 ? "99+" : contador}
              </span>
            )}
          </span>
          <span>{rotulo}</span>
          {!!contador && <span className="sr-only">, {contador} abertas</span>}
        </NavLink>
      ))}
    </nav>
  );
}

// Casca do app. Celular e tablet: topo fino + barra inferior. Desktop (1024px+): barra lateral.
export default function AppLayout() {
  const { usuario, ehAdmin } = useAuth();
  const { pathname } = useLocation();
  // mantém plano e recursos atualizados (ao abrir, ao focar a janela e periodicamente)
  useUsuarioAtual();
  const notificacoes = useNotificacoes(ehAdmin);
  const abertas = ehAdmin ? (notificacoes.data?.total ?? 0) : 0;
  useSinalPendencias(abertas);

  // registro de acesso: só começa depois que a pessoa vê o aviso (uma vez por aparelho)
  const chaveAviso = `respire-aviso-acesso-${usuario?.id}`;
  const [avisoAceito, setAvisoAceito] = useState("");
  const aceitou = avisoAceito === chaveAviso || localStorage.getItem(chaveAviso) === "1";
  useRegistroAtividade(!ehAdmin && !!usuario && aceitou);

  // novidades da v2: uma vez por aparelho, depois do aviso de privacidade
  const [novidadesVistas, setNovidadesVistas] = useState(() => localStorage.getItem(CHAVE_NOVIDADES) === "1");
  const mostrarNovidades = !!usuario && (ehAdmin || aceitou) && !novidadesVistas;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const destinos: Destino[] = ehAdmin
    ? [
        { to: "/admin", rotulo: "Visão geral", Icone: LayoutDashboard, fim: true },
        { to: "/admin/pendencias", rotulo: "Pendências", Icone: Inbox, contador: abertas },
        { to: "/admin/usuarios", rotulo: "Usuários", Icone: Users },
        { to: "/admin/auditoria", rotulo: "Auditoria", Icone: ShieldCheck },
      ]
    : PACIENTE;

  const nome = usuario?.nome ?? "";
  const inicial = nome.trim().charAt(0).toUpperCase() || "?";

  const avatar = ehAdmin ? (
    <MenuAvatarAdmin inicial={inicial} nome={nome} />
  ) : (
    <Link to="/perfil" className={`avatar ${pathname === "/perfil" ? "ativo" : ""}`} aria-label="Seu perfil">
      {inicial}
    </Link>
  );

  return (
    <div className="shell">
      <a href="#conteudo" className="pular">
        Pular para o conteúdo
      </a>

      <aside className="lateral">
        <Link to="/" className="marca" aria-label="Respire: início">
          <Logo tamanho={30} />
        </Link>
        <Navegacao destinos={destinos} className="lateral-nav" />
        <div className="lateral-rodape">
          {!ehAdmin && <AjudaAgora />}
          <div className="lateral-conta">
            {avatar}
            <span>
              <strong>{nome}</strong>
              <span>{ehAdmin ? "Enfermeiro" : usuario && nomeDoPlano(usuario.planoEfetivo)}</span>
            </span>
          </div>
        </div>
      </aside>

      <header className="topo">
        <Link to="/" className="marca" aria-label="Respire: início">
          <Logo tamanho={28} />
        </Link>
        <div className="topo-acoes">
          {!ehAdmin && <AjudaAgora />}
          {avatar}
        </div>
      </header>

      <main id="conteudo" className="conteudo">
        {/* a key reinicia o fade curto a cada troca de tela */}
        <div key={pathname} className="entra">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <Navegacao destinos={destinos} className="barra-inferior" />
      <MiniPlayer />
      {!ehAdmin && <CelebracaoPlano />}
      {mostrarNovidades && (
        <NovidadesV2
          onFechar={() => {
            localStorage.setItem(CHAVE_NOVIDADES, "1");
            setNovidadesVistas(true);
          }}
        />
      )}
      {!ehAdmin && usuario && !aceitou && (
        <AvisoAtividade
          key={chaveAviso}
          onEntendi={() => {
            localStorage.setItem(chaveAviso, "1");
            setAvisoAceito(chaveAviso);
          }}
        />
      )}
    </div>
  );
}
