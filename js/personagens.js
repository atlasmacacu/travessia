/* =====================================================================
   Personagens animados da Travessia de Macacu
   Redesenhados a partir das mascotes do Atlas Macacu (p. 52):
   Lontrilha e os super-heróis geológicos (Litosfera, Hidrosfera,
   Pirosfera e Atmosfera). Desenho em vetor, origem nos pés (0,0),
   altura aproximada de 100 unidades.
   estado: "corre" | "pulo" | "abaixado" | "parado" | "voo"
   ===================================================================== */

function piscando(t, fase = 0) { return ((t + fase) % 3.4) < 0.12; }
function olho(ctx, x, y, r, t, olhar = 0.25, fase = 0, cor = "#1d1d1b") {
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1; ctx.stroke();
  if (piscando(t, fase)) { ctx.strokeStyle = cor; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke(); return; }
  ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x + r * olhar, y + r * 0.1, r * 0.55, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + r * olhar + r * 0.2, y - r * 0.2, r * 0.18, 0, 7); ctx.fill();
}
function membro(ctx, x1, y1, x2, y2, larg, cor, joelho = 0) {
  ctx.strokeStyle = cor; ctx.lineWidth = larg; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1);
  if (joelho) ctx.quadraticCurveTo((x1 + x2) / 2 + joelho, (y1 + y2) / 2, x2, y2); else ctx.lineTo(x2, y2);
  ctx.stroke();
}
function ciclo(t, estado, vel = 14) {
  if (estado === "pulo") return { a: 0.9, b: -0.5, bob: 0 };
  if (estado === "parado") { const s = Math.sin(t * 2) * 0.05; return { a: s, b: -s, bob: Math.sin(t * 2) * 1 }; }
  const p = t * vel;
  return { a: Math.sin(p) * 0.75, b: Math.sin(p + Math.PI) * 0.75, bob: -Math.abs(Math.sin(p)) * 4 };
}
function perna(ctx, hx, hy, ang, comp, larg, cor, pe) {
  const kx = hx + Math.sin(ang) * comp * 0.5, ky = hy + Math.cos(ang) * comp * 0.5;
  const fx = kx + Math.sin(ang * 0.3) * comp * 0.5, fy = Math.min(0, ky + comp * 0.5);
  membro(ctx, hx, hy, kx, ky, larg, cor); membro(ctx, kx, ky, fx, fy, larg * 0.9, cor);
  ctx.fillStyle = pe || cor; ctx.beginPath(); ctx.ellipse(fx + 4, fy - 1, larg * 0.9, larg * 0.5, 0, 0, 7); ctx.fill();
}

/* ---------- Lontrilha: lontra exploradora com boina, mochila e cajado ---------- */
function lontrilha(ctx, t, estado) {
  const c = ciclo(t, estado, 15);
  ctx.save(); ctx.translate(0, c.bob);
  const marrom = "#5b2f1c", escuro = "#3d1d10", creme = "#e9cfa6";
  // cauda balançando
  ctx.strokeStyle = marrom; ctx.lineCap = "round";
  const cw = Math.sin(t * 6) * 6;
  ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-12, -30); ctx.quadraticCurveTo(-34, -18 + cw, -52, -6 + cw * 1.4); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-44, -10 + cw * 1.2); ctx.lineTo(-60, -2 + cw * 1.6); ctx.stroke();
  // perna de trás
  perna(ctx, -4, -30, c.b, 32, 9, escuro, escuro);
  // mochila
  ctx.fillStyle = "#1f1f1f"; ctx.beginPath(); ctx.roundRect(-30, -78, 20, 32, 7); ctx.fill();
  ctx.fillStyle = "#3a3a3a"; ctx.fillRect(-28, -64, 16, 5);
  ctx.fillStyle = "#e9e2cf"; ctx.fillRect(-24, -52, 10, 3);
  // corpo
  const g = ctx.createLinearGradient(-18, -90, 20, -20);
  g.addColorStop(0, "#7a4127"); g.addColorStop(1, marrom);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(2, -52, 17, 30, 0.18, 0, 7); ctx.fill();
  ctx.fillStyle = creme; ctx.beginPath(); ctx.ellipse(9, -50, 9, 21, 0.18, 0, 7); ctx.fill();
  // alça da mochila
  ctx.strokeStyle = "#1f1f1f"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-12, -76); ctx.quadraticCurveTo(4, -70, 10, -56); ctx.stroke();
  // perna da frente
  perna(ctx, 6, -28, c.a, 32, 9.5, marrom, escuro);
  // braço com cajado
  const ba = estado === "pulo" ? -1.2 : c.b * 0.6;
  const hx = 14 + Math.sin(ba) * 16, hy = -64 + Math.cos(ba) * 16;
  membro(ctx, 8, -68, hx, hy, 7, marrom);
  ctx.strokeStyle = "#c9a46a"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(hx + 2, hy - 18); ctx.lineTo(hx - 2, hy + 44); ctx.stroke();
  ctx.fillStyle = "#8a6a3a"; ctx.beginPath(); ctx.arc(hx + 2, hy - 19, 3, 0, 7); ctx.fill();
  // cabeça
  const hb = Math.sin(t * 15) * (estado === "corre" ? 1.2 : 0);
  ctx.save(); ctx.translate(12, -88 + hb);
  ctx.fillStyle = marrom; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12, 3, 11, 7.5, 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = creme; ctx.beginPath(); ctx.ellipse(13, 6, 8, 4.5, 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(22, 1, 4, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = marrom; ctx.beginPath(); ctx.arc(-8, -9, 4.5, 0, 7); ctx.fill();
  olho(ctx, 5, -3, 4, t, 0.4);
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 0.9;
  for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(17, 5 + k * 2); ctx.lineTo(30, 3 + k * 4); ctx.stroke(); }
  // boina
  ctx.fillStyle = "#151515"; ctx.beginPath(); ctx.ellipse(-1, -11, 16, 6, -0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-1, -13, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#333"; ctx.fillRect(-2, -24, 3, 4);
  ctx.restore();
  ctx.restore();
}

/* ---------- Litosfera: rocha rachada com braços e pernas finos ---------- */
const RACHAS = [[-18, -84, -6, -76, -12, -64], [4, -88, 10, -74, 2, -62, 12, -52], [-20, -58, -8, -50, -14, -40], [16, -70, 8, -60], [-2, -46, 8, -38, 18, -44], [-14, -74, -2, -70]];
function litosfera(ctx, t, estado) {
  const c = ciclo(t, estado, 13);
  ctx.save(); ctx.translate(0, c.bob);
  const pele = "#9c6b44", membroCor = "#8a5733";
  perna(ctx, -8, -34, c.b, 34, 5, membroCor, "#7a4a2a");
  // braço de trás
  const ab = estado === "pulo" ? -2.2 : c.a * 0.8 - 0.4;
  membro(ctx, -22, -64, -22 + Math.sin(ab) * -24, -64 + Math.cos(ab) * 22, 4.5, membroCor, -6);
  // corpo de rocha
  const g = ctx.createLinearGradient(-26, -96, 26, -32);
  g.addColorStop(0, "#c08a5c"); g.addColorStop(0.6, pele); g.addColorStop(1, "#7a5032");
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-26, -96, 52, 62, 16); ctx.fill();
  ctx.strokeStyle = "#6a4128"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(80,45,25,.75)"; ctx.lineWidth = 1.4;
  for (const r of RACHAS) { ctx.beginPath(); ctx.moveTo(r[0], r[1]); for (let k = 2; k < r.length; k += 2) ctx.lineTo(r[k], r[k + 1]); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.ellipse(-12, -86, 9, 4, -0.4, 0, 7); ctx.fill();
  // rosto
  olho(ctx, -8, -74, 5, t, 0.35, 1.1); olho(ctx, 8, -74, 5, t, 0.35, 1.1);
  ctx.strokeStyle = "#4a2a18"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-13, -83); ctx.lineTo(-4, -82); ctx.moveTo(4, -82); ctx.lineTo(13, -83); ctx.stroke();
  ctx.beginPath(); ctx.arc(1, -62, 7, 0.2, Math.PI - 0.2); ctx.stroke();
  perna(ctx, 8, -34, c.a, 34, 5, membroCor, "#7a4a2a");
  // braço da frente com mão aberta
  const af = estado === "pulo" ? -2.4 : c.b * 0.8 + 0.4;
  const mx = 24 + Math.sin(af) * 22, my = -64 + Math.cos(af) * 22;
  membro(ctx, 22, -64, mx, my, 4.5, membroCor, 6);
  ctx.lineWidth = 2.2; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 6, my + k * 4 + 2); ctx.stroke(); }
  ctx.restore();
}

/* ---------- Hidrosfera: gota-d'água com laço rosa e lágrimas ---------- */
function hidrosfera(ctx, t, estado) {
  const c = ciclo(t, estado, 15);
  const wob = 1 + Math.sin(t * 10) * 0.035;
  ctx.save(); ctx.translate(0, c.bob);
  // perninhas de gota
  ctx.fillStyle = "#4aa8e6";
  for (const [x, a] of [[-8, c.b], [8, c.a]]) {
    const fx = x + Math.sin(a) * 9;
    ctx.beginPath(); ctx.moveTo(x - 5, -30); ctx.quadraticCurveTo(fx - 6, -10, fx, 0); ctx.quadraticCurveTo(fx + 6, -10, x + 5, -30); ctx.fill();
  }
  ctx.save(); ctx.scale(wob, 2 - wob);
  const g = ctx.createRadialGradient(-8, -64, 4, 0, -50, 40);
  g.addColorStop(0, "#e8f8ff"); g.addColorStop(0.45, "#7cc7f2"); g.addColorStop(1, "#1f78c4");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, -102);
  ctx.bezierCurveTo(8, -86, 30, -70, 30, -50); ctx.arc(0, -50, 30, 0, Math.PI); ctx.bezierCurveTo(-30, -70, -8, -86, 0, -102); ctx.fill();
  ctx.strokeStyle = "rgba(20,80,140,.55)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.ellipse(-14, -66, 5, 10, 0.4, 0, 7); ctx.fill();
  ctx.restore();
  // laço rosa
  ctx.fillStyle = "#f07ab0";
  ctx.beginPath(); ctx.moveTo(-4, -92); ctx.lineTo(-18, -100); ctx.lineTo(-17, -86); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-4, -92); ctx.lineTo(8, -102); ctx.lineTo(9, -88); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d44f8f"; ctx.beginPath(); ctx.arc(-4, -93, 3.5, 0, 7); ctx.fill();
  // rosto chorão
  olho(ctx, -8, -58, 5, t, 0.2, 0.6, "#123a63"); olho(ctx, 9, -58, 5, t, 0.2, 0.6, "#123a63");
  ctx.strokeStyle = "#123a63"; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-14, -67); ctx.lineTo(-4, -70); ctx.moveTo(4, -70); ctx.lineTo(14, -67); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -40); ctx.quadraticCurveTo(1, -47, 8, -40); ctx.stroke();
  // lágrimas caindo
  ctx.fillStyle = "#bfe9ff";
  for (const [x, f] of [[-12, 0], [13, 0.5]]) {
    const k = (t * 1.3 + f) % 1, y = -52 + k * 22;
    ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(x, y, 2.4, 3.6, 0, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // bracinhos
  const ab = estado === "pulo" ? -2 : c.a * 0.6;
  membro(ctx, 26, -56, 26 + Math.sin(ab + 0.6) * 14, -56 + Math.cos(ab + 0.6) * 14, 5, "#4aa8e6");
  membro(ctx, -26, -56, -26 - Math.sin(ab + 0.6) * 14, -56 + Math.cos(ab + 0.6) * 14, 5, "#3d95d6");
  ctx.restore();
}

/* ---------- Pirosfera: bola de fogo zangada com chamas tremulando ---------- */
function pirosfera(ctx, t, estado) {
  const c = ciclo(t, estado, 16);
  ctx.save(); ctx.translate(0, c.bob * 1.4);
  // pezinhos de chama
  ctx.fillStyle = "#f28a1c";
  for (const [x, a] of [[-9, c.b], [9, c.a]]) { const fx = x + Math.sin(a) * 8; ctx.beginPath(); ctx.ellipse(fx, -4, 7, 4, 0, 0, 7); ctx.fill(); membro(ctx, x, -34, fx, -6, 5, "#f28a1c"); }
  // halo de chamas
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, L = 34 + Math.sin(t * 18 + i * 1.7) * 6 + (i % 2) * 5;
    ctx.fillStyle = i % 2 ? "#ffd23f" : "#ff9f1c";
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.2) * 24, -60 + Math.sin(a - 0.2) * 24);
    ctx.lineTo(Math.cos(a) * L - (a > Math.PI ? 0 : 0), -60 + Math.sin(a) * L - Math.abs(Math.cos(a)) * 3);
    ctx.lineTo(Math.cos(a + 0.2) * 24, -60 + Math.sin(a + 0.2) * 24); ctx.fill();
  }
  const g = ctx.createRadialGradient(-6, -68, 4, 0, -60, 28);
  g.addColorStop(0, "#fff3a8"); g.addColorStop(0.5, "#ffc53a"); g.addColorStop(1, "#f07a12");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -60, 27, 0, 7); ctx.fill();
  // braço de chama
  const ab = estado === "pulo" ? -1.6 : -0.3 + Math.sin(t * 8) * 0.2;
  ctx.strokeStyle = "#ffb627"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(24, -62);
  for (let k = 1; k <= 6; k++) ctx.lineTo(24 + k * 6 * Math.cos(ab), -62 + k * 6 * Math.sin(ab) + Math.sin(t * 20 + k) * 2.5);
  ctx.stroke();
  // rosto zangado
  ctx.fillStyle = "#e8432c"; ctx.beginPath(); ctx.ellipse(-14, -52, 6, 4, 0, 0, 7); ctx.ellipse(14, -52, 6, 4, 0, 0, 7); ctx.fill();
  olho(ctx, -9, -64, 5, t, 0.3, 2.1, "#5a1a08"); olho(ctx, 9, -64, 5, t, 0.3, 2.1, "#5a1a08");
  ctx.strokeStyle = "#5a1a08"; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-16, -76); ctx.lineTo(-4, -70); ctx.moveTo(4, -70); ctx.lineTo(16, -76); ctx.stroke();
  ctx.fillStyle = "#7a1a08"; ctx.beginPath(); ctx.ellipse(1, -47, 8, 5, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#ff6f6f"; ctx.beginPath(); ctx.ellipse(3, -45, 4, 3, 0, 0, Math.PI); ctx.fill();
  // fagulhas
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.9 + i * 0.25) % 1;
    ctx.globalAlpha = 1 - k; ctx.fillStyle = i % 2 ? "#ffd23f" : "#ff7b1c";
    ctx.beginPath(); ctx.arc(-20 + i * 12 - k * 18, -92 - k * 30, 2.5 - k * 1.5, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* ---------- Atmosfera: nuvem grandona, braços cruzados, flutuando ---------- */
function atmosfera(ctx, t, estado) {
  const flut = Math.sin(t * 3) * 4 - (estado === "voo" ? 0 : 6);
  ctx.save(); ctx.translate(0, flut);
  // rajadas de vento atrás
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t * 1.6 + i / 3) % 1, x = -40 - k * 40, y = -70 + i * 18;
    ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 16, y);
    ctx.arc(x - 16, y - 5, 5, Math.PI / 2, Math.PI * 1.6); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(-10, -78, 6, 0, -55, 48);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#eef1f4"); g.addColorStop(1, "#b9c2cc");
  ctx.fillStyle = g;
  const puf = [[0, -62, 30], [-22, -50, 20], [22, -50, 20], [-16, -78, 18], [16, -80, 17], [0, -90, 16], [-24, -24, 13], [24, -24, 13], [0, -30, 22]];
  ctx.beginPath(); for (const [x, y, r] of puf) { ctx.moveTo(x + r, y); ctx.arc(x, y, r + Math.sin(t * 4 + x) * 0.8, 0, 7); } ctx.fill();
  ctx.strokeStyle = "rgba(120,135,150,.5)"; ctx.lineWidth = 1.4; ctx.stroke();
  // cachinho no topo
  ctx.strokeStyle = "#a8b2bd"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -106, 5, 0.3, Math.PI * 1.7); ctx.stroke();
  // rosto emburrado
  olho(ctx, -9, -78, 4, t, 0.15, 1.7, "#3a4654"); olho(ctx, 9, -78, 4, t, 0.15, 1.7, "#3a4654");
  ctx.strokeStyle = "#3a4654"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-14, -86); ctx.lineTo(-4, -85); ctx.moveTo(4, -85); ctx.lineTo(14, -86); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -66); ctx.lineTo(7, -67); ctx.stroke();
  ctx.fillStyle = "rgba(240,150,160,.45)"; ctx.beginPath(); ctx.arc(-17, -69, 4, 0, 7); ctx.arc(17, -69, 4, 0, 7); ctx.fill();
  // braços cruzados na barriga
  ctx.strokeStyle = "#a8b2bd"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-26, -48); ctx.quadraticCurveTo(-4, -36, 14, -48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -44); ctx.quadraticCurveTo(4, -34, -12, -44); ctx.stroke();
  ctx.restore();
}

const DESENHOS = { lontrilha, litosfera, hidrosfera, pirosfera, atmosfera };
export function desenharPersonagem(ctx, id, t, estado = "corre") {
  (DESENHOS[id] || lontrilha)(ctx, t, estado);
}
// rastro de partículas de cada personagem enquanto corre
export const RASTRO = {
  lontrilha: { cor: ["#c9b18a"], vy: [-80, -20], g: 0 },
  litosfera: { cor: ["#8a6a4a", "#a88660", "#6e4a2e"], vy: [-160, -60], g: 900 },
  hidrosfera: { cor: ["#7cc7f2", "#bfe9ff"], vy: [-180, -60], g: 900 },
  pirosfera: { cor: ["#ffd23f", "#ff9f1c", "#ff6a1c"], vy: [-120, -40], g: -60 },
  atmosfera: { cor: ["rgba(255,255,255,.9)", "#e6edf3"], vy: [-30, 10], g: 0 }
};
