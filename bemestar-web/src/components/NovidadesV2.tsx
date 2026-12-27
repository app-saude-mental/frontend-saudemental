import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// Mostrada uma vez, na primeira abertura depois da atualização para a v2.
export default function NovidadesV2({ onFechar }: { onFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog ref={ref} className="modal" onClose={onFechar} aria-labelledby="novidades-titulo">
      <div className="modal-corpo">
        <header className="modal-topo">
          <h2 id="novidades-titulo">Respire v2: a atualização chegou 🌿</h2>
        </header>
        <div className="modal-texto">
          <h3>Sons mais realistas</h3>
          <p>
            Trocamos os sons por gravações de verdade: chuva, mar, rio, cachoeira, pássaros, piano e ondas alfa. E
            chegaram três novos: <strong>Floresta</strong>, <strong>Meditação</strong> e <strong>Lo-fi</strong>, além
            da lareira e da chuva com trovão renovadas.
          </p>
          <h3>Mais leve e suave</h3>
          <p>O app abre mais rápido e as telas e animações ficaram mais fluidas. O som roda mais leve enquanto você usa o app.</p>
          <h3>Mais cuidado</h3>
          <p>O enfermeiro agora acompanha o seu acesso ao app. O seu diário continua só seu.</p>
        </div>
        <footer className="modal-rodape">
          <button type="button" className="btn" onClick={() => ref.current?.close()}>
            Fechar
          </button>
          <button
            type="button"
            className="btn primario"
            onClick={() => {
              ref.current?.close();
              navigate("/meditacao");
            }}
          >
            Ouvir os novos sons
          </button>
        </footer>
      </div>
    </dialog>
  );
}
