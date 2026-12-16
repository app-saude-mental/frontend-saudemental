import { useEffect, useRef } from "react";

// Aviso único: a pessoa fica sabendo o que o enfermeiro passa a ver antes de qualquer registro.
export default function AvisoAtividade({ paciente, onEntendi }: { paciente: boolean; onEntendi: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal" onCancel={(e) => e.preventDefault()}>
      <div className="modal-corpo">
        <header className="modal-topo">
          <h2>Novidade sobre privacidade</h2>
        </header>
        <div className="modal-texto">
          {paciente ? (
            <p>
              Para acompanhar você melhor, o enfermeiro passa a ver quando você usa o app e o que faz nele: telas
              abertas, sons ouvidos e por quanto tempo, hábitos marcados e envio de medicamentos e dúvidas. Os
              registros são apagados depois de 90 dias.
            </p>
          ) : (
            <p>O enfermeiro responsável passa a ver se você está com o app aberto e a data do seu último acesso.</p>
          )}
          <p>
            <strong>O seu diário continua só seu:</strong> nem o texto nem o humor são registrados.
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
