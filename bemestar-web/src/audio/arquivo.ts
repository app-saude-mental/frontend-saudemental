// Sons gravados (public/sons/*.mp3). Tocam em streaming: o navegador baixa e
// decodifica aos poucos, sem travar a tela. Passam pelo mesmo grafo de áudio dos
// sons gerados, então fades, volume, troca e temporizador funcionam igual.
import type { FabricaSom } from "./tipos";

// onde cada arquivo parou, para "continuar" não voltar ao começo
const posicoes = new Map<string, number>();

export function arquivo(nome: string): FabricaSom {
  // versione o nome (?v=2) se trocar o conteúdo de um arquivo: o cache é longo
  const url = `/sons/${nome}.mp3`;
  return (ctx) => {
    const audio = new Audio(url);
    audio.loop = true;
    const inicio = posicoes.get(url);
    if (inicio) audio.currentTime = inicio;

    const fonte = ctx.createMediaElementSource(audio);
    const saida = ctx.createGain();
    fonte.connect(saida);

    return {
      saida,
      // chamado já dentro do clique (exigência do iPhone para tocar)
      pronto: audio.play(),
      parar() {
        posicoes.set(url, audio.currentTime);
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        fonte.disconnect();
        saida.disconnect();
      },
    };
  };
}
