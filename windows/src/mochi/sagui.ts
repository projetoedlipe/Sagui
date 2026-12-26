// Sagui — desenho próprio do mascote (mico de tufos brancos).
type Ctx = CanvasRenderingContext2D;
export const FUR_TOP = "#B9784A";
export const FUR_BOTTOM = "#6E432C";

/** Cabeça redonda com queixo levemente pontudo; `m` (0..1) a transforma em caixa. */
export function headPath(rx: number, ry: number, m = 0): Path2D {
  const p = new Path2D();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    const chin = 1 - 0.14 * Math.pow(Math.max(0, s), 3) * (1 - Math.abs(c));
    const k = 2 / (2 + 4 * m);
    const bx = Math.sign(c) * Math.pow(Math.abs(c), k), by = Math.sign(s) * Math.pow(Math.abs(s), k);
    const x = rx * 0.94 * (bx * (1 - m) + bx * m), y = ry * (by * (chin + (1 - chin) * m));
    if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

/** Tufos das orelhas, desenhados atrás da cabeça. */
export function drawTufts(x: Ctx, rx: number, ry: number, m = 0) {
  if (m > 0.6) return;
  x.save();
  x.globalAlpha *= 1 - m / 0.6;
  for (const sd of [-1, 1]) {
    x.fillStyle = "#F4EFE6";
    x.beginPath();
    x.moveTo(sd * rx * 0.55, -ry * 0.62);
    for (const [px, py] of [[1.02, -1.12], [0.98, -0.72], [1.38, -0.66], [1.08, -0.4], [1.3, -0.14], [0.78, -0.18]]) {
      x.lineTo(sd * rx * px, ry * py);
    }
    x.closePath();
    x.fill();
  }
  x.restore();
}

/** Máscara clara do rosto, testa marcada e focinho; chamar antes dos olhos. */
export function drawFace(x: Ctx, head: Path2D, rx: number, ry: number, shift = 0, m = 0) {
  if (m > 0.6) return;
  x.save();
  x.clip(head);
  x.globalAlpha *= 1 - m / 0.6;
  x.fillStyle = "#F2DFC4";
  x.beginPath();
  for (const sd of [-1, 1]) x.ellipse(shift + sd * rx * 0.32, ry * 0.05, rx * 0.4, ry * 0.46, 0, 0, Math.PI * 2);
  x.ellipse(shift, ry * 0.42, rx * 0.5, ry * 0.4, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#FFF8EC";
  x.beginPath();
  x.ellipse(shift, -ry * 0.62, rx * 0.13, ry * 0.2, 0, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#3A2418";
  x.beginPath();
  x.ellipse(shift, ry * 0.38, rx * 0.1, ry * 0.065, 0, 0, Math.PI * 2);
  x.fill();
  x.restore();
}
