import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { perfilSchema, type PerfilFormData } from "../schemas/perfilSchemas";
import { useAtualizarPerfil } from "../hooks/usePerfil";
import { getErrorMessage } from "../services/apiError";
import type { Usuario } from "../types/auth";

export default function FormPerfil({ usuario }: { usuario: Usuario }) {
  const atualizar = useAtualizarPerfil();
  const [erroApi, setErroApi] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PerfilFormData>({
    resolver: zodResolver(perfilSchema),
    defaultValues: { nome: usuario.nome, email: usuario.email },
  });

  async function onSubmit(dados: PerfilFormData) {
    setErroApi(null);
    setSalvo(false);
    try {
      const novo = await atualizar.mutateAsync(dados);
      // o que foi salvo vira o novo "ponto de partida": isDirty volta a false
      reset({ nome: novo.nome, email: novo.email });
      setSalvo(true);
    } catch (error) {
      setErroApi(getErrorMessage(error));
    }
  }

  return (
    <form className="formulario" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="campo">
        <label htmlFor="perfil-nome">Nome</label>
        <input id="perfil-nome" autoComplete="name" aria-invalid={errors.nome ? true : undefined} {...register("nome")} />
        {errors.nome && (
          <span className="erro" role="alert">
            {errors.nome.message}
          </span>
        )}
      </div>

      <div className="campo">
        <label htmlFor="perfil-email">E-mail</label>
        <input
          id="perfil-email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          {...register("email")}
        />
        {errors.email && (
          <span className="erro" role="alert">
            {errors.email.message}
          </span>
        )}
      </div>

      {erroApi && (
        <p className="erro" role="alert">
          {erroApi}
        </p>
      )}
      {salvo && !isDirty && (
        <p className="ok" role="status">
          Dados atualizados com sucesso.
        </p>
      )}

      {(isDirty || isSubmitting) && (
        <div className="acoes">
          <button type="submit" className="btn primario" disabled={isSubmitting}>
            {isSubmitting ? "Salvando..." : "Salvar alterações"}
          </button>
          {!isSubmitting && (
            <button type="button" className="btn" onClick={() => reset()}>
              Desfazer
            </button>
          )}
        </div>
      )}
    </form>
  );
}
