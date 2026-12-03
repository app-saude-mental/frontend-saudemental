import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { medicamentoSchema, type MedicamentoFormData } from "../schemas/medicamentoSchemas";
import { useSalvarMedicamento } from "../hooks/useMedicamentos";
import { getErrorMessage } from "../services/apiError";
import type { Medicamento } from "../types/medicamento";
import SeletorHorario from "./SeletorHorario";

interface Props {
  medicamento: Medicamento | null; // null = nova medicação
  onFechar: () => void;
}

// Formulário dentro de um Painel (montado só quando aberto: começa sempre com os dados certos)
export default function MedicamentoForm({ medicamento, onFechar }: Props) {
  const { mutateAsync, isPending, error } = useSalvarMedicamento();
  const editando = medicamento !== null;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MedicamentoFormData>({
    resolver: zodResolver(medicamentoSchema),
    defaultValues: {
      nome: medicamento?.nome ?? "",
      dosagem: medicamento?.dosagem ?? "",
      horas: medicamento?.horas ?? "",
    },
  });

  async function aoEnviar(dados: MedicamentoFormData) {
    try {
      await mutateAsync({ id: medicamento?.id, dados });
      onFechar();
    } catch {
      // a mensagem do back aparece abaixo, em `error`
    }
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(aoEnviar)} noValidate>
      <div className="campo">
        <label htmlFor="med-nome">Nome</label>
        <input
          id="med-nome"
          type="text"
          autoComplete="off"
          placeholder="Ex.: Losartana"
          aria-invalid={errors.nome ? true : undefined}
          {...register("nome")}
        />
        {errors.nome && (
          <span className="erro" role="alert">
            {errors.nome.message}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="med-dosagem">Dosagem</label>
        <input
          id="med-dosagem"
          type="text"
          autoComplete="off"
          placeholder="Ex.: 1 comprimido de 50 mg"
          aria-invalid={errors.dosagem ? true : undefined}
          {...register("dosagem")}
        />
        {errors.dosagem && (
          <span className="erro" role="alert">
            {errors.dosagem.message}
          </span>
        )}
      </div>

      <div className="campo">
        <label id="med-horas-rotulo" htmlFor="med-horas">
          Horário
        </label>
        <Controller
          name="horas"
          control={control}
          render={({ field }) => (
            <SeletorHorario id="med-horas" value={field.value} onChange={field.onChange} invalido={!!errors.horas} />
          )}
        />
        {errors.horas && (
          <span className="erro" role="alert">
            {errors.horas.message}
          </span>
        )}
      </div>

      {error && (
        <p className="erro" role="alert">
          {getErrorMessage(error)}
        </p>
      )}

      <div className="acoes">
        <button type="submit" className="btn primario" disabled={isPending}>
          {isPending ? "Salvando..." : editando ? "Salvar alterações" : "Adicionar"}
        </button>
        <button type="button" className="btn" onClick={onFechar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
