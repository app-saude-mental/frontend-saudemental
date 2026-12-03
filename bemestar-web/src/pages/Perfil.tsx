import { useState } from "react";
import { Link } from "react-router-dom";
import { Crown, Download, LogOut } from "lucide-react";
import { AtualizarStatus } from "../components/BloqueioPremium";
import DesistirPlano from "../components/DesistirPlano";
import ExcluirConta from "../components/ExcluirConta";
import FormPerfil from "../components/FormPerfil";
import { useAuth } from "../contexts/useAuth";
import { usePerfil } from "../hooks/usePerfil";
import { useSaida } from "../hooks/useSaida";
import { useTema, type Tema } from "../hooks/useTema";
import { detectarPlataforma, estaInstalado } from "../pwa/instalacao";
import { getErrorMessage } from "../services/apiError";
import type { Usuario } from "../types/auth";
import Chips from "../ui/Chips";
import Confirmacao from "../ui/Confirmacao";
import Estado from "../ui/Estado";
import LinhaLista from "../ui/LinhaLista";
import Secao from "../ui/Secao";
import Selo from "../ui/Selo";
import TituloPagina from "../ui/TituloPagina";
import { ROTULO_STATUS, nomeDoPlano, textoVigencia } from "../utils/plano";

const TEMAS: { valor: Tema; rotulo: string }[] = [
  { valor: "claro", rotulo: "Claro" },
  { valor: "escuro", rotulo: "Escuro" },
];

export default function PerfilPage() {
  // usePerfil = usuário atual; o próprio hook mantém a sessão igual ao que o back devolveu
  const { data, isPending, error, refetch } = usePerfil();
  return (
    <div className="tela larga">
      <TituloPagina titulo="Perfil" sub={data ? data.email : undefined} />
      <Estado carregando={isPending} erro={error} aoTentar={refetch} texto="Carregando seus dados..." />
      {data && <Conteudo usuario={data} />}
    </div>
  );
}

function Conteudo({ usuario }: { usuario: Usuario }) {
  const { sairDeTodos } = useAuth();
  const sair = useSaida();
  const { tema, definir } = useTema();
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [erroSaida, setErroSaida] = useState<string | null>(null);

  const noCelular = ["android", "ios"].includes(detectarPlataforma());
  const instalado = estaInstalado();

  async function aoSairDeTodos() {
    setSaindo(true);
    setErroSaida(null);
    try {
      await sairDeTodos();
    } catch (e) {
      setErroSaida(getErrorMessage(e));
      setSaindo(false);
    }
  }

  return (
    <div className="colunas">
      <div className="pilha">
        <Plano usuario={usuario} />

        <Secao titulo="Aplicativo">
          {!instalado && (
            <ul className="lista">
              <LinhaLista
                to="/instalar"
                inicio={<Download size={18} aria-hidden="true" />}
                titulo="Instalar o app"
                sub={noCelular ? "Use o Respire como aplicativo no seu celular." : "Abra o Respire direto do seu computador."}
              />
            </ul>
          )}
          <div className="linha-simples">
            <span>Tema</span>
            <Chips rotulo="Tema" opcoes={TEMAS} valor={tema} onMudar={definir} />
          </div>
        </Secao>
      </div>

      <div className="pilha">
        <Secao titulo="Meus dados">
          <FormPerfil key={usuario.id} usuario={usuario} />
        </Secao>

        <Secao titulo="Sessões">
          <div className="acoes">
            <button type="button" className="btn" onClick={sair}>
              <LogOut size={16} aria-hidden="true" /> Sair
            </button>
            <button type="button" className="btn discreto" onClick={() => setConfirmandoSaida(true)}>
              Sair de todos os dispositivos
            </button>
          </div>
        </Secao>

        <ExcluirConta usuario={usuario} />
      </div>

      {confirmandoSaida && (
        <Confirmacao
          titulo="Sair de todos os dispositivos?"
          descricao="Encerra a sessão em todos os navegadores e celulares, inclusive neste."
          rotuloConfirmar="Sair de todos"
          rotuloCarregando="Saindo..."
          perigo
          carregando={saindo}
          erro={erroSaida}
          onConfirmar={() => void aoSairDeTodos()}
          onCancelar={() => setConfirmandoSaida(false)}
        />
      )}
    </div>
  );
}

function Plano({ usuario }: { usuario: Usuario }) {
  const plano = usuario.planoEfetivo;
  const vigencia = textoVigencia(plano);
  const contratado = plano.contratado ?? plano.tipo;
  const pendente = usuario.solicitacaoPendente;
  const premium = contratado === "ASSINANTE" || contratado === "PACIENTE";
  const suspenso = plano.status === "SUSPENSO";

  return (
    <Secao titulo="Meu plano">
      <div className="cartao">
        <p className="plano-atual">
          <Crown size={18} aria-hidden="true" />
          <strong>{nomeDoPlano(plano)}</strong>
          {plano.status && <Selo tom={plano.status === "ATIVO" ? "primario" : "atencao"}>{ROTULO_STATUS[plano.status]}</Selo>}
        </p>
        {vigencia && <p className="nota">{vigencia}</p>}

        {usuario.perfil !== "ADMIN" && (
          <>
            {pendente && pendente.tipo !== "ARREPENDIMENTO" ? (
              <p className="nota">Você tem uma solicitação aguardando o enfermeiro.</p>
            ) : suspenso ? (
              <p className="nota">Seu plano está suspenso. Fale com o enfermeiro para reativá-lo.</p>
            ) : (
              <div className="acoes">
                {premium && plano.tipo === contratado ? (
                  <Link to={`/planos/premium?plano=${contratado}`} className="btn primario">
                    Renovar
                  </Link>
                ) : (
                  <>
                    <Link to="/planos/premium?plano=ASSINANTE" className="btn primario">
                      Assinar Premium
                    </Link>
                    <Link to="/planos/premium?plano=PACIENTE" className="btn">
                      Sou paciente
                    </Link>
                  </>
                )}
              </div>
            )}
          </>
        )}

        <div className="acoes">
          <Link to="/planos" className="link">
            Ver planos
          </Link>
          <AtualizarStatus />
        </div>
        <DesistirPlano />
      </div>
    </Secao>
  );
}
