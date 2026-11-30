// Shared RO model — used by the simulator and validation pages.
// Same equations as the problem sheet. Qp is fixed at 1,000 m3/day.
const QP = 1000, AM = 2083, A25 = 0.85, B25 = 0.08, DP = 2, PP = 0.5, ETA_P = 0.80, ETA_ERD = 0.95;
function solve(Cf, T, R, Pf) {
  const Qf = QP / R, Qc = Qf - QP;
  let Cp = 200;
  for (let i = 0; i < 100; i++) {
    const Cc = (Qf * Cf - QP * Cp) / Qc;
    const Cm = (Cf + Cc) / 2;
    const piAvg = 0.78 * ((Cf / 1000) + (Cc / 1000)) / 2;
    const piP = 0.78 * (Cp / 1000);
    const NDP = Pf - PP - DP / 2 - (piAvg - piP);
    const AT = A25 * Math.pow(1.03, T - 25), BT = B25 * Math.pow(1.07, T - 25);
    const Jw = AT * NDP;
    if (Jw <= 0) return { Qf, Qc, Cc, Cm, piAvg, NDP, Jw: 0, Cp: Cm, rej: 0, Areq: Infinity, secNo: 0, secEr: 0, deliv: 0 };
    const Js = BT * (Cm - Cp);
    const CpNew = Js / Jw;
    if (Math.abs(CpNew - Cp) < 0.1) { Cp = CpNew; break; }
    Cp = CpNew;
  }
  const Cc = (Qf * Cf - QP * Cp) / Qc, Cm = (Cf + Cc) / 2;
  const piAvg = 0.78 * ((Cf / 1000) + (Cc / 1000)) / 2, piP = 0.78 * (Cp / 1000);
  const NDP = Pf - PP - DP / 2 - (piAvg - piP);
  const AT = A25 * Math.pow(1.03, T - 25);
  const Jw = AT * NDP, Pc = Pf - DP;
  const secNo = Pf * (Qf / 24) / (36 * ETA_P * (QP / 24));
  const secEr = (Pf * (Qf / 24) - ETA_ERD * Pc * (Qc / 24)) / (36 * ETA_P * (QP / 24));
  return { Qf, Qc, Cc, Cm, piAvg, NDP, Jw, Cp, rej: (1 - Cp / Cf) * 100, Areq: (QP * 1000 / 24) / Jw, secNo, secEr, deliv: Jw * AM / 1000 * 24 };
}
function lcow(sec) {
  const cap = 1800000 * 0.0937 / 333000, elec = sec * 0.10, memb = 56 * 750 / 5 / 333000, chem = 0.05, lab = 90000 / 333000, maint = 1800000 * 0.02 / 333000;
  const tot = cap + elec + memb + chem + lab + maint;
  return { cap, elec, memb, chem, lab, maint, tot };
}
function fmt(n, d = 1) { return n === Infinity ? '—' : n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }); }
function draw(canvasId, xs, series, current) {
  const c = document.getElementById(canvasId); if (!c) return;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height; ctx.clearRect(0, 0, W, H);
  const allY = series.flatMap(s => s.y); let ymin = Math.min(...allY), ymax = Math.max(...allY);
  if (current) { ymin = Math.min(ymin, current.y); ymax = Math.max(ymax, current.y); }
  if (ymax - ymin < 1e-9) { ymax = ymin + 1; } ymin = Math.min(0, ymin);
  const y0 = H - 28, y1 = 12, x0 = 52, x1 = W - 12;
  const xPos = x => x0 + (x - xs[0]) / (xs[xs.length - 1] - xs[0]) * (x1 - x0);
  const yPos = y => y0 - (y - ymin) / (ymax - ymin) * (y0 - y1);
  ctx.strokeStyle = '#dbe4ea'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
  ctx.fillStyle = '#51606e'; ctx.font = '12px sans-serif';
  ctx.fillText(fmt(ymax, 1), 4, y1 + 4); ctx.fillText(fmt(ymin, 1), 4, y0);
  series.forEach((s, si) => {
    ctx.strokeStyle = si === 0 ? '#0b6fa4' : '#c0392b'; ctx.lineWidth = 2; ctx.beginPath();
    s.y.forEach((y, i) => { const x = xPos(xs[i]), yy = yPos(y); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); });
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle; ctx.fillText(s.label, x0 + 8 + si * 150, 16);
  });
  // Current operating point: moving any slider moves this dot, even the
  // slider for the variable on the x-axis (whose curve alone would not move).
  if (current && current.x >= xs[0] && current.x <= xs[xs.length - 1]) {
    const px = xPos(current.x), py = yPos(current.y);
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#137333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px, y0); ctx.lineTo(px, py); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#137333'; ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = '#51606e'; ctx.fillText(String(xs[0]), x0, y0 + 16); ctx.fillText(String(xs[xs.length - 1]), x1 - 40, y0 + 16);
}
