import { useId, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { diarioSchema, type DiarioFormData } from "../schemas/diarioSchemas";
import { useSalvarDiario } from "../hooks/useDiarios";
import { getErrorMessage } from "../services/apiError";
import { HUMORES, buscarHumor } from "../data/humores";
import type { Diario, Humor } from "../types/diario";

const LIMITE_TEXTO = 5000;

interface DiarioFormProps {
  editando: Diario | null;
  onFinalizar: () => void;
  humorInicial?: Humor | null; // vindo do check-in da tela Início
}

export default function DiarioForm({ editando, onFinalizar, humorInicial }: DiarioFormProps) {
  const salvar = useSalvarDiario();
  const id = useId();
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);
  // veio do Início com o humor escolhido: mostra só ele, com "trocar" (sem repetir o check-in)
  const [trocando, setTrocando] = useState(!humorInicial);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DiarioFormData>({
    resolver: zodResolver(diarioSchema),
    defaultValues: { humor: editando?.humor ?? humorInicial ?? "BEM", texto: editando?.texto ?? "" },
  });

  const texto = useWatch({ control, name: "texto" }) ?? "";
  const humor = buscarHumor(useWatch({ control, name: "humor" }) ?? null);

  async function onSubmit(dados: DiarioFormData) {
    setErroApi(null);
    setSalvo(false);
    try {
      await salvar.mutateAsync({ id: editando?.id, dados });
      reset({ humor: "BEM", texto: "" });
      setTrocando(true);
      setSalvo(true);
      onFinalizar();
    } catch (error) {
      setErroApi(getErrorMessage(error));
    }
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(onSubmit)} noValidate>
      {!trocando && humor && (
        <p className="humor-escolhido">
          <span className="selo neutro">
            <span className="humor-ponto" style={{ backgroundColor: humor.cor }} aria-hidden="true" />
            {humor.rotulo}
          </span>
          <button type="button" className="link" onClick={() => setTrocando(true)}>
            trocar
          </button>
        </p>
      )}
      <fieldset className="humores" hidden={!trocando}>
        <legend>Como você está se sentindo?</legend>
        <div className="humores-opcoes">
          {HUMORES.map((h) => (
            <label key={h.valor} className="humor-opcao">
              <input type="radio" value={h.valor} {...register("humor")} />
              <span>
                <span className="humor-ponto" style={{ backgroundColor: h.cor }} aria-hidden="true" />
                {h.rotulo}
              </span>
            </label>
          ))}
        </div>
        {errors.humor && (
          <span className="erro" role="alert">
            Selecione como você está se sentindo
          </span>
        )}
      </fieldset>
      {humor && (
        <p className="humor-frase" aria-live="polite">
          {humor.frase}
        </p>
      )}

      <div className="campo">
        <label htmlFor={`${id}-texto`}>{editando ? "Texto da entrada" : "Seu espaço para escrever"}</label>
        <textarea
          id={`${id}-texto`}
          rows={7}
          placeholder="Escreva aqui, sem pressa. Ninguém vai julgar."
          autoFocus={!!humorInicial}
          aria-invalid={errors.texto ? true : undefined}
          {...register("texto")}
        />
        <span className={`contador ${texto.length > LIMITE_TEXTO ? "estourou" : ""}`}>
          {texto.length}/{LIMITE_TEXTO}
        </span>
        {errors.texto && (
          <span className="erro" role="alert">
            {errors.texto.message}
          </span>
        )}
      </div>

      {erroApi && (
        <p className="erro" role="alert">
          {erroApi}
        </p>
      )}
      {salvo && texto.length === 0 && (
        <p className="ok" role="status">
          Salvo no seu diário.
        </p>
      )}

      <div className="acoes">
        <button type="submit" className="btn primario" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : editando ? "Salvar alterações" : "Salvar no meu diário"}
        </button>
        {editando && (
          <button type="button" className="btn" onClick={onFinalizar}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
