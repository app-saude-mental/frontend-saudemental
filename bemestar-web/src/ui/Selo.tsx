import type { ReactNode } from "react";

export type TomSelo = "neutro" | "primario" | "atencao" | "perigo";

export default function Selo({ tom = "neutro", children }: { tom?: TomSelo; children: ReactNode }) {
  return <span className={`selo ${tom}`}>{children}</span>;
}
