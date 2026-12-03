import { useEffect } from "react";

// Número de pendências do enfermeiro no título da aba e no ícone do app instalado (quando suportado)
export function useSinalPendencias(total: number) {
  useEffect(() => {
    document.title = total > 0 ? `(${total > 99 ? "99+" : total}) Respire` : "Respire";
    const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    if (total > 0) nav.setAppBadge?.(total).catch(() => undefined);
    else nav.clearAppBadge?.().catch(() => undefined);
    return () => {
      document.title = "Respire";
    };
  }, [total]);
}
