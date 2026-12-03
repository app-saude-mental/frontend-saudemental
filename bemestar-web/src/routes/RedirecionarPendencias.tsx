import { Navigate, useSearchParams } from "react-router-dom";

// Endereços antigos (/admin/duvidas e /admin/solicitacoes) levam à tela Pendências com o mesmo filtro
export default function RedirecionarPendencias({ tipo }: { tipo: "duvidas" | "solicitacoes" }) {
  const [params] = useSearchParams();
  const novos = new URLSearchParams(params);
  novos.set("tipo", tipo);
  return <Navigate to={`/admin/pendencias?${novos}`} replace />;
}
