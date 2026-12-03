import { useAuth } from "../contexts/useAuth";
import { useTransicao } from "../contexts/useTransicao";

// "Sair" com a mesma despedida no app inteiro (nada se perde: não pede confirmação)
export function useSaida() {
  const { sair } = useAuth();
  const { comTransicao } = useTransicao();
  return () => void comTransicao("Saindo com segurança…", sair, "Até logo! Cuide-se.");
}
