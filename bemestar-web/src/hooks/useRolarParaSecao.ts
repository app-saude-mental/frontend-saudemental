import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

// ?secao=duvidas (usado pelos atalhos e pelas rotas antigas): rola até a seção ao abrir.
export function useRolarParaSecao(pronto = true) {
  const [params] = useSearchParams();
  const secao = params.get("secao");
  useEffect(() => {
    if (!secao || !pronto) return;
    const id = window.setTimeout(() => document.getElementById(secao)?.scrollIntoView({ block: "start" }), 60);
    return () => window.clearTimeout(id);
  }, [secao, pronto]);
}
