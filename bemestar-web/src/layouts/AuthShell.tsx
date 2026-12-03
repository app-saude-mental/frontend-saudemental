import { Link, useLocation } from "react-router-dom";
import { Download, HeartHandshake, LockKeyhole, ShieldCheck } from "lucide-react";
import AjudaAgora from "../components/AjudaAgora";
import FormCadastro from "../components/FormCadastro";
import FormLogin from "../components/FormLogin";
import Logo from "../components/Logo";
import PaisagemAcesso from "../components/PaisagemAcesso";

type Modo = "login" | "cadastro";

const TEXTOS: Record<Modo, { titulo: string; frase: string }> = {
  login: { titulo: "Bem-vindo de volta", frase: "Respire. Você chegou a um lugar calmo." },
  cadastro: { titulo: "Crie sua conta", frase: "Comece devagar. Este espaço é seu." },
};

// Login e cadastro: o formulário aparece na primeira tela. A paisagem é só uma faixa
// no celular e uma coluna no desktop.
export default function AuthShell() {
  const { pathname } = useLocation();
  const modo: Modo = pathname === "/cadastro" ? "cadastro" : "login";

  return (
    <div className="acesso" data-modo={modo}>
      <div className="acesso-faixa">
        <PaisagemAcesso />
        <Logo tamanho={32} className="acesso-logo" />
        <p className="acesso-frase">{TEXTOS[modo].frase}</p>
      </div>

      <main className="acesso-coluna">
        <div className="acesso-caixa">
          <h1>{TEXTOS[modo].titulo}</h1>

          <nav className="acesso-abas" aria-label="Entrar ou criar conta">
            <Link to="/login" replace aria-current={modo === "login" ? "page" : undefined}>
              Entrar
            </Link>
            <Link to="/cadastro" replace aria-current={modo === "cadastro" ? "page" : undefined}>
              Criar conta
            </Link>
          </nav>

          {modo === "cadastro" && (
            <ul className="acesso-selos">
              <li>
                <LockKeyhole size={14} aria-hidden="true" /> Diário só seu
              </li>
              <li>
                <ShieldCheck size={14} aria-hidden="true" /> LGPD
              </li>
              <li>
                <HeartHandshake size={14} aria-hidden="true" /> Enfermeiro por perto
              </li>
            </ul>
          )}

          <div key={modo} className="entra">
            {modo === "login" ? <FormLogin /> : <FormCadastro />}
          </div>

          <footer className="acesso-rodape">
            <Link to="/instalar" className="link">
              <Download size={15} aria-hidden="true" /> Instalar o app
            </Link>
            <AjudaAgora />
          </footer>
        </div>
      </main>
    </div>
  );
}
