// Leitura mínima de iCalendar: eventos simples e repetições diárias/semanais.
export interface Evento { uid: string; titulo: string; inicio: number }

function data(v: string): number | null {
  const m = v.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(Z?)$/);
  if (!m) return null; // eventos de dia inteiro não geram aviso
  const [y, mo, d, h, mi, s] = m.slice(1, 7).map(Number);
  return m[7] ? Date.UTC(y, mo - 1, d, h, mi, s) : new Date(y, mo - 1, d, h, mi, s).getTime();
}

const DIAS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/** Próxima ocorrência de cada evento entre `de` e `ate` (ms). */
export function proximos(ics: string, de: number, ate: number): Evento[] {
  const linhas = ics.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const out: Evento[] = [];
  let ev: Record<string, string> | null = null;
  let fora: string[] = [];
  for (const l of linhas) {
    if (l === "BEGIN:VEVENT") { ev = {}; fora = []; continue; }
    if (!ev) continue;
    if (l !== "END:VEVENT") {
      const i = l.indexOf(":");
      if (i < 0) continue;
      const k = l.slice(0, i).split(";")[0];
      if (k === "EXDATE") fora.push(...l.slice(i + 1).split(","));
      else if (!(k in ev)) ev[k] = l.slice(i + 1); // ignora campos de alarmes
      continue;
    }
    const base = data(ev.DTSTART ?? "");
    if (base !== null && ev.STATUS !== "CANCELLED") {
      const t = ocorrencia(base, ev.RRULE, new Set(fora.map(data)), de, ate);
      if (t !== null) out.push({ uid: ev.UID ?? ev.SUMMARY ?? "", titulo: (ev.SUMMARY ?? "Compromisso").replace(/\\([,;\\])/g, "$1"), inicio: t });
    }
    ev = null;
  }
  return out.sort((a, b) => a.inicio - b.inicio);
}

function ocorrencia(base: number, regra: string | undefined, fora: Set<number | null>, de: number, ate: number): number | null {
  if (!regra) return base >= de && base <= ate ? base : null;
  const r = Object.fromEntries(regra.split(";").map((p) => p.split("=")));
  if (r.FREQ !== "DAILY" && r.FREQ !== "WEEKLY") return null;
  const passo = Number(r.INTERVAL ?? 1);
  const inicio = new Date(base);
  const dias: string[] = r.BYDAY ? r.BYDAY.split(",") : [DIAS[inicio.getDay()]];
  const limite = r.UNTIL ? (data(r.UNTIL) ?? Infinity) : Infinity;
  let restam = r.COUNT ? Number(r.COUNT) : Infinity;
  const semana0 = base - ((inicio.getDay() + 6) % 7) * 864e5;
  for (let n = 0; n < 4000 && restam > 0; n++) {
    const d = new Date(inicio);
    d.setDate(d.getDate() + n);
    const t = d.getTime();
    if (t > ate || t > limite) break;
    const vale = r.FREQ === "DAILY"
      ? n % passo === 0
      : dias.includes(DIAS[d.getDay()]) && Math.floor((t - semana0 + 36e5) / 6048e5) % passo === 0;
    if (!vale) continue;
    restam--;
    if (t >= de && !fora.has(t)) return t;
  }
  return null;
}
