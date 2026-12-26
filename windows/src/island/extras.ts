// Timer de foco e aviso de compromissos 10 minutos antes.
import { invoke } from "@tauri-apps/api/core";
import { IS_TAURI } from "../core/bridge";
import { Sound } from "../core/sound";
import { proximos } from "../core/agenda";
import type { Island } from "./island";

const OPCOES = [0, 5, 10, 15, 30, 60];

export function registerExtras(island: Island) {
  const botao = document.createElement("button");
  botao.title = "Timer de foco: clique para escolher o tempo";
  botao.textContent = "⏱";
  botao.style.cssText = "font-size:13px;min-width:34px";
  document.querySelector("#header .header-actions")?.prepend(botao);

  let escolha = 0;
  let fim = 0;
  botao.addEventListener("click", () => {
    escolha = (escolha + 1) % OPCOES.length;
    fim = OPCOES[escolha] ? Date.now() + OPCOES[escolha] * 60_000 : 0;
    botao.textContent = fim ? `⏱ ${OPCOES[escolha]}m` : "⏱";
  });

  function avisar(texto: string) {
    const caixa = document.createElement("button");
    caixa.textContent = `${texto}  ✕`;
    caixa.style.cssText = "position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:999;padding:10px 16px;border-radius:14px;border:0;background:#F2DFC4;color:#241610;font-weight:600;white-space:nowrap";
    caixa.addEventListener("click", () => caixa.remove());
    document.body.append(caixa);
    island.reveal();
    Sound.play("question");
    window.setTimeout(() => caixa.remove(), 60_000);
  }

  window.setInterval(() => {
    if (!fim) return;
    const falta = fim - Date.now();
    if (falta <= 0) {
      fim = 0; escolha = 0; botao.textContent = "⏱";
      avisar("Tempo de foco encerrado!");
    } else botao.textContent = `⏱ ${Math.ceil(falta / 60_000)}m`;
  }, 1000);

  const avisados = new Set<string>();
  let ics = "";
  async function baixar() {
    if (!IS_TAURI) return;
    try { ics = await invoke<string>("agenda_ics"); } catch { /* mantém a última cópia */ }
  }
  function conferir() {
    const agora = Date.now();
    for (const e of proximos(ics, agora, agora + 10 * 60_000)) {
      const chave = `${e.uid}@${e.inicio}`;
      if (avisados.has(chave)) continue;
      avisados.add(chave);
      avisar(`Em ${Math.max(1, Math.round((e.inicio - agora) / 60_000))} min: ${e.titulo.slice(0, 40)}`);
    }
  }
  void baixar().then(conferir);
  window.setInterval(() => void baixar(), 5 * 60_000);
  window.setInterval(conferir, 30_000);
}
