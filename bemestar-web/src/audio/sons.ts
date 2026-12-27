// Sons do "Momento de paz": gravações (arquivo) e receitas geradas com Web Audio API.
// Os gerados de natureza ficam aqui; meditar, sono, foco e ruídos em sonsMusicais.ts.
// Cada fábrica monta seu grafo num Coletor, que libera tudo em parar().

import type { SomId } from "../data/sonsNatureza";
import { arquivo } from "./arquivo";
import { aleatorio, criarColetor, type Coletor } from "./ruido";
import { chuva, gota, sala, toque } from "./agua";
import { FABRICAS_MUSICAIS } from "./sonsMusicais";
import type { FabricaSom } from "./tipos";

function fabrica(montar: (c: Coletor) => void): FabricaSom {
  return (ctx) => {
    const c = criarColetor(ctx);
    montar(c);
    return { saida: c.saida, parar: () => c.parar() };
  };
}

// ---------- Fábricas ----------
export const FABRICAS: Record<SomId, FabricaSom> = {
  ...FABRICAS_MUSICAIS,

  // chuva escura e lenta para dormir: sem chiado agudo, poucas gotas e graves
  // (pingos espaçados, mais graves e macios; fundo abafado, nada agudo para não despertar)
  chuvaLenta: fabrica((c) => {
    chuva(c, { nivel: 0.75, densidade: 0.45, brilho: 0.6, fundo: 0.9 });
    c.ruido("marrom").connect(c.filtro("lowpass", 260)).connect(c.ganho(0.08)).connect(c.saida);
  }),

  // chuva batendo no telhado: corpo médio + "tocs" graves e frequentes
  // (o "toc toc" das gotas na telha, com a chuva de fora mais abafada e uma calha pingando)
  telhado: fabrica((c) => {
    const telha = sala(c, 0.7, 0.18);
    // chuva lá fora, ouvida de dentro: abafada
    const fora = c.ganho(0.12);
    c.lfo(0.05, 0.03, fora.gain);
    c.ruido("rosa").connect(c.filtro("lowpass", 1400, 0.5)).connect(fora).connect(c.saida);
    // gotas na telha: toques secos e frequentes
    c.processo(0.05, (t) => {
      toque(c, telha, t, { ganho: aleatorio(0.03, 0.1), pan: aleatorio(-0.9, 0.9), grave: aleatorio(180, 380) });
      return aleatorio(0.03, 0.11);
    });
    // calha: gotas maiores e ritmadas caindo numa poça
    c.processo(0.6, (t) => {
      gota(c, telha, t, {
        freq: aleatorio(650, 900),
        subida: aleatorio(1.7, 2.1),
        duracao: aleatorio(0.09, 0.13),
        ganho: aleatorio(0.08, 0.12),
        pan: 0.55,
        estalo: 0.4,
      });
      return aleatorio(0.5, 1.1);
    });
  }),

  // vento: ruído rosa num filtro que "sopra" devagar, com rajadas suaves
  vento: fabrica((c) => {
    for (const [lado, taxa] of [
      [-0.5, 0.05],
      [0.5, 0.07],
    ] as const) {
      const bp = c.filtro("bandpass", 500, 0.8);
      c.lfo(taxa, 300, bp.frequency);
      const g = c.ganho(0.22);
      c.lfo(taxa * 1.6, 0.12, g.gain);
      c.ruido("rosa").connect(bp).connect(g).connect(c.pan(lado)).connect(c.saida);
    }
    // folhas: chiado agudo bem baixo
    const folhas = c.ganho(0.02);
    c.lfo(0.11, 0.012, folhas.gain);
    c.ruido("branco").connect(c.filtro("highpass", 5000)).connect(folhas).connect(c.saida);
  }),

  // gravações (public/sons)
  chuva: arquivo("chuva"),
  mar: arquivo("mar"),
  rio: arquivo("rio"),
  cachoeira: arquivo("cachoeira"),
  passaros: arquivo("passaros"),
  piano: arquivo("piano"),
  alfaFoco: arquivo("alfa"),
  trovoada: arquivo("trovoada"),
  lareira: arquivo("lareira"),
  floresta: arquivo("floresta"),
  meditacao: arquivo("meditacao"),
  lofi: arquivo("lofi"),

  noite: fabrica((c) => {
    // tudo passa por um passa-baixa final: noite "suave"
    const suave = c.filtro("lowpass", 7000);
    suave.connect(c.saida);

    // ar noturno
    c.ruido("marrom").connect(c.filtro("lowpass", 400)).connect(c.ganho(0.06)).connect(suave);

    // cigarras ao longe: ruído estreito com tremolo rápido e ondulação lenta
    const cigarras = c.ganho(0.04);
    c.lfo(40, 0.02, cigarras.gain);
    c.lfo(0.05, 0.015, cigarras.gain);
    c.ruido("branco").connect(c.filtro("bandpass", 5500, 8)).connect(cigarras).connect(suave);

    // grilos: cada um com tom, ritmo, lado e volume próprios
    const quantidade = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < quantidade; i++) {
      const ganhoGrilo = aleatorio(0.02, 0.05);
      const periodo = aleatorio(0.6, 1.2);
      const pulso = c.ganho(0);
      c.oscilador("sine", aleatorio(4200, 4800)).connect(pulso).connect(c.pan(aleatorio(-0.8, 0.8))).connect(suave);

      c.processo(aleatorio(0.2, 1.5), (t) => {
        const pulsos = Math.floor(aleatorio(3, 6));
        for (let k = 0; k < pulsos; k++) {
          const tk = t + k * 0.03;
          pulso.gain.setValueAtTime(0, tk);
          pulso.gain.linearRampToValueAtTime(ganhoGrilo, tk + 0.004);
          pulso.gain.linearRampToValueAtTime(0, tk + 0.015);
        }
        // de vez em quando o grilo descansa
        const descanso = Math.random() < 0.1 ? aleatorio(2, 5) : 0;
        return periodo * aleatorio(0.85, 1.15) + descanso;
      });
    }
  }),
};
