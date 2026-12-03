import { useState } from "react";
import { ExternalLink, LifeBuoy, Phone } from "lucide-react";
import Painel from "../ui/Painel";

// "Ajuda agora": contatos de emergência sempre a um toque (boa prática em apps de saúde mental).
// Nada é enviado a lugar nenhum: são só links tel: e o site do CVV.
export default function AjudaAgora({ className = "" }: { className?: string }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button type="button" className={`ajuda-botao ${className}`} onClick={() => setAberto(true)}>
        <LifeBuoy size={18} aria-hidden="true" />
        <span>Ajuda agora</span>
      </button>
      {aberto && (
        <Painel titulo="Você não está sozinho" onFechar={() => setAberto(false)}>
        <p>Se a dor estiver grande demais agora, fale com alguém. Ligar é gratuito, sigiloso e funciona 24 horas.</p>
        <a className="ajuda-contato principal" href="tel:188">
          <Phone size={20} aria-hidden="true" />
          <span>
            <strong>188 · CVV</strong>
            <span>Apoio emocional e prevenção do suicídio</span>
          </span>
        </a>
        <a className="ajuda-contato" href="tel:192">
          <Phone size={20} aria-hidden="true" />
          <span>
            <strong>192 · SAMU</strong>
            <span>Emergência médica</span>
          </span>
        </a>
        <a className="ajuda-contato" href="https://cvv.org.br/chat/" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={20} aria-hidden="true" />
          <span>
            <strong>Chat do CVV</strong>
            <span>Se preferir escrever em vez de ligar</span>
          </span>
        </a>
        </Painel>
      )}
    </>
  );
}
