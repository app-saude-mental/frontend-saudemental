export interface Opcao<T extends string> {
  valor: T;
  rotulo: string;
}

// Escolha única em pílulas (filtros, períodos, tema).
export default function Chips<T extends string>({
  rotulo,
  opcoes,
  valor,
  onMudar,
}: {
  rotulo: string;
  opcoes: Opcao<T>[];
  valor: T | null;
  onMudar: (valor: T) => void;
}) {
  return (
    <div className="chips" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button key={o.valor} type="button" className="chip" aria-pressed={o.valor === valor} onClick={() => onMudar(o.valor)}>
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}
