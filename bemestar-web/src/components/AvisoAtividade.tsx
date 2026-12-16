import { useEffect, useRef } from "react";

// Aviso único: a pessoa fica sabendo o que é registrado antes de qualquer registro.
export default function AvisoAtividade({ onEntendi }: { onEntendi: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => e.preventDefault()}>
      <div className="modal-corpo">
        <header className="modal-topo">
          <h2>Atualização sobre privacidade</h2>
        </header>
        <div className="modal-texto">
          <p>
            O enfermeiro responsável vê apenas o seu <strong>acesso</strong> ao app: se você está online, quando entrou
            pela última vez, quantas vezes e por quantos minutos usou. Esses registros são apagados depois de 90 dias.
          </p>
          <p>
            <strong>Não registramos o que você faz no app:</strong> nem telas, sons, hábitos ou diário.
          </p>
        </div>
        <footer className="modal-rodape">
          <button type="button" className="btn primario" onClick={onEntendi}>
            Entendi
          </button>
        </footer>
      </div>
    </dialog>
  );
}
