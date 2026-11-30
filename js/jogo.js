import { salvar, listar, online } from "./ranking.js";
import { desenharPersonagem, RASTRO } from "./personagens.js?v=1";

/* =====================================================================
   TRAVESSIA DE MACACU – jogo de corrida pelo município (Atlas Macacu)
   ===================================================================== */
const CFG = window.JOGO_CONFIG || {};
const FASES = window.FASES || [];
const EXTRAS = window.FASES_EXTRAS || {};
const BASE = FASES.length;            // 7 fases do percurso + 1 fase extra do personagem
const TOTAL = BASE + 1;
function montarPercurso() { FASES.length = BASE; if (EXTRAS[personagem.id]) FASES.push(EXTRAS[personagem.id]); }
const PERS = window.PERSONAGENS || [];
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const W = 960, H = 540, CHAO = 438, PX = 210;
const LEN = CFG.comprimentoFase || 14000;
const DIFS = {
  facil: { vidas: 5, vel: 0.86, gap: 1.3, mult: 1, nome: "Fácil" },
  normal: { vidas: 4, vel: 1, gap: 1.05, mult: 1.2, nome: "Normal" },
  dificil: { vidas: 3, vel: 1.15, gap: 0.9, mult: 1.5, nome: "Difícil" }
};
const params = new URLSearchParams(location.search);
const TESTE = params.has("fase");               // ?fase=N começa direto numa fase (não vai para o ranking)

/* ---------- utilidades ---------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function semente(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const fmtTempo = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ---------- imagens ---------- */
const IMGS = {};
function carregarImg(src) {
  if (IMGS[src]) return IMGS[src];
  const i = new Image(); i.src = src; IMGS[src] = i; return i;
}

/* ---------- som (sintetizado, sem arquivos) ---------- */
let AC = null, mudo = false;
try { mudo = localStorage.getItem("travessia_mudo") === "1"; } catch {}
function som(tipo) {
  if (mudo) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.connect(g); g.connect(AC.destination);
    const S = {
      pulo: ["square", 300, 620, 0.12, 0.06], pulo2: ["square", 420, 820, 0.12, 0.05],
      item: ["triangle", 880, 1320, 0.09, 0.08], carta: ["sine", 660, 1320, 0.35, 0.12],
      dano: ["sawtooth", 220, 70, 0.35, 0.1], certo: ["triangle", 520, 1040, 0.4, 0.1],
      errado: ["sawtooth", 200, 120, 0.4, 0.08], fase: ["triangle", 392, 784, 0.5, 0.1],
      pedra: ["sawtooth", 110, 45, 0.3, 0.09]
    }[tipo];
    if (!S) return;
    o.type = S[0]; o.frequency.setValueAtTime(S[1], t); o.frequency.exponentialRampToValueAtTime(S[2], t + S[3]);
    g.gain.setValueAtTime(S[4], t); g.gain.exponentialRampToValueAtTime(0.0001, t + S[3]);
    o.start(t); o.stop(t + S[3] + 0.02);
    if (tipo === "carta" || tipo === "certo") {
      const o2 = AC.createOscillator(), g2 = AC.createGain(); o2.connect(g2); g2.connect(AC.destination);
      o2.type = "sine"; o2.frequency.setValueAtTime(S[2] * 1.5, t + 0.12);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.setValueAtTime(0.08, t + 0.12); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o2.start(t); o2.stop(t + 0.55);
    }
  } catch {}
}

/* ---------- canvas ---------- */
const cv = $("tela"), ctx = cv.getContext("2d");
let escala = 1;
function ajustar() {
  const p = $("palco"), r = p.getBoundingClientRect();
  escala = Math.min(r.width / W, r.height / H);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.width = W * escala + "px"; cv.style.height = H * escala + "px";
  cv.width = Math.round(W * escala * dpr); cv.height = Math.round(H * escala * dpr);
  ctx.setTransform(escala * dpr, 0, 0, escala * dpr, 0, 0);
}
window.addEventListener("resize", ajustar);

/* =====================================================================
   ESTADO
   ===================================================================== */
let G = null;            // partida
let modo = "menu";       // menu | intro | correndo | pergunta | pausa | fim
let personagem = PERS[0], dif = "normal";

function novaPartida(faseInicial = 0) {
  const D = DIFS[dif];
  montarPercurso();
  G = {
    fase: faseInicial, vidas: D.vidas, maxVidas: D.vidas + 1, pontos: 0, tempo: 0,
    cartas: FASES.map(() => [false, false, false]), fasesFeitas: 0, acertos: 0, acabou: false
  };
  iniciarFase();
}

function iniciarFase() {
  const F = FASES[G.fase], D = DIFS[dif];
  Object.assign(G, {
    dist: 0, vel: (330 + G.fase * 16) * D.vel, t: 0,
    obs: [], itens: [], buracos: [], parts: [], textos: [], shake: 0,
    p: { y: CHAO, vy: 0, chao: true, pulos: 0, abaixado: false, abaixoT: 0, inv: 1.2, caindo: false, ang: 0 },
    concluida: false, fimT: 0
  });
  gerarFase(F, D);
  // tela de apresentação
  $("in-num").textContent = F.extra ? `Fase extra · ${G.fase + 1} de ${FASES.length}` : `Fase ${G.fase + 1} de ${FASES.length}`;
  $("in-sub").textContent = F.subtitulo;
  $("in-tit").textContent = F.nome;
  $("in-txt").textContent = F.intro;
  $("in-foto").src = F.foto; $("in-foto").alt = F.legenda;
  $("in-leg").textContent = F.legenda;
  mostrarSobre("ov-intro"); modo = "intro";
}

/* ---------- geração do percurso de cada fase ---------- */
const TIPOS = {
  trator:     { w: 112, h: 74, tipo: "chao" },
  carroca:    { w: 96, h: 58, tipo: "chao" },
  agrotoxico: { w: 120, h: 70, tipo: "ar", alt: 62 },
  brejo:      { w: 150, tipo: "buraco" },
  vagao:      { w: 150, h: 84, tipo: "chao" },
  dormentes:  { w: 64, h: 34, tipo: "chao" },
  cancela:    { w: 26, h: 30, tipo: "ar", alt: 60, barra: true },
  carro:      { w: 124, h: 56, tipo: "chao", vx: 110 },
  bicicleta:  { w: 64, h: 54, tipo: "chao", vx: 170 },
  moto:       { w: 84, h: 54, tipo: "chao", vx: 150 },
  quebramola: { w: 74, h: 20, tipo: "chao" },
  buraco:     { w: 96, tipo: "buraco" },
  tronco:     { w: 116, h: 32, tipo: "chao", vx: 40 },
  pedra:      { w: 72, h: 46, tipo: "chao" },
  galho:      { w: 140, h: 40, tipo: "ar", alt: 62 },
  palete:     { w: 74, h: 52, tipo: "chao" },
  galoes:     { w: 66, h: 62, tipo: "chao" },
  caminhao:   { w: 186, h: 86, tipo: "chao" },
  empilhadeira: { w: 92, h: 78, tipo: "chao", vx: 50 },
  placa:      { w: 28, h: 30, tipo: "ar", alt: 60, barra: true },
  riacho:     { w: 124, tipo: "buraco" },
  rolante:    { w: 56, h: 56, tipo: "chao", vx: 230, rola: true },
  enxurrada:  { w: 140, h: 42, tipo: "chao", vx: 90 },
  fenda:      { w: 112, tipo: "buraco" },
  rocha:      { w: 82, h: 66, tipo: "chao" },
  // fases extras
  raiz:       { w: 92, h: 28, tipo: "chao" },
  poco:       { w: 130, tipo: "buraco" },
  matacao:    { w: 74, h: 66, tipo: "chao", cai: true },
  lixo:       { w: 86, h: 42, tipo: "chao", vx: 30 },
  onda:       { w: 150, h: 46, tipo: "chao", vx: 120 },
  magma:      { w: 120, tipo: "buraco" },
  jato:       { w: 54, h: 175, tipo: "chao", periodo: 2.4, dur: 0.9 }
};
function tiposDaFase(id, frac) {
  switch (id) {
    case "lavouras": return ["trator", "carroca", "carroca", "agrotoxico", "brejo", "trator"];
    case "ferrovia": return frac < 0.5 ? ["vagao", "dormentes", "cancela", "vagao", "dormentes"] : ["carro", "bicicleta", "bicicleta", "carro", "buraco"];
    case "japuiba": return ["moto", "quebramola", "buraco", "carroca", "moto"];
    case "rio": return ["tronco", "pedra", "galho", "tronco", "pedra"];
    case "industria": return frac < 0.5 ? ["caminhao", "empilhadeira", "placa", "palete", "galoes"] : ["galoes", "galoes", "palete", "empilhadeira", "placa"];
    case "cachoeiras": return frac < 0.38 ? ["carro", "carro", "placa", "buraco"] : ["pedra", "riacho", "tronco", "galho", "riacho"];
    case "serra": return ["rolante", "enxurrada", "galho", "rocha", "fenda", "rolante"];
    case "x_lontrilha": return ["raiz", "pedra", "poco", "galho", "raiz", "poco", "rocha"];
    case "x_litosfera": return ["matacao", "fenda", "rocha", "matacao", "rolante", "fenda"];
    case "x_hidrosfera": return ["tronco", "lixo", "onda", "galho", "lixo", "pedra"];
    case "x_pirosfera": return ["jato", "magma", "rocha", "jato", "magma", "pedra"];
  }
  return ["pedra"];
}
function gerarFase(F, D) {
  if (F.voo) return gerarVoo(F, D);
  const cartasX = [0.22, 0.52, 0.8].map(f => f * LEN);
  let x = 900;
  while (x < LEN - 500) {
    // não coloca obstáculo perto das cartas
    if (cartasX.some(c => Math.abs(c - x) < 260)) { x += 260; continue; }
    const frac = x / LEN;
    let nome = pick(tiposDaFase(F.id, frac));
    if (F.rio && TIPOS[nome].tipo === "buraco") nome = "pedra";
    const T = TIPOS[nome];
    if (T.tipo === "buraco") {
      const w = T.w + rnd(-10, 20) + G.fase * 3;
      G.buracos.push({ x, w, nome });
      // itens sobre o buraco
      for (let i = 0; i < 3; i++) G.itens.push({ x: x + w * (i + 1) / 4, y: CHAO - 95 - Math.sin((i + 1) / 4 * Math.PI) * 50, pego: false });
      x += w;
    } else {
      const o = { nome, x, w: T.w, h: T.h, tipo: T.tipo, vx: T.vx || 0, rola: T.rola, barra: T.barra, ang: 0, seed: Math.random(), periodo: T.periodo, dur: T.dur };
      o.y = T.tipo === "ar" ? CHAO - T.alt - T.h : CHAO - T.h;
      if (T.cai) { o.cai = true; o.alvo = o.y; o.y = -160; o.vy = 0; }
      G.obs.push(o);
      // itens: em arco por cima (obstáculo no chão) ou no chão (obstáculo alto)
      if (T.tipo === "chao" && Math.random() < 0.6 && !T.vx)
        for (let i = 0; i < 4; i++) G.itens.push({ x: x - 40 + i * (T.w + 80) / 3, y: CHAO - T.h - 50 - Math.sin(i / 3 * Math.PI) * 45, pego: false });
      if (T.tipo === "ar")
        for (let i = 0; i < 3; i++) G.itens.push({ x: x + i * 50, y: CHAO - 26, pego: false });
      x += T.w;
    }
    // espaço até o próximo (proporcional à velocidade: tempo de reação)
    const vel = G.vel * (1 + frac * 0.15);
    let gap = vel * rnd(0.95, 1.75) * D.gap * (1.25 - G.fase * 0.04) + (T.vx ? T.vx * 1.3 : 0);
    if (Math.random() < 0.3) {
      const n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) G.itens.push({ x: x + gap * 0.25 + i * 44, y: CHAO - 30, pego: false });
    }
    x += gap;
  }
  G.cartasObj = cartasX.map((cx, i) => ({ x: cx, y: CHAO - 150, i, pego: false }));
}
/* fase extra da Atmosfera: voo entre nuvens de tempestade, raios e fumaça poluente */
const TETO = 150;   // altura mínima dos pés do personagem no voo
function gerarVoo(F, D) {
  const cartasX = [0.22, 0.52, 0.8].map(f => f * LEN);
  let x = 900;
  const vao = { facil: 250, normal: 225, dificil: 205 }[dif] || 225;
  while (x < LEN - 500) {
    if (cartasX.some(c => Math.abs(c - x) < 300)) { x += 300; continue; }
    const frac = x / LEN, w = 104;
    if (Math.random() < 0.32) {
      // raio: nuvem no alto que solta raios de tempos em tempos
      const alcance = rnd(CHAO - 230, CHAO - 150);
      G.obs.push({ nome: "raio", x, w: 70, y: 44, h: alcance - 44, tipo: "voo", periodo: 2.1, dur: 0.65, seed: Math.random(), ang: 0, vx: 0 });
      for (let i = 0; i < 3; i++) G.itens.push({ x: x + i * 36, y: CHAO - 40, pego: false });
      x += 70;
    } else {
      // passagem: nuvem de tempestade em cima, fumaça poluente embaixo
      const c = rnd(TETO + 10, CHAO - 70);
      const topo = c - vao / 2 - 40, base = c + vao / 2 - 40;
      if (topo > 50) G.obs.push({ nome: "tempestade", x, w, y: 44, h: topo - 44, tipo: "voo", seed: Math.random(), ang: 0, vx: 0 });
      if (base < CHAO - 30) G.obs.push({ nome: "fumaca", x, w, y: base, h: CHAO - base, tipo: "voo", seed: Math.random(), ang: 0, vx: 0 });
      for (let i = 0; i < 3; i++) G.itens.push({ x: x + 10 + i * 42, y: c - 48, pego: false });
      x += w;
    }
    x += G.vel * (1 + frac * 0.15) * rnd(1.0, 1.6) * D.gap;
  }
  G.cartasObj = cartasX.map((cx, i) => ({ x: cx, y: CHAO - 150 - (i % 2) * 90, i, pego: false }));
}

/* =====================================================================
   CONTROLES
   ===================================================================== */
function pular() {
  if (modo !== "correndo" || !G) return;
  const p = G.p;
  if (p.caindo) return;
  if (FASES[G.fase].voo) {
    p.vy = -560; p.chao = false; som("pulo2");
    for (let i = 0; i < 5; i++) G.parts.push({ x: PX - 10, y: p.y - 10, vx: rnd(-200, -60), vy: rnd(40, 140), v: 0.4, cor: "rgba(255,255,255,.9)", r: rnd(2, 4) });
    return;
  }
  if (p.chao) { p.vy = -930; p.chao = false; p.pulos = 1; som("pulo"); poeira(PX, CHAO, 6); }
  else if (p.pulos < 2) { p.vy = -800; p.pulos = 2; som("pulo2"); for (let i = 0; i < 8; i++) G.parts.push({ x: PX, y: p.y - 20, vx: rnd(-120, 120), vy: rnd(40, 160), v: 0.4, cor: "#ffffff", r: rnd(2, 4) }); }
}
let segurandoBaixo = false;
function abaixar(on) {
  segurandoBaixo = on;
  if (!G || modo !== "correndo") return;
  if (on && FASES[G.fase].voo) { G.p.vy = Math.max(G.p.vy, 520); return; }
  if (on) { G.p.abaixoT = 0.65; if (!G.p.chao) G.p.vy = Math.max(G.p.vy, 900); }
}
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  const k = e.key;
  if (modo === "carta") { e.preventDefault(); if (!e.repeat) fecharCarta(); return; }
  if ([" ", "ArrowUp", "ArrowDown"].includes(k) && modo === "correndo") e.preventDefault();
  if (k === " " || k === "ArrowUp" || k === "w" || k === "W") { if (!e.repeat) pular(); }
  else if (k === "ArrowDown" || k === "s" || k === "S") abaixar(true);
  else if (k === "p" || k === "P" || k === "Escape") alternarPausa();
  else if (k === "m" || k === "M") alternarSom();
  else if (k === "Enter" && modo === "intro") comecarCorrida();
});
document.addEventListener("keyup", e => { if (["ArrowDown", "s", "S"].includes(e.key)) abaixar(false); });
// toque: tocar na tela pula; deslizar para baixo abaixa
let toqueY = null;
cv.addEventListener("pointerdown", e => { toqueY = e.clientY; if (e.pointerType === "mouse") pular(); });
cv.addEventListener("pointerup", e => {
  if (modo !== "correndo") { toqueY = null; return; }
  if (e.pointerType !== "mouse") { if (toqueY !== null && e.clientY - toqueY > 40) abaixar(true), setTimeout(() => abaixar(false), 60); else pular(); }
  toqueY = null;
});
$("t-cima").addEventListener("pointerdown", e => { e.preventDefault(); pular(); });
$("t-baixo").addEventListener("pointerdown", e => { e.preventDefault(); abaixar(true); });
["pointerup", "pointerleave", "pointercancel"].forEach(ev => $("t-baixo").addEventListener(ev, () => abaixar(false)));

function alternarSom() { mudo = !mudo; $("btn-som").textContent = mudo ? "🔇" : "🔊"; try { localStorage.setItem("travessia_mudo", mudo ? "1" : "0"); } catch {} }
$("btn-som").onclick = alternarSom; $("btn-som").textContent = mudo ? "🔇" : "🔊";
function alternarPausa() {
  if (modo === "correndo") { modo = "pausa"; mostrarSobre("ov-pausa"); }
  else if (modo === "pausa") { esconderSobre(); modo = "correndo"; ultimo = performance.now(); }
}
$("btn-pausa").onclick = alternarPausa;
$("btn-continuar").onclick = alternarPausa;
$("btn-sair").onclick = () => { esconderSobre(); modo = "menu"; mostrarTela("tela-inicio"); };
document.addEventListener("visibilitychange", () => { if (document.hidden && modo === "correndo") alternarPausa(); });
// as cartas já não somem sozinhas; o aviso de continuar fica na própria carta

function mostrarSobre(id) { ["ov-intro", "ov-pergunta", "ov-pausa"].forEach(o => $(o).classList.toggle("oculto", o !== id)); }
function esconderSobre() { ["ov-intro", "ov-pergunta", "ov-pausa"].forEach(o => $(o).classList.add("oculto")); }
function comecarCorrida() { esconderSobre(); modo = "correndo"; ultimo = performance.now(); }
$("btn-correr").onclick = comecarCorrida;

/* =====================================================================
   ATUALIZAÇÃO
   ===================================================================== */
const ALT_PERS = 96, LARG_PERS = 52;
function caixaJogador() {
  const p = G.p, baixo = p.abaixoT > 0 && p.chao;
  const h = baixo ? 46 : ALT_PERS - 12;
  return { x: PX - LARG_PERS / 2 + 6, y: p.y - h, w: LARG_PERS - 12, h: h - 4 };
}
function bate(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function sobreBuraco(xMundo) { return G.buracos.find(b => xMundo > b.x + 14 && xMundo < b.x + b.w - 14); }

function dano(motivo) {
  const p = G.p;
  if (p.inv > 0) return;
  G.vidas--; p.inv = 1.7; G.shake = 14; som("dano");
  G.textos.push({ x: PX, y: p.y - 110, txt: "−1 vida", cor: "#c8413b", v: 1.2 });
  for (let i = 0; i < 16; i++) G.parts.push({ x: PX, y: p.y - 40, vx: rnd(-260, 260), vy: rnd(-380, -60), v: 0.7, cor: pick(["#e0782f", "#c8413b", "#ffd166"]), r: rnd(3, 6), g: 900 });
  if (G.vidas <= 0) fimDeJogo(false);
}
function poeira(x, y, n) { for (let i = 0; i < n; i++) G.parts.push({ x: x + rnd(-14, 4), y: y - 2, vx: rnd(-160, -40), vy: rnd(-90, -20), v: 0.45, cor: G && FASES[G.fase].rio ? "#e8f6ff" : "#c9b18a", r: rnd(2, 5) }); }

function rastro(p) {
  const R = RASTRO[personagem.id]; if (!R) return;
  G.parts.push({ x: PX - 22 + rnd(-6, 6), y: p.y - rnd(10, 70), vx: rnd(-220, -90), vy: rnd(R.vy[0], R.vy[1]) * 0.6, v: 0.5, cor: pick(R.cor), r: rnd(2, 4.5), g: R.g * 0.5 });
}
function atualizar(dt) {
  const F = FASES[G.fase], p = G.p;
  G.t += dt; G.tempo += dt;
  const frac = G.dist / LEN;
  const vel = G.concluida ? G.vel * Math.max(0, 1 - G.fimT * 1.4) : G.vel * (1 + frac * 0.15);
  G.dist += vel * dt;
  G.pontos += vel * dt / 25 * DIFS[dif].mult;

  // jogador
  p.inv = Math.max(0, p.inv - dt);
  p.abaixoT = segurandoBaixo ? Math.max(p.abaixoT, 0.1) : Math.max(0, p.abaixoT - dt);
  if (F.voo) {
    p.vy = Math.min(p.vy + 1500 * dt, 560); p.y += p.vy * dt;
    if (p.y < TETO) { p.y = TETO; p.vy = Math.max(p.vy, 0); }
  } else { p.vy += 2600 * dt; p.y += p.vy * dt; }
  const buraco = !F.rio && !F.voo && sobreBuraco(G.dist + PX);
  if (p.y >= CHAO && !buraco && !p.caindo) {
    if (!p.chao) { poeira(PX, CHAO, 5); }
    p.y = CHAO; p.vy = 0; p.chao = true; p.pulos = 0;
  } else if (p.y > CHAO + 4) { p.chao = false; if (buraco && p.y > CHAO + 10) p.caindo = true; }
  if (p.caindo && p.y > H + 120) {
    // caiu no brejo/buraco: perde vida e volta depois dele
    const b = G.buracos.find(b => G.dist + PX < b.x + b.w + 40 && G.dist + PX > b.x - 40) || { x: G.dist, w: 0 };
    p.inv = 0; dano("buraco");
    if (G.acabou) return;
    G.dist = b.x + b.w + 40 - PX; p.y = CHAO - 260; p.vy = 0; p.caindo = false; p.chao = false; p.pulos = 1;
  }
  const alvoAng = p.chao ? Math.sin(G.t * 16) * 0.05 : clamp(p.vy / 2200, -0.35, 0.35);
  p.ang += (alvoAng - p.ang) * Math.min(1, dt * 12);
  if (p.chao && Math.random() < dt * 10) poeira(PX - 14, CHAO, 1);
  if (Math.random() < dt * 14) rastro(p);

  // obstáculos
  const cj = caixaJogador();
  for (const o of G.obs) {
    if (o.vx) o.x -= o.vx * dt;
    if (o.rola) o.ang -= (vel + o.vx) * dt / 28;
    const sx = o.x - G.dist;
    if (sx > W + 50 || sx < -o.w - 60) continue;
    if (o.cai && !o.caiu && sx < PX + 520) {
      o.vy += 2400 * dt; o.y += o.vy * dt;
      if (o.y >= o.alvo) {
        o.y = o.alvo; o.caiu = true; G.shake = Math.max(G.shake, 7); som("pedra");
        for (let i = 0; i < 12; i++) G.parts.push({ x: sx + rnd(0, o.w), y: CHAO - 4, vx: rnd(-200, 120), vy: rnd(-260, -60), v: 0.6, cor: pick(["#a88660", "#8a6a4a", "#c9b18a"]), r: rnd(2, 5), g: 900 });
      }
    }
    if (o.periodo) {
      const f = (G.t + o.seed * o.periodo) % o.periodo;
      o.ativo = f < o.dur; o.aviso = f > o.periodo - 0.7;
      if (!o.ativo) continue;
    }
    const marg = o.barra ? 2 : 10;
    let caixa = o.barra ? { x: sx - 30, y: o.y, w: o.w + 60, h: o.h } : { x: sx + marg, y: o.y + marg * 0.7, w: o.w - 2 * marg, h: o.h - marg };
    if (o.nome === "raio") caixa = { x: sx + o.w / 2 - 12, y: 100, w: 24, h: o.y + o.h - 100 };
    if (o.nome === "jato") caixa = { x: sx + 8, y: o.y, w: o.w - 16, h: o.h };
    if (bate(cj, caixa)) dano(o.nome);
    if (G.acabou) return;
  }
  // itens
  for (const it of G.itens) {
    if (it.pego) continue;
    const sx = it.x - G.dist;
    if (sx < -40 || sx > W + 40) continue;
    if (Math.abs(sx - PX) < 34 && Math.abs(it.y - (p.y - 48)) < 52) {
      it.pego = true; G.pontos += 10 * DIFS[dif].mult; som("item");
      G.textos.push({ x: sx, y: it.y - 20, txt: "+10", cor: "#fff", v: 0.6 });
    }
  }
  // cartas do Atlas
  for (const c of G.cartasObj) {
    if (c.pego) continue;
    const sx = c.x - G.dist;
    if (Math.abs(sx - PX) < 44 && Math.abs(c.y - (p.y - 48)) < 62) {
      c.pego = true; G.cartas[G.fase][c.i] = true; G.pontos += 150 * DIFS[dif].mult; som("carta");
      G.textos.push({ x: sx, y: c.y - 30, txt: "+150 carta do Atlas!", cor: "#ffd166", v: 1.3 });
      for (let i = 0; i < 24; i++) G.parts.push({ x: sx, y: c.y, vx: rnd(-220, 220), vy: rnd(-220, 120), v: 0.9, cor: pick(["#ffd166", "#ffffff", "#e0782f"]), r: rnd(2, 5) });
      mostrarCarta(F.cartas[c.i]);
    }
  }
  // partículas e textos
  for (const q of G.parts) { q.v -= dt; q.x += q.vx * dt - (q.fixo ? 0 : 0); q.y += q.vy * dt; if (q.g) q.vy += q.g * dt; }
  G.parts = G.parts.filter(q => q.v > 0);
  for (const t of G.textos) { t.v -= dt; t.y -= 40 * dt; }
  G.textos = G.textos.filter(t => t.v > 0);
  G.shake = Math.max(0, G.shake - dt * 40);

  // fim da fase
  if (!G.concluida && G.dist >= LEN) { G.concluida = true; som("fase"); }
  if (G.concluida) { G.fimT += dt; if (G.fimT > 0.9) concluirFase(); }
}

// carta coletada: o jogo para e a carta aparece; um toque, clique ou tecla continua
let cartaDesde = 0;
function mostrarCarta(c) {
  $("toast-tit").textContent = c.titulo; $("toast-txt").textContent = c.texto; $("toast-pag").textContent = `Atlas Macacu, p. ${c.pagina}`;
  $("toast").classList.remove("oculto");
  modo = "carta"; cartaDesde = performance.now(); segurandoBaixo = false;
}
function fecharCarta() {
  if (modo !== "carta" || performance.now() - cartaDesde < 450) return;
  $("toast").classList.add("oculto"); modo = "correndo"; ultimo = performance.now();
  G.p.inv = Math.max(G.p.inv, 0.6);   // um instante de proteção ao voltar
}
$("palco").addEventListener("pointerdown", e => { if (modo === "carta") { e.preventDefault(); e.stopPropagation(); fecharCarta(); } }, true);

/* ---------- posto de controle ----------
   Fácil: 1 pergunta · Normal: 2 · Difícil: 3. Cada acerto vale +300; acertar todas dá +1 vida. */
const N_PERG = { facil: 1, normal: 2, dificil: 3 };
let postoAtual = null;
function concluirFase() {
  modo = "pergunta"; G.fasesFeitas = Math.max(G.fasesFeitas, G.fase + 1);
  G.pontos += 500 * DIFS[dif].mult;
  $("toast").classList.add("oculto");
  const F = FASES[G.fase];
  const lista = [...F.perguntas].sort(() => Math.random() - 0.5).slice(0, N_PERG[dif] || 1);
  postoAtual = { lista, i: 0, certas: 0 };
  mostrarPergunta();
  mostrarSobre("ov-pergunta");
}
function mostrarPergunta() {
  const F = FASES[G.fase], Q = postoAtual.lista[postoAtual.i], n = postoAtual.lista.length;
  $("pg-fase").textContent = `${F.nome} · ${F.extra ? "fase extra" : "fase " + (G.fase + 1)} concluída` + (n > 1 ? ` · pergunta ${postoAtual.i + 1} de ${n}` : "");
  $("pg-txt").textContent = Q.enunciado;
  $("pg-ret").textContent = ""; $("btn-seguir").classList.add("oculto");
  const ordem = Q.opcoes.map((t, i) => ({ t, i })).sort(() => Math.random() - 0.5);
  const box = $("pg-opcoes"); box.innerHTML = "";
  ordem.forEach(({ t, i }) => {
    const b = document.createElement("button"); b.textContent = t;
    b.onclick = () => {
      box.querySelectorAll("button").forEach(x => x.disabled = true);
      const certo = i === Q.certa;
      b.classList.add(certo ? "certa" : "errada");
      if (!certo) [...box.children].forEach((x, k) => { if (ordem[k].i === Q.certa) x.classList.add("certa"); });
      let msg = certo ? "Acertou! +300 pontos. " : "Não foi dessa vez. ";
      if (certo) { postoAtual.certas++; G.acertos++; G.pontos += 300 * DIFS[dif].mult; som("certo"); } else som("errado");
      const ultima = postoAtual.i === n - 1;
      if (ultima && postoAtual.certas === n) { G.vidas = Math.min(G.maxVidas, G.vidas + 1); msg += n > 1 ? "Você acertou todas e ganhou +1 vida! " : "Você ganhou +1 vida! "; }
      $("pg-ret").textContent = msg + Q.explicacao;
      $("btn-seguir").textContent = !ultima ? "Próxima pergunta" : G.fase + 1 < FASES.length ? (FASES[G.fase + 1].extra ? "Ir para a fase extra" : "Seguir viagem") : "Ver resultado";
      $("btn-seguir").classList.remove("oculto"); $("btn-seguir").focus();
    };
    box.appendChild(b);
  });
}
$("btn-seguir").onclick = () => {
  if (postoAtual && postoAtual.i < postoAtual.lista.length - 1) { postoAtual.i++; mostrarPergunta(); return; }
  if (G.fase + 1 < FASES.length) { G.fase++; iniciarFase(); }
  else fimDeJogo(true);
};

/* =====================================================================
   DESENHO
   ===================================================================== */
const TEMAS = {
  lavouras:   { ceu: ["#69b9e8", "#bfe6f5", "#fff4d6"], serra: ["#6f9fb0", "#5b8a6a"], chao: "#a8643a", grama: "#6fa63a" },
  ferrovia:   { ceu: ["#5fb2e6", "#b7e2f4", "#fdf3da"], serra: ["#7aa3b5", "#62906f"], chao: "#8d8478", grama: "#78a845" },
  japuiba:    { ceu: ["#58a9e0", "#a9dcf2", "#fde9c8"], serra: ["#7f9fb8", "#5d8a68"], chao: "#7d7d7d", grama: "#74a443" },
  rio:        { ceu: ["#4fa3dc", "#9fd6ef", "#f6f0d0"], serra: ["#6e9bb0", "#4f845d"], chao: "#3c8fc4", grama: "#3f8a3e" },
  industria:  { ceu: ["#73b0d8", "#c3e0ee", "#f2ead8"], serra: ["#89a7b8", "#6a917a"], chao: "#5f6266", grama: "#7a9e4a" },
  cachoeiras: { ceu: ["#3f98d6", "#94d0ee", "#e8f6e0"], serra: ["#5f8ea8", "#3f7a4c"], chao: "#7a5a3a", grama: "#4f9a3a" },
  serra:      { ceu: ["#2f6fb2", "#7fb5e0", "#ffd9a8"], serra: ["#58708c", "#3f5f50"], chao: "#7b7b78", grama: "#6f9a4a" },
  x_lontrilha:  { ceu: ["#3c9a8a", "#9fdcc8", "#eef8e0"], serra: ["#4f8a7a", "#2f6a44"], chao: "#7a5a3a", grama: "#3f8a35" },
  x_litosfera:  { ceu: ["#d98a4a", "#f2c48a", "#fbe8c8"], serra: ["#a8704a", "#7a5034"], chao: "#8a5f3c", grama: "#9a7a4a" },
  x_hidrosfera: { ceu: ["#4d6478", "#8ea4b4", "#c8d6de"], serra: ["#5a7484", "#3f6a54"], chao: "#3c8fc4", grama: "#3f8a3e" },
  x_pirosfera:  { ceu: ["#2a0f12", "#6e1f14", "#e0582a"], serra: ["#3a1a18", "#24100e"], chao: "#2e2422", grama: "#4a2a22" },
  x_atmosfera:  { ceu: ["#2a7fd0", "#8ccaf2", "#eaf6ff"], serra: ["#7a9ab8", "#5a8a7a"], chao: "#4f8a4a", grama: "#5fa04a" }
};

function desenhar() {
  const F = FASES[G.fase], T = TEMAS[F.id];
  ctx.save();
  if (G.shake > 0) ctx.translate(rnd(-G.shake, G.shake) * 0.5, rnd(-G.shake, G.shake) * 0.5);
  // céu
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, T.ceu[0]); g.addColorStop(0.55, T.ceu[1]); g.addColorStop(1, T.ceu[2]);
  ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  if (F.id !== "x_hidrosfera") sol(F.id);
  nuvens(G.dist * 0.05, F.id === "serra" || F.id === "x_atmosfera");
  // montanhas (a serra sempre ao fundo, cada vez mais perto)
  const perto = G.fase / (FASES.length - 1);
  montanhas(G.dist * 0.08, T.serra[0], 230 - perto * 70, 70 + perto * 60, 0.004, 11, 0.55);
  montanhas(G.dist * 0.16, T.serra[1], 300 - perto * 60, 50 + perto * 50, 0.007, 29, 0.85);
  cenario(F, T);
  chao(F, T);
  // itens e cartas
  for (const it of G.itens) if (!it.pego) desenharItem(F.item, it.x - G.dist, it.y);
  for (const c of G.cartasObj) if (!c.pego) desenharCarta(c.x - G.dist, c.y);
  // obstáculos
  for (const o of G.obs) { const sx = o.x - G.dist; if (sx > -o.w - 80 && sx < W + 80) desenharObs(o, sx); }
  // linha de chegada / posto
  const fx = LEN - G.dist + PX;
  if (fx < W + 200) posto(fx, F);
  jogador(F);
  efeitos(F);
  for (const q of G.parts) { ctx.globalAlpha = clamp(q.v * 2, 0, 1); ctx.fillStyle = q.cor; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const t of G.textos) { ctx.globalAlpha = clamp(t.v * 1.5, 0, 1); texto(t.txt, t.x, t.y, 18, t.cor, "center", 900); }
  ctx.globalAlpha = 1;
  ctx.restore();
  hud(F);
}

function texto(t, x, y, tam, cor, al = "left", peso = 800, contorno = true) {
  ctx.font = `${peso} ${tam}px Montserrat, system-ui, sans-serif`; ctx.textAlign = al; ctx.textBaseline = "middle";
  if (contorno) { ctx.lineWidth = Math.max(3, tam / 5); ctx.strokeStyle = "rgba(29,29,27,.85)"; ctx.lineJoin = "round"; ctx.strokeText(t, x, y); }
  ctx.fillStyle = cor; ctx.fillText(t, x, y);
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

function sol(id) {
  if (id === "x_pirosfera") {
    const g = ctx.createRadialGradient(780, 330, 20, 780, 330, 320);
    g.addColorStop(0, "rgba(255,140,40,.55)"); g.addColorStop(1, "rgba(255,90,20,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); return;
  }
  const x = id === "serra" ? 760 : 820, y = id === "serra" ? 150 : 90;
  const g = ctx.createRadialGradient(x, y, 10, x, y, 120);
  g.addColorStop(0, "rgba(255,246,200,.95)"); g.addColorStop(0.25, "rgba(255,230,150,.6)"); g.addColorStop(1, "rgba(255,230,150,0)");
  ctx.fillStyle = g; ctx.fillRect(x - 130, y - 130, 260, 260);
  ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
}
function nuvens(off, baixas) {
  const F = FASES[G.fase];
  if (F.id === "x_pirosfera") return;
  ctx.fillStyle = F.id === "x_hidrosfera" ? "rgba(90,105,120,.9)" : "rgba(255,255,255,.85)";
  for (let i = 0; i < 6; i++) {
    const x = ((i * 260 - off * (0.5 + (i % 3) * 0.2)) % (W + 300) + W + 300) % (W + 300) - 150;
    const y = baixas ? 330 + (i % 3) * 28 : 50 + (i % 3) * 38;
    nuvem(x, y, 1 + (i % 2) * 0.4);
  }
}
function nuvem(x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 22 * s, 0, 7); ctx.arc(x + 26 * s, y - 12 * s, 28 * s, 0, 7); ctx.arc(x + 58 * s, y, 22 * s, 0, 7);
  ctx.rect(x, y, 58 * s, 22 * s); ctx.fill();
}
function montanhas(off, cor, base, amp, freq, sd, k) {
  ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 8) {
    const X = x + off;
    const y = base - amp * (0.55 * Math.sin(X * freq + sd) + 0.3 * Math.sin(X * freq * 2.3 + sd * 2) + 0.15 * Math.abs(Math.sin(X * freq * 5.1 + sd)));
    ctx.lineTo(x, y + (1 - k) * 40);
  }
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}

/* cenário intermediário de cada fase (paralaxe 0.45) */
function cenario(F, T) {
  const off = G.dist * 0.45;
  const rep = (larg, fn) => { const ini = Math.floor(off / larg) - 1; for (let i = ini; i < ini + W / larg + 3; i++) fn(i * larg - off, i); };
  ctx.save();
  switch (F.id) {
    case "lavouras":
      // fileiras de plantio
      ctx.fillStyle = "#7db24a"; ctx.fillRect(0, CHAO - 70, W, 70);
      for (let r = 0; r < 4; r++) { ctx.fillStyle = r % 2 ? "#6a9e3c" : "#8cc153"; ctx.fillRect(0, CHAO - 70 + r * 17, W, 9); }
      rep(170, (x, i) => {
        const s = semente(i * 7 + 3);
        if (s() < 0.5) bananeira(x + 40, CHAO - 60); else goiabeira(x + 60, CHAO - 58);
        if (s() < 0.4) aipim(x + 130, CHAO - 50);
      });
      break;
    case "ferrovia": {
      const fr = G.dist / LEN;
      // estação no começo
      const ex = 260 - G.dist * 0.45;
      if (ex > -400) estacao(ex, CHAO - 150);
      rep(230, (x, i) => {
        if ((i * 230) < 500) return;
        const s = semente(i * 13 + 5);
        if ((i * 230) / 0.45 > LEN * 0.5) casa(x, CHAO - 110 - s() * 30, s);   // casas sobre o antigo leito
        else { poste(x + 100, CHAO - 150); if (s() < 0.5) arvore(x + 30, CHAO - 40, 0.9); }
      });
      if (fr > 0.45) placaRua(LEN * 0.5 * 0.45 - off + 300, "Centro da Ribeira");
      break;
    }
    case "japuiba": {
      const ix = 520 - off; igreja(ix, CHAO - 210);
      const cx = 2600 - off; casarao(cx, CHAO - 150);
      rep(150, (x, i) => {
        if (Math.abs(x - ix) < 260 || Math.abs(x - cx) < 280) return;
        const s = semente(i * 3 + 9);
        if (s() < 0.55) palmeira(x + 50, CHAO - 10, 0.9 + s() * 0.3); else casa(x, CHAO - 105, s);
      });
      palmeira(ix - 120, CHAO - 10, 1.25); palmeira(ix + 250, CHAO - 10, 1.2);
      break;
    }
    case "rio":
      ctx.fillStyle = "#2f7a3a"; ctx.fillRect(0, CHAO - 90, W, 90);
      rep(120, (x, i) => { const s = semente(i * 5 + 1); arvore(x + 40, CHAO - 70 + s() * 20, 0.8 + s() * 0.6, "#2e6f35"); });
      // margem
      ctx.fillStyle = "#c9a36b"; ctx.fillRect(0, CHAO - 26, W, 12);
      break;
    case "industria": {
      const meio = LEN * 0.5 * 0.45;
      rep(560, (x, i) => {
        const s = semente(i * 11 + 2);
        if (i * 560 < meio) cervejaria(x, s);
        else { envasadora(x, s); arvore(x + 470, CHAO - 34, 0.9); }
      });
      placaRua(300 - off, "Indústrias de Cachoeiras de Macacu");
      placaRua(meio + 120 - off, "Envasadoras de água");
      break;
    }
    case "cachoeiras": {
      const fr = G.dist / LEN;
      rep(420, (x, i) => {
        const s = semente(i * 17 + 4);
        if ((i * 420) / 0.45 < LEN * 0.36) { arvore(x + 60, CHAO - 40, 1); poste(x + 300, CHAO - 150); if (s() < 0.5) casa(x + 150, CHAO - 100, s); }
        else { penhasco(x, CHAO, s); }
      });
      if (fr < 0.36) placaRua(500 - off, "RJ-116 · Serra");
      placaRua(LEN * 0.8 * 0.45 - off, "Parque Estadual dos Três Picos");
      break;
    }
    case "serra":
      rep(360, (x, i) => { const s = semente(i * 19 + 7); picoGranito(x, CHAO - 10, s); });
      rep(140, (x, i) => { const s = semente(i * 23 + 1); if (s() < 0.5) arbusto(x + 30, CHAO - 18); });
      break;
    case "x_lontrilha":
      ctx.fillStyle = "#2f6a3a"; ctx.fillRect(0, CHAO - 120, W, 120);
      rep(520, (x, i) => { const s = semente(i * 29 + 3); penhasco(x + 60, CHAO, s); });
      rep(110, (x, i) => { const s = semente(i * 31 + 2); arvore(x + 30, CHAO - 40 + s() * 16, 0.7 + s() * 0.5, s() < 0.5 ? "#2e6f35" : "#3f8a3a"); });
      placaRua(500 - off, "Circuito das águas");
      placaRua(LEN * 0.5 * 0.45 - off, "Poços e balneários");
      break;
    case "x_litosfera": {
      // paredões com camadas de rochas de várias idades
      const camadas = ["#7a4a2e", "#a8683e", "#c99a62", "#8f5a3a", "#d4b07a", "#6e4630"];
      rep(300, (x, i) => {
        const s = semente(i * 37 + 5), topo = CHAO - 150 - s() * 90;
        ctx.save(); ctx.beginPath(); ctx.moveTo(x, CHAO); ctx.lineTo(x + 10, topo + 20); ctx.lineTo(x + 90, topo); ctx.lineTo(x + 200, topo + 14); ctx.lineTo(x + 300, topo + 30); ctx.lineTo(x + 310, CHAO); ctx.closePath(); ctx.clip();
        for (let k = 0; k < 10; k++) { ctx.fillStyle = camadas[(k + i) % camadas.length]; ctx.beginPath(); ctx.moveTo(x - 20, topo + k * 26); ctx.bezierCurveTo(x + 80, topo + k * 26 - 18, x + 200, topo + k * 26 + 18, x + 330, topo + k * 26 - 6); ctx.lineTo(x + 330, CHAO); ctx.lineTo(x - 20, CHAO); ctx.fill(); }
        // dique escuro cortando as camadas
        if (s() < 0.45) { ctx.fillStyle = "#2f2a28"; ctx.beginPath(); ctx.moveTo(x + 120, CHAO); ctx.lineTo(x + 150, topo - 10); ctx.lineTo(x + 166, topo - 10); ctx.lineTo(x + 138, CHAO); ctx.fill(); }
        ctx.restore();
      });
      const marcos = [[0.1, "Há 630 milhões de anos: Gondwana"], [0.37, "Gnaisses: antigas lavas e fundo do mar"], [0.65, "Há 130 milhões de anos: diques"], [0.9, "Hoje: paredões e matacões"]];
      for (const [f, t] of marcos) placaRua(LEN * f * 0.45 - off, t);
      break;
    }
    case "x_hidrosfera":
      ctx.fillStyle = "#2f6a3a"; ctx.fillRect(0, CHAO - 90, W, 90);
      rep(120, (x, i) => { const s = semente(i * 5 + 11); arvore(x + 40, CHAO - 70 + s() * 20, 0.8 + s() * 0.6, "#2a5f32"); });
      ctx.fillStyle = "#b99a68"; ctx.fillRect(0, CHAO - 26, W, 12);
      placaRua(400 - off, "Rio Macacu");
      placaRua(LEN * 0.5 * 0.45 - off, "Canal de Imunana");
      break;
    case "x_pirosfera": {
      // vulcões e rios de lava no interior quente
      rep(480, (x, i) => {
        const s = semente(i * 41 + 7), h = 150 + s() * 110;
        ctx.fillStyle = "#3b1d18"; ctx.beginPath(); ctx.moveTo(x, CHAO); ctx.lineTo(x + 170, CHAO - h); ctx.lineTo(x + 220, CHAO - h); ctx.lineTo(x + 400, CHAO); ctx.fill();
        ctx.strokeStyle = "#ff7a1c"; ctx.lineCap = "round";
        for (const [dx, k] of [[-1, 0.55], [1, 0.4], [0.3, 0.7]]) {
          ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 195 + dx * 12, CHAO - h + 2);
          for (let q = 1; q <= 6; q++) { const yy = CHAO - h + q * h * k / 6; ctx.lineTo(x + 195 + dx * (12 + q * h * k / 6 * 0.9) + Math.sin(q * 1.7 + i) * 6, yy); }
          ctx.stroke();
        }
        ctx.fillStyle = "#ffb347"; ctx.beginPath(); ctx.ellipse(x + 195, CHAO - h + 2, 24, 6, 0, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(x + 195, CHAO - h, 4, x + 195, CHAO - h, 70); g.addColorStop(0, "rgba(255,170,60,.7)"); g.addColorStop(1, "rgba(255,120,30,0)");
        ctx.fillStyle = g; ctx.fillRect(x + 120, CHAO - h - 70, 150, 140);
      });
      ctx.fillStyle = "#24110e"; ctx.fillRect(0, CHAO - 34, W, 34);
      placaRua(500 - off, "Interior quente da Terra");
      placaRua(LEN * 0.5 * 0.45 - off, "Diques de diabásio");
      break;
    }
    case "x_atmosfera": {
      // vista do alto: serra lá embaixo, fábricas soltando fumaça
      ctx.fillStyle = "#4f8a5a"; montanhasBaixas(off);
      rep(640, (x, i) => { const s = semente(i * 43 + 1); if (s() < 0.6) chamine(x + 200, CHAO); });
      break;
    }
  }
  ctx.restore();
}

/* ---------- elementos do cenário ---------- */
function bananeira(x, y) {
  ctx.fillStyle = "#6b8e3a"; ctx.fillRect(x - 4, y - 50, 8, 52);
  ctx.fillStyle = "#4f8f2f";
  for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(x, y - 50); ctx.rotate(-1.4 + k * 0.7); ctx.beginPath(); ctx.ellipse(28, 0, 30, 9, 0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "#e5c84a"; ctx.beginPath(); ctx.ellipse(x + 6, y - 30, 6, 10, 0.3, 0, 7); ctx.fill();
}
function goiabeira(x, y) {
  ctx.fillStyle = "#7a5233"; ctx.fillRect(x - 4, y - 34, 8, 36);
  ctx.fillStyle = "#3f8a3a"; ctx.beginPath(); ctx.arc(x, y - 52, 30, 0, 7); ctx.arc(x - 22, y - 40, 20, 0, 7); ctx.arc(x + 22, y - 42, 22, 0, 7); ctx.fill();
  ctx.fillStyle = "#cfe36a"; [[-14, -50], [10, -60], [18, -38], [-6, -34]].forEach(([a, b]) => { ctx.beginPath(); ctx.arc(x + a, y + b, 5, 0, 7); ctx.fill(); });
}
function aipim(x, y) {
  ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke();
  ctx.fillStyle = "#5c9c3b"; for (let k = 0; k < 6; k++) { ctx.save(); ctx.translate(x, y - 34); ctx.rotate(k * 1.05); ctx.beginPath(); ctx.ellipse(10, 0, 11, 3.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
}
function arvore(x, y, s = 1, cor = "#3f8a3a") {
  ctx.fillStyle = "#6b4a2b"; ctx.fillRect(x - 5 * s, y - 30 * s, 10 * s, 32 * s);
  ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y - 50 * s, 30 * s, 0, 7); ctx.arc(x - 20 * s, y - 36 * s, 20 * s, 0, 7); ctx.arc(x + 22 * s, y - 38 * s, 22 * s, 0, 7); ctx.fill();
}
function arbusto(x, y) { ctx.fillStyle = "#5f8f45"; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.arc(x + 16, y + 2, 12, 0, 7); ctx.fill(); }
function palmeira(x, y, s = 1) {
  ctx.strokeStyle = "#9b8a6a"; ctx.lineWidth = 9 * s; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 6 * s, y - 100 * s, x, y - 190 * s); ctx.stroke();
  ctx.fillStyle = "#3e8a3a";
  for (let k = 0; k < 7; k++) { ctx.save(); ctx.translate(x, y - 190 * s); ctx.rotate(-2.9 + k * 0.48); ctx.beginPath(); ctx.ellipse(34 * s, 6 * s, 38 * s, 7 * s, 0.25, 0, 7); ctx.fill(); ctx.restore(); }
}
function poste(x, y) {
  ctx.fillStyle = "#8c8c8c"; ctx.fillRect(x, y, 6, 150); ctx.fillRect(x - 16, y + 8, 38, 5);
  ctx.strokeStyle = "rgba(40,40,40,.5)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 200, y + 20); ctx.quadraticCurveTo(x - 100, y + 40, x, y + 12); ctx.stroke();
}
function casa(x, y, s) {
  const cores = ["#f2d38a", "#e9a17a", "#b9d7e8", "#f4efe2", "#c7e0a8", "#f0b9b0"];
  const w = 110 + s() * 40, h = CHAO - y;
  ctx.fillStyle = cores[Math.floor(s() * cores.length)]; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#b5532e"; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y); ctx.fill();
  ctx.fillStyle = "#5a3d2b"; ctx.fillRect(x + w * 0.42, y + h - 44, 22, 44);
  ctx.fillStyle = "#7cc0e0"; ctx.fillRect(x + 12, y + 18, 22, 20); ctx.fillRect(x + w - 36, y + 18, 22, 20);
}
function estacao(x, y) {
  ctx.fillStyle = "#f3f0e8"; ctx.fillRect(x, y + 10, 300, CHAO - y - 10);
  ctx.fillStyle = "#e9e4d8"; ctx.beginPath(); ctx.moveTo(x + 40, y + 10); ctx.lineTo(x + 40, y - 40); ctx.lineTo(x + 60, y - 50); ctx.lineTo(x + 80, y - 40); ctx.lineTo(x + 80, y + 10); ctx.fill();
  ctx.fillStyle = "#9a4b2f"; ctx.beginPath(); ctx.moveTo(x + 70, y + 12); ctx.lineTo(x + 180, y - 30); ctx.lineTo(x + 310, y + 12); ctx.fill();
  ctx.fillStyle = "#6b4a2b"; for (let k = 0; k < 4; k++) ctx.fillRect(x + 100 + k * 50, y + 60, 26, CHAO - y - 60);
  ctx.fillStyle = "#c0392b"; ctx.fillRect(x - 40, CHAO - 34, 200, 34);
  texto("ESTAÇÃO DE PAPUCAIA", x + 150, y + 30, 13, "#1d1d1b", "center", 800, false);
}
function igreja(x, y) {
  // fachada branca com torre e portas azuis, inspirada na Igreja de Sant'Anna de Japuíba
  ctx.fillStyle = "#fbfaf5"; ctx.fillRect(x, y + 60, 200, CHAO - y - 60);
  ctx.fillStyle = "#f1eee4"; ctx.fillRect(x + 70, y, 60, 70);
  ctx.beginPath(); ctx.moveTo(x - 6, y + 62); ctx.lineTo(x + 100, y + 20); ctx.lineTo(x + 206, y + 62); ctx.fillStyle = "#e8e3d6"; ctx.fill();
  ctx.fillStyle = "#c9a54a"; ctx.fillRect(x + 97, y - 26, 6, 26); ctx.fillRect(x + 89, y - 18, 22, 5);
  ctx.fillStyle = "#2f6db0"; rr(x + 82, CHAO - 70, 36, 70, [18, 18, 0, 0]); ctx.fill();
  rr(x + 24, y + 90, 24, 34, [12, 12, 0, 0]); ctx.fill(); rr(x + 152, y + 90, 24, 34, [12, 12, 0, 0]); ctx.fill();
  ctx.fillStyle = "#5a4a3a"; ctx.beginPath(); ctx.arc(x + 100, y + 36, 9, 0, 7); ctx.fill();
  texto("Igreja de Sant'Anna", x + 100, CHAO - 82, 12, "#1d1d1b", "center", 700, false);
}
function casarao(x, y) {
  // Casarão de Japuíba: paredes brancas com portas e janelas azuis
  ctx.fillStyle = "#fbfaf6"; ctx.fillRect(x, y, 300, CHAO - y);
  ctx.fillStyle = "#a84a2a"; ctx.fillRect(x - 10, y - 18, 320, 22);
  ctx.fillStyle = "#2f6db0"; ctx.fillRect(x, CHAO - 10, 300, 10);
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = "#1f4f8a"; ctx.fillRect(x + 18 + k * 48, y + 26, 28, 40); ctx.fillRect(x + 18 + k * 48, y + 86, 28, CHAO - y - 96);
    ctx.fillStyle = "#3f86d0"; ctx.fillRect(x + 21 + k * 48, y + 29, 22, 34); ctx.fillRect(x + 21 + k * 48, y + 89, 22, CHAO - y - 102);
  }
  ctx.strokeStyle = "#d9d6cc"; ctx.lineWidth = 2; ctx.strokeRect(x, y, 300, CHAO - y);
  texto("Casarão de Japuíba", x + 150, y - 34, 13, "#1d1d1b", "center", 800, false);
}
function fabrica(x, y, s) {
  ctx.fillStyle = "#d9dde2"; ctx.fillRect(x, y + 30, 320, CHAO - y - 30);
  ctx.fillStyle = "#b7bec7"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + k * 80, y + 30); ctx.lineTo(x + k * 80 + 40, y); ctx.lineTo(x + k * 80 + 80, y + 30); ctx.fill(); }
  // tanques
  for (let k = 0; k < 3; k++) {
    const tx = x + 340 + k * 42, g = ctx.createLinearGradient(tx, 0, tx + 36, 0);
    g.addColorStop(0, "#9aa3ad"); g.addColorStop(0.5, "#eef2f5"); g.addColorStop(1, "#9aa3ad");
    ctx.fillStyle = g; rr(tx, y + 10, 36, CHAO - y - 10, [18, 18, 0, 0]); ctx.fill();
  }
  ctx.fillStyle = "#4a90c2"; for (let k = 0; k < 6; k++) ctx.fillRect(x + 20 + k * 50, y + 60, 30, 18);
  ctx.fillStyle = "#e0782f"; ctx.fillRect(x, y + 100, 320, 6);
}
function cervejaria(x, s) {
  // torre de silos de tijolo, chaminé com vapor e tanques de aço
  ctx.fillStyle = "#9c5a3c"; ctx.fillRect(x + 30, CHAO - 250, 110, 250);
  ctx.fillStyle = "#c98a63"; for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) ctx.fillRect(x + 38 + c * 26, CHAO - 240 + r * 26, 16, 8);
  ctx.fillStyle = "#d7d4cc"; for (let k = 0; k < 4; k++) { rr(x + 140 + k * 26, CHAO - 220, 24, 220, [12, 12, 0, 0]); ctx.fill(); }
  ctx.fillStyle = "#efefec"; ctx.fillRect(x + 260, CHAO - 270, 16, 270);
  ctx.fillStyle = "#c0392b"; ctx.fillRect(x + 260, CHAO - 270, 16, 10);
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (let k = 0; k < 5; k++) { const t = (G.t * 0.6 + k * 0.2) % 1; ctx.beginPath(); ctx.arc(x + 268 - t * 60, CHAO - 280 - t * 90, 10 + t * 22, 0, 7); ctx.fill(); }
  for (let k = 0; k < 3; k++) {
    const tx = x + 300 + k * 50, g = ctx.createLinearGradient(tx, 0, tx + 44, 0);
    g.addColorStop(0, "#9aa3ad"); g.addColorStop(0.5, "#f2f5f7"); g.addColorStop(1, "#9aa3ad");
    ctx.fillStyle = g; rr(tx, CHAO - 130, 44, 130, [22, 22, 0, 0]); ctx.fill();
  }
}
function envasadora(x, s) {
  // galpão de envase de água ao pé da serra
  ctx.fillStyle = "#4f8f4a"; ctx.beginPath(); ctx.arc(x + 80, CHAO - 120, 70, 0, 7); ctx.arc(x + 300, CHAO - 130, 90, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2f2ee"; ctx.fillRect(x + 20, CHAO - 120, 360, 120);
  ctx.fillStyle = "#c9ced3"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 20 + k * 90, CHAO - 120); ctx.lineTo(x + 65 + k * 90, CHAO - 150); ctx.lineTo(x + 110 + k * 90, CHAO - 120); ctx.fill(); }
  ctx.fillStyle = "#2f7fb8"; ctx.fillRect(x + 20, CHAO - 92, 360, 22);
  texto("ÁGUA MINERAL", x + 200, CHAO - 81, 14, "#fff", "center", 900, false);
  ctx.fillStyle = "#8a8f96"; ctx.fillRect(x + 60, CHAO - 56, 60, 56); ctx.fillRect(x + 280, CHAO - 56, 60, 56);
  // galões empilhados no pátio
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = r ? "#7cc4ec" : "#4aa3d6"; rr(x + 150 + c * 28, CHAO - 26 - r * 26, 24, 24, 5); ctx.fill(); }
}
function penhasco(x, base, s) {
  ctx.fillStyle = "#6f6a62"; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 20, base - 190); ctx.lineTo(x + 120, base - 210); ctx.lineTo(x + 170, base - 150); ctx.lineTo(x + 200, base); ctx.fill();
  ctx.fillStyle = "#3f7a3a"; ctx.beginPath(); ctx.arc(x + 40, base - 200, 28, 0, 7); ctx.arc(x + 100, base - 214, 30, 0, 7); ctx.arc(x + 160, base - 160, 26, 0, 7); ctx.fill();
  // cachoeira
  const g = ctx.createLinearGradient(0, base - 200, 0, base);
  g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(190,230,250,.9)");
  ctx.fillStyle = g; ctx.fillRect(x + 84, base - 205, 22, 205);
  ctx.strokeStyle = "rgba(160,210,240,.9)"; ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) { const yy = (G.t * 220 + k * 50) % 200; ctx.beginPath(); ctx.moveTo(x + 88, base - 200 + yy); ctx.lineTo(x + 88, base - 186 + yy); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(x + 95, base - 4, 40, 10, 0, 0, 7); ctx.fill();
}
function picoGranito(x, base, s) {
  const h = 200 + s() * 90;
  const g = ctx.createLinearGradient(x, base - h, x + 160, base);
  g.addColorStop(0, "#b8bcc2"); g.addColorStop(1, "#6d7378");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 50, base - h * 0.7); ctx.lineTo(x + 90, base - h); ctx.lineTo(x + 130, base - h * 0.75); ctx.lineTo(x + 200, base); ctx.fill();
  ctx.fillStyle = "#5f8f4a"; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 40, base - h * 0.35); ctx.lineTo(x + 170, base - h * 0.25); ctx.lineTo(x + 200, base); ctx.fill();
}
function montanhasBaixas(off) {
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) ctx.lineTo(x, CHAO - 60 - 40 * Math.abs(Math.sin((x + off) * 0.006)) - 20 * Math.sin((x + off) * 0.017));
  ctx.lineTo(W, H); ctx.fill();
}
function chamine(x, base) {
  ctx.fillStyle = "#6a6a6a"; ctx.fillRect(x - 60, base - 40, 90, 40); ctx.fillStyle = "#555"; ctx.fillRect(x, base - 120, 18, 90);
  ctx.fillStyle = "#c0392b"; ctx.fillRect(x, base - 112, 18, 6);
  for (let k = 0; k < 5; k++) { const f = (G.t * 0.4 + k / 5) % 1; ctx.fillStyle = `rgba(80,80,80,${0.5 * (1 - f)})`; ctx.beginPath(); ctx.arc(x + 9 - f * 70, base - 125 - f * 110, 12 + f * 26, 0, 7); ctx.fill(); }
}
/* efeitos por cima de tudo: chuva, brasas, vento */
function efeitos(F) {
  if (F.id === "x_hidrosfera") {
    ctx.strokeStyle = "rgba(220,235,255,.55)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 70; i++) {
      const x = ((i * 137.5 - G.t * 260 - G.dist * 0.3) % (W + 60) + W + 60) % (W + 60) - 30, y = ((i * 71.3 + G.t * 900) % (H + 40)) - 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
    }
  } else if (F.id === "x_pirosfera") {
    for (let i = 0; i < 26; i++) {
      const x = ((i * 97.7 - G.dist * 0.6) % (W + 40) + W + 40) % (W + 40) - 20, f = (G.t * 0.25 + i * 0.137) % 1;
      ctx.globalAlpha = 1 - f; ctx.fillStyle = i % 2 ? "#ffb347" : "#ff6a1c";
      ctx.beginPath(); ctx.arc(x + Math.sin(G.t * 3 + i) * 10, H - f * (H - 60), 2 + (i % 3), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (F.id === "x_atmosfera") {
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const x = ((i * 211 - G.t * 520) % (W + 200) + W + 200) % (W + 200) - 100, y = 70 + (i * 53) % (CHAO - 120);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke();
    }
  }
}
function placaRua(x, txt) {
  if (x < -300 || x > W + 50) return;
  ctx.font = "800 15px Montserrat"; const w = ctx.measureText(txt).width + 26;
  ctx.fillStyle = "#555"; ctx.fillRect(x + 10, CHAO - 150, 6, 150); ctx.fillRect(x + w - 16, CHAO - 150, 6, 150);
  ctx.fillStyle = "#1f7a3a"; rr(x, CHAO - 190, w, 44, 6); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; rr(x + 4, CHAO - 186, w - 8, 36, 4); ctx.stroke();
  texto(txt, x + w / 2, CHAO - 168, 15, "#fff", "center", 800, false);
}

/* ---------- chão ---------- */
function chao(F, T) {
  const off = G.dist;
  if (F.rio) {
    const g = ctx.createLinearGradient(0, CHAO - 20, 0, H);
    g.addColorStop(0, "#4aa3d6"); g.addColorStop(1, "#1f5f8f");
    ctx.fillStyle = g; ctx.fillRect(0, CHAO - 14, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const x = ((i * 97 - off * 1.1) % (W + 100) + W + 100) % (W + 100) - 50, y = CHAO + 10 + (i % 5) * 20;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 14, y - 6, x + 28, y); ctx.stroke();
    }
    return;
  }
  // trechos do chão separados pelos buracos
  const vis = G.buracos.filter(b => b.x - off + PX < W + 50 && b.x + b.w - off + PX > -50).sort((a, b) => a.x - b.x);
  let ini = -20;
  const trecho = (a, b) => { if (b > a) desenharTrecho(F, T, a, b); };
  for (const b of vis) { const bx = b.x - off; trecho(ini, bx); buracoDesenho(F, bx, b.w); ini = bx + b.w; }
  trecho(ini, W + 20);
}
function desenharTrecho(F, T, a, b) {
  ctx.fillStyle = T.chao; ctx.fillRect(a, CHAO, b - a, H - CHAO);
  const off = G.dist;
  if (F.id === "ferrovia" && G.dist + PX < LEN * 0.5 + 300) {
    // trilhos e dormentes
    ctx.fillStyle = "#6b4a2b"; for (let x = -((off) % 40); x < W; x += 40) if (x > a && x < b - 20) ctx.fillRect(x, CHAO + 6, 24, 10);
    ctx.fillStyle = "#4a4a4a"; ctx.fillRect(a, CHAO + 4, b - a, 4); ctx.fillRect(a, CHAO + 14, b - a, 3);
  } else if (["ferrovia", "japuiba", "industria"].includes(F.id) || (F.id === "cachoeiras" && G.dist / LEN < 0.38)) {
    ctx.fillStyle = "#4b4d50"; ctx.fillRect(a, CHAO, b - a, 34);
    ctx.fillStyle = "#f2c94c"; for (let x = -(off % 80); x < W; x += 80) if (x > a && x + 40 < b) ctx.fillRect(x, CHAO + 15, 40, 4);
    ctx.fillStyle = "#bdbdbd"; ctx.fillRect(a, CHAO - 4, b - a, 4);
  } else {
    ctx.fillStyle = T.grama; ctx.fillRect(a, CHAO - 6, b - a, 12);
    ctx.fillStyle = "rgba(0,0,0,.08)"; for (let x = -(off % 60); x < W; x += 60) if (x > a && x < b) ctx.fillRect(x, CHAO + 20, 22, 6);
  }
  if (F.id === "x_pirosfera") {
    ctx.strokeStyle = "#ff7a1c"; ctx.lineWidth = 2; ctx.globalAlpha = 0.6 + Math.sin(G.t * 4) * 0.2;
    for (let x = -(off % 120); x < W; x += 120) if (x > a && x < b - 50) { ctx.beginPath(); ctx.moveTo(x, CHAO + 8); ctx.lineTo(x + 14, CHAO + 30); ctx.lineTo(x + 34, CHAO + 22); ctx.lineTo(x + 46, CHAO + 50); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (F.id === "x_litosfera") {
    const cs = ["#a8683e", "#c99a62", "#7a4a2e"];
    for (let k = 0; k < 3; k++) { ctx.fillStyle = cs[k]; ctx.fillRect(a, CHAO + 18 + k * 24, b - a, 12); }
  }
  if (F.id === "serra") { ctx.fillStyle = "#9a9a96"; for (let x = -(off % 90); x < W; x += 90) if (x > a && x < b - 30) { ctx.beginPath(); ctx.ellipse(x + 15, CHAO + 30, 16, 8, 0, 0, 7); ctx.fill(); } }
}
function buracoDesenho(F, x, w) {
  if (F.id === "lavouras") {
    // brejão alagado
    ctx.fillStyle = "#5a7a5a"; ctx.fillRect(x, CHAO + 8, w, H);
    const g = ctx.createLinearGradient(0, CHAO + 8, 0, H); g.addColorStop(0, "#6b8f8a"); g.addColorStop(1, "#2f4f4a");
    ctx.fillStyle = g; ctx.fillRect(x, CHAO + 10, w, H);
    ctx.strokeStyle = "#6f8f3a"; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { const tx = x + 10 + k * (w - 20) / 3; ctx.beginPath(); ctx.moveTo(tx, CHAO + 14); ctx.lineTo(tx - 4, CHAO - 24); ctx.stroke(); }
  } else if (F.id === "x_pirosfera") {
    const g = ctx.createLinearGradient(0, CHAO, 0, H); g.addColorStop(0, "#ffd23f"); g.addColorStop(0.3, "#ff7a1c"); g.addColorStop(1, "#8a1a08");
    ctx.fillStyle = g; ctx.fillRect(x, CHAO + 6, w, H);
    ctx.fillStyle = "rgba(255,240,150,.8)";
    for (let k = 0; k < 4; k++) { const f = (G.t * 1.5 + k * 0.25) % 1; ctx.beginPath(); ctx.arc(x + 12 + k * (w - 24) / 3, CHAO + 10 - f * 30, 4 * (1 - f) + 1, 0, 7); ctx.fill(); }
    const gl = ctx.createRadialGradient(x + w / 2, CHAO, 4, x + w / 2, CHAO, w); gl.addColorStop(0, "rgba(255,150,40,.5)"); gl.addColorStop(1, "rgba(255,150,40,0)");
    ctx.fillStyle = gl; ctx.fillRect(x - w / 2, CHAO - w, w * 2, w * 2);
  } else if (F.id === "x_lontrilha") {
    const g = ctx.createLinearGradient(0, CHAO, 0, H); g.addColorStop(0, "#4fc0c8"); g.addColorStop(1, "#14506a");
    ctx.fillStyle = "#6a6a64"; ctx.fillRect(x, CHAO, w, H); ctx.fillStyle = g; ctx.fillRect(x + 6, CHAO + 14, w - 12, H);
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) { const yy = CHAO + 24 + k * 16, xx = x + 14 + ((G.t * 30 + k * 30) % (w - 40)); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 8, yy - 4, xx + 16, yy); ctx.stroke(); }
  } else if (F.id === "x_litosfera") {
    ctx.fillStyle = "#1e1612"; ctx.beginPath(); ctx.moveTo(x, CHAO); ctx.lineTo(x + w * 0.3, H); ctx.lineTo(x + w * 0.7, H); ctx.lineTo(x + w, CHAO); ctx.fill();
    ctx.fillStyle = "#3a2a20"; ctx.beginPath(); ctx.moveTo(x, CHAO); ctx.lineTo(x + w * 0.15, CHAO + 40); ctx.lineTo(x + w * 0.3, H); ctx.lineTo(x, H); ctx.fill();
  } else if (F.id === "cachoeiras") {
    const g = ctx.createLinearGradient(0, CHAO, 0, H); g.addColorStop(0, "#5ab3e0"); g.addColorStop(1, "#1f5f8f");
    ctx.fillStyle = g; ctx.fillRect(x, CHAO + 8, w, H);
    ctx.fillStyle = "#8a8a86"; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO + 18, 12, 6, 0, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = "#2a2622"; ctx.fillRect(x, CHAO, w, H);
  }
}

/* ---------- itens e cartas ---------- */
function desenharItem(tipo, x, y) {
  if (x < -30 || x > W + 30) return;
  const b = Math.sin(G.t * 5 + x * 0.05) * 3; y += b;
  ctx.save(); ctx.translate(x, y);
  switch (tipo) {
    case "goiaba": ctx.fillStyle = "#b5d64c"; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.fillStyle = "#f08080"; ctx.beginPath(); ctx.arc(3, 2, 5, 0, 7); ctx.fill(); ctx.fillStyle = "#3f8a3a"; ctx.fillRect(-1, -15, 3, 6); break;
    case "bilhete": ctx.rotate(-0.2); ctx.fillStyle = "#ffd166"; rr(-13, -9, 26, 18, 3); ctx.fill(); ctx.strokeStyle = "#1d1d1b"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = "#1d1d1b"; ctx.fillRect(-8, -2, 16, 2); ctx.fillRect(-8, 3, 10, 2); break;
    case "sino": ctx.fillStyle = "#e8b931"; ctx.beginPath(); ctx.moveTo(-10, 8); ctx.quadraticCurveTo(-10, -12, 0, -12); ctx.quadraticCurveTo(10, -12, 10, 8); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 10, 3, 0, 7); ctx.fill(); break;
    case "folha": ctx.rotate(G.t * 2 + x); ctx.fillStyle = "#6fcf4a"; ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#2f7a2a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke(); break;
    case "gota": ctx.fillStyle = "#5ec8f2"; ctx.beginPath(); ctx.moveTo(0, -13); ctx.quadraticCurveTo(11, 2, 0, 11); ctx.quadraticCurveTo(-11, 2, 0, -13); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(-3, 2, 3, 0, 7); ctx.fill(); break;
    case "cristal": ctx.fillStyle = "#c9b7f2"; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(9, -2); ctx.lineTo(5, 12); ctx.lineTo(-5, 12); ctx.lineTo(-9, -2); ctx.closePath(); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(-2, -8, 3, 14); break;
  }
  ctx.restore();
}
function desenharCarta(x, y) {
  if (x < -60 || x > W + 60) return;
  const b = Math.sin(G.t * 3) * 6, r = Math.sin(G.t * 2) * 0.12;
  ctx.save(); ctx.translate(x, y + b); ctx.rotate(r);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 60); g.addColorStop(0, "rgba(255,225,120,.75)"); g.addColorStop(1, "rgba(255,225,120,0)");
  ctx.fillStyle = g; ctx.fillRect(-60, -60, 120, 120);
  ctx.fillStyle = "#fff"; rr(-22, -30, 44, 60, 4); ctx.fill(); ctx.strokeStyle = "#1d1d1b"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#e0782f"; ctx.fillRect(-22, -30, 44, 15);
  texto("ATLAS", 0, -22, 9, "#fff", "center", 900, false);
  ctx.fillStyle = "#6da7d3"; ctx.beginPath(); ctx.moveTo(-14, 20); ctx.lineTo(-4, 0); ctx.lineTo(4, 10); ctx.lineTo(10, 2); ctx.lineTo(16, 20); ctx.fill();
  ctx.fillStyle = "#89ac58"; ctx.fillRect(-16, 18, 32, 6);
  ctx.restore();
}

/* ---------- obstáculos ---------- */
function roda(x, y, r, ang = 0) { ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = "#999"; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 7); ctx.fill(); }
function desenharObs(o, x) {
  const y = o.y, w = o.w, h = o.h, s = o.seed;
  ctx.save();
  // sombra
  if (o.tipo === "chao" && !o.cai && !o.periodo) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO + 2, w / 2, 6, 0, 0, 7); ctx.fill(); }
  switch (o.nome) {
    case "trator":
      ctx.fillStyle = s < 0.5 ? "#2f8f3a" : "#c0392b"; rr(x + 10, y + 22, w - 30, 30, 6); ctx.fill();
      ctx.fillRect(x + 50, y, 40, 30); ctx.fillStyle = "#bfe6f5"; ctx.fillRect(x + 56, y + 5, 28, 18);
      ctx.fillStyle = "#555"; ctx.fillRect(x + 18, y + 6, 6, 18);
      roda(x + 70, y + 52, 22); roda(x + 22, y + 60, 14);
      break;
    case "carroca":
      ctx.fillStyle = "#8a5a32"; ctx.fillRect(x + 4, y + 18, w - 8, 22); ctx.fillStyle = "#6b4426"; ctx.fillRect(x + 4, y + 18, w - 8, 4);
      ["#b5d64c", "#e5c84a", "#d9b48a", "#b5d64c"].forEach((c, k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 20 + k * 18, y + 14, 10, 0, 7); ctx.fill(); });
      ctx.strokeStyle = "#6b4426"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y + 32); ctx.lineTo(x - 18, y + 40); ctx.stroke();
      roda(x + w / 2, y + 44, 14);
      break;
    case "agrotoxico": {
      const p = Math.sin(G.t * 4 + s * 9) * 4;
      ctx.fillStyle = "rgba(190,210,60,.85)";
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + 15 + k * 22, y + h / 2 + Math.sin(k + G.t * 3) * 6 + p, 22, 0, 7); ctx.fill(); }
      ctx.fillStyle = "rgba(150,170,30,.9)"; ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 18, 0, 7); ctx.fill();
      texto("☠", x + w / 2, y + h / 2 + 1, 20, "#1d1d1b", "center", 900, false);
      // pulverizador
      ctx.fillStyle = "#555"; ctx.fillRect(x + w / 2 - 2, y + h, 4, CHAO - y - h);
      break;
    }
    case "vagao":
      ctx.fillStyle = s < 0.5 ? "#8e3b2b" : "#3b5f8e"; ctx.fillRect(x, y, w, h - 16);
      ctx.fillStyle = "rgba(255,255,255,.15)"; for (let k = 0; k < 5; k++) ctx.fillRect(x + 8 + k * 28, y + 8, 4, h - 32);
      ctx.fillStyle = "#2a2a2a"; ctx.fillRect(x - 6, y + h - 22, w + 12, 8);
      roda(x + 26, y + h - 8, 10); roda(x + w - 26, y + h - 8, 10);
      break;
    case "dormentes":
      ctx.fillStyle = "#6b4a2b"; for (let k = 0; k < 3; k++) ctx.fillRect(x + k * 4, y + k * 11, w - k * 8, 11);
      ctx.strokeStyle = "#3f2a18"; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) ctx.strokeRect(x + k * 4, y + k * 11, w - k * 8, 11);
      break;
    case "cancela": case "placa": {
      ctx.fillStyle = "#555"; ctx.fillRect(x, y, 10, CHAO - y);
      const comp = 150;
      for (let k = 0; k < comp; k += 20) { ctx.fillStyle = (k / 20) % 2 ? "#fff" : (o.nome === "cancela" ? "#c0392b" : "#f2c94c"); ctx.fillRect(x - comp / 2 + k + 10, y + 6, 20, 16); }
      ctx.strokeStyle = "#1d1d1b"; ctx.lineWidth = 2; ctx.strokeRect(x - comp / 2 + 10, y + 6, comp, 16);
      if (o.nome === "placa") { ctx.fillStyle = "#555"; ctx.fillRect(x - comp / 2 + 10, y + 6, 6, CHAO - y - 6); }
      texto("ABAIXE!", x + 10, y - 10, 11, "#fff", "center", 900);
      break;
    }
    case "carro": {
      const c = ["#d64545", "#3a7bd5", "#f2c94c", "#ffffff", "#2f8f5a"][Math.floor(s * 5)];
      ctx.fillStyle = c; rr(x, y + 16, w, h - 26, 8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + 22, y + 18); ctx.lineTo(x + 38, y); ctx.lineTo(x + 86, y); ctx.lineTo(x + 104, y + 18); ctx.fill();
      ctx.fillStyle = "#bfe6f5"; ctx.beginPath(); ctx.moveTo(x + 30, y + 17); ctx.lineTo(x + 41, y + 4); ctx.lineTo(x + 60, y + 4); ctx.lineTo(x + 60, y + 17); ctx.fill();
      ctx.fillRect(x + 64, y + 4, 18, 13);
      ctx.fillStyle = "#ffe48a"; ctx.fillRect(x + 2, y + 24, 8, 6);
      roda(x + 28, y + h - 10, 11); roda(x + w - 28, y + h - 10, 11);
      break;
    }
    case "bicicleta": case "moto": {
      const pedal = G.t * 12;
      roda(x + 12, y + h - 12, 12); roda(x + w - 12, y + h - 12, 12);
      ctx.strokeStyle = o.nome === "moto" ? "#c0392b" : "#2f6db0"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + 12, y + h - 12); ctx.lineTo(x + w / 2, y + h - 22); ctx.lineTo(x + w - 12, y + h - 12); ctx.moveTo(x + w / 2, y + h - 22); ctx.lineTo(x + 20, y + 20); ctx.stroke();
      if (o.nome === "moto") { ctx.fillStyle = "#c0392b"; rr(x + 20, y + 22, w - 36, 14, 6); ctx.fill(); }
      // ciclista
      ctx.fillStyle = "#e9b48a"; ctx.beginPath(); ctx.arc(x + 26, y + 2, 8, 0, 7); ctx.fill();
      if (o.nome === "moto") { ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(x + 26, y, 9, Math.PI, 0); ctx.fill(); }
      ctx.strokeStyle = "#3a5a8a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 28, y + 10); ctx.lineTo(x + 34, y + 28); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 34, y + 28); ctx.lineTo(x + w / 2 + Math.cos(pedal) * 6, y + h - 22 + Math.sin(pedal) * 6); ctx.stroke();
      break;
    }
    case "quebramola":
      ctx.fillStyle = "#f2c94c"; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO, w / 2, h, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#1d1d1b"; for (let k = 0; k < 4; k++) ctx.fillRect(x + 10 + k * 16, CHAO - 12, 7, 12);
      break;
    case "tronco":
      ctx.fillStyle = "#7a5233"; rr(x, y + 4, w, h - 4, 14); ctx.fill();
      ctx.fillStyle = "#a8794f"; ctx.beginPath(); ctx.ellipse(x + w - 6, y + h / 2 + 2, 8, (h - 4) / 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#5e3d24"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 14, y + 12); ctx.lineTo(x + w - 30, y + 12); ctx.stroke();
      if (FASES[G.fase].rio) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(x - 6, CHAO - 2, w + 12, 4); }
      break;
    case "pedra": case "rocha": {
      const piro = FASES[G.fase].id === "x_pirosfera", lito = FASES[G.fase].id === "x_litosfera";
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, piro ? "#5a4a46" : lito ? "#c99a62" : "#b4b4ae"); g.addColorStop(1, piro ? "#1e1614" : lito ? "#7a4a2e" : "#6e6e68");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, CHAO); ctx.lineTo(x + 6, y + h * 0.35); ctx.lineTo(x + w * 0.4, y); ctx.lineTo(x + w * 0.8, y + h * 0.15); ctx.lineTo(x + w, CHAO); ctx.fill();
      if (piro) { ctx.strokeStyle = "#ff7a1c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w * 0.3, y + h * 0.4); ctx.lineTo(x + w * 0.5, y + h * 0.7); ctx.lineTo(x + w * 0.7, y + h * 0.5); ctx.stroke(); }
      else if (o.nome === "rocha") { ctx.fillStyle = "#6f9a4a"; ctx.beginPath(); ctx.ellipse(x + w * 0.45, y + 4, 18, 6, 0, 0, 7); ctx.fill(); }
      if (FASES[G.fase].rio) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(x - 8, CHAO - 2, w + 16, 4); }
      break;
    }
    case "galho":
      ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x - 20, y - 60); ctx.quadraticCurveTo(x + 20, y + 10, x + w, y + h / 2); ctx.stroke();
      ctx.fillStyle = "#3f8a3a"; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + 10 + k * 24, y + h / 2 + Math.sin(k) * 8, 14, 0, 7); ctx.fill(); }
      texto("ABAIXE!", x + w / 2, y - 14, 11, "#fff", "center", 900);
      break;
    case "palete":
      ctx.fillStyle = "#c79a5a"; ctx.fillRect(x, y + h - 12, w, 12); ctx.fillStyle = "#9a7240"; for (let k = 0; k < 3; k++) ctx.fillRect(x + 4 + k * 28, y + h - 12, 10, 12);
      ctx.fillStyle = "#7fc8ee"; for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { rr(x + 4 + k * 17, y + r * 20, 14, 20, 4); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x + 2, y, w - 4, 3);
      break;
    case "galoes": {
      // pilha de galões de água de 20 litros
      const gal = (gx, gy) => {
        const g = ctx.createLinearGradient(gx, 0, gx + 30, 0); g.addColorStop(0, "#3d9ad6"); g.addColorStop(0.5, "#9fdcf8"); g.addColorStop(1, "#3d9ad6");
        ctx.fillStyle = g; rr(gx, gy + 6, 30, 28, 6); ctx.fill();
        ctx.fillStyle = "#2f7fb8"; ctx.fillRect(gx + 10, gy, 10, 7); ctx.fillStyle = "#e0482f"; ctx.fillRect(gx + 9, gy - 2, 12, 4);
        ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx + 3, gy + 18); ctx.lineTo(gx + 27, gy + 18); ctx.stroke();
      };
      gal(x + 2, y + 28); gal(x + 34, y + 28); gal(x + 18, y - 4);
      break;
    }
    case "caminhao": {
      ctx.fillStyle = "#f4f4f2"; ctx.fillRect(x + 46, y, w - 46, h - 22); ctx.strokeStyle = "#bbb"; ctx.lineWidth = 2; ctx.strokeRect(x + 46, y, w - 46, h - 22);
      ctx.fillStyle = "#2f7fb8"; ctx.fillRect(x + 52, y + 24, w - 58, 14);
      texto("ÁGUA MINERAL", x + 46 + (w - 46) / 2, y + 31, 10, "#fff", "center", 900, false);
      ctx.fillStyle = s < 0.5 ? "#c0392b" : "#2f6db0"; rr(x, y + 26, 50, h - 48, 6); ctx.fill();
      ctx.fillStyle = "#bfe6f5"; ctx.fillRect(x + 6, y + 32, 24, 18);
      ctx.fillStyle = "#2a2a2a"; ctx.fillRect(x - 2, y + h - 26, w + 2, 8);
      roda(x + 24, y + h - 12, 12); roda(x + w - 60, y + h - 12, 12); roda(x + w - 30, y + h - 12, 12);
      break;
    }
    case "empilhadeira":
      ctx.fillStyle = "#f2b417"; rr(x + 24, y + 26, w - 24, h - 40, 6); ctx.fill();
      ctx.strokeStyle = "#333"; ctx.lineWidth = 4; ctx.strokeRect(x + 40, y, 34, 30);
      ctx.fillStyle = "#555"; ctx.fillRect(x + 6, y + 10, 6, h - 18); ctx.fillRect(x - 10, y + h - 14, 22, 5);
      ctx.fillStyle = "#c79a5a"; ctx.fillRect(x - 12, y + h - 30, 26, 16);
      roda(x + 36, y + h - 10, 11); roda(x + w - 14, y + h - 10, 11);
      break;
    case "rolante": {
      ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.ang);
      const g = ctx.createRadialGradient(-8, -8, 4, 0, 0, w / 2); g.addColorStop(0, "#c9c9c3"); g.addColorStop(1, "#6a6a64");
      ctx.fillStyle = g; ctx.beginPath();
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = w / 2 * (0.85 + 0.15 * Math.sin(k * 3.7)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(8, 6); ctx.stroke();
      break;
    }
    case "raiz":
      ctx.strokeStyle = "#5e3d24"; ctx.lineCap = "round";
      for (let k = 0; k < 4; k++) { ctx.lineWidth = 9 - k * 1.5; ctx.beginPath(); ctx.moveTo(x + k * 8, CHAO + 4); ctx.quadraticCurveTo(x + w * 0.4 + k * 6, y - 6 + k * 6, x + w - k * 10, CHAO + 4); ctx.stroke(); }
      ctx.fillStyle = "#3f8a3a"; ctx.beginPath(); ctx.arc(x + w * 0.45, y + 2, 7, 0, 7); ctx.arc(x + w * 0.55, y + 4, 6, 0, 7); ctx.fill();
      break;
    case "matacao": {
      if (!o.caiu) {
        // sombra avisando onde a pedra vai cair
        const perto = clamp((o.y + 160) / (o.alvo + 160), 0, 1);
        ctx.fillStyle = `rgba(0,0,0,${0.12 + perto * 0.25})`; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO + 2, w / 2 * (0.4 + perto * 0.6), 6, 0, 0, 7); ctx.fill();
        if (x < W) texto("!", x + w / 2, CHAO - 20, 22, "#ffd166", "center", 900);
      }
      ctx.translate(x + w / 2, y + h / 2); ctx.rotate(o.caiu ? 0 : G.t * 3);
      const g = ctx.createRadialGradient(-10, -12, 4, 0, 0, w / 2 + 4); g.addColorStop(0, "#d2a878"); g.addColorStop(1, "#6e4630");
      ctx.fillStyle = g; ctx.beginPath();
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = (w / 2) * (0.86 + 0.14 * Math.sin(k * 2.9 + s * 9)); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * (h / w)); }
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#4a2e1c"; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(60,35,20,.6)"; ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(4, 2); ctx.lineTo(16, -4); ctx.stroke();
      break;
    }
    case "lixo": {
      // lixo boiando: sacolas, garrafas PET e um pneu
      ctx.fillStyle = "#1f1f1f"; ctx.beginPath(); ctx.ellipse(x + 22, y + h - 14, 22, 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#555"; ctx.beginPath(); ctx.ellipse(x + 22, y + h - 14, 10, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e8e8e8"; ctx.beginPath(); ctx.arc(x + 52, y + 18, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#cfcfcf"; ctx.fillRect(x + 48, y, 8, 8);
      ctx.save(); ctx.translate(x + 70, y + 26); ctx.rotate(-0.6 + Math.sin(G.t * 3 + s * 5) * 0.2);
      ctx.fillStyle = "rgba(120,200,120,.85)"; rr(-6, -18, 12, 30, 4); ctx.fill(); ctx.fillStyle = "#2f8f3a"; ctx.fillRect(-3, -24, 6, 6); ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(x - 6, CHAO - 2, w + 12, 4);
      break;
    }
    case "onda": {
      const g = ctx.createLinearGradient(0, y, 0, CHAO); g.addColorStop(0, "#d6f1ff"); g.addColorStop(0.35, "#5ab3e0"); g.addColorStop(1, "#2a76b0");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, CHAO);
      ctx.bezierCurveTo(x + w * 0.2, CHAO - h * 0.4, x + w * 0.35, y - 6, x + w * 0.6, y + 4);
      ctx.quadraticCurveTo(x + w * 0.72, y + Math.sin(G.t * 8) * 4, x + w * 0.66, y + h * 0.4);
      ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.5, x + w, CHAO); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + w * 0.45 + k * 9, y + 2 + Math.sin(G.t * 9 + k) * 3, 4, 0, 7); ctx.fill(); }
      break;
    }
    case "jato": {
      // abertura de magma: borbulha antes de soltar o jato
      ctx.fillStyle = "#1e1614"; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO, w / 2 + 10, 12, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#ff7a1c"; ctx.beginPath(); ctx.ellipse(x + w / 2, CHAO - 2, w / 2 - 4, 5, 0, 0, 7); ctx.fill();
      if (o.aviso && !o.ativo) {
        ctx.fillStyle = "#ffd23f"; for (let k = 0; k < 4; k++) { const f = (G.t * 4 + k / 4) % 1; ctx.beginPath(); ctx.arc(x + 10 + k * 12, CHAO - 6 - f * 26, 4 * (1 - f) + 1, 0, 7); ctx.fill(); }
        texto("!", x + w / 2, CHAO - 50, 22, "#ffd166", "center", 900);
      }
      if (o.ativo) {
        const f = ((G.t + o.seed * o.periodo) % o.periodo) / o.dur, alt = h * Math.min(1, f * 5) * (f > 0.8 ? (1 - f) * 5 : 1);
        const g = ctx.createLinearGradient(0, CHAO - alt, 0, CHAO); g.addColorStop(0, "#ffe27a"); g.addColorStop(0.4, "#ff9a1c"); g.addColorStop(1, "#d63a12");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 8, CHAO);
        for (let k = 0; k <= 8; k++) ctx.lineTo(x + 8 + Math.sin(G.t * 30 + k) * 4, CHAO - alt * k / 8);
        ctx.quadraticCurveTo(x + w / 2, CHAO - alt - 26, x + w - 8, CHAO - alt);
        for (let k = 8; k >= 0; k--) ctx.lineTo(x + w - 8 + Math.sin(G.t * 30 + k + 2) * 4, CHAO - alt * k / 8);
        ctx.fill();
        const gl = ctx.createRadialGradient(x + w / 2, CHAO - alt / 2, 5, x + w / 2, CHAO - alt / 2, alt / 1.4 + 10); gl.addColorStop(0, "rgba(255,170,60,.45)"); gl.addColorStop(1, "rgba(255,170,60,0)");
        ctx.fillStyle = gl; ctx.fillRect(x - alt / 1.4, CHAO - alt * 1.3, w + alt * 1.4, alt * 1.4);
      }
      break;
    }
    case "tempestade": {
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#3c4652"); g.addColorStop(1, "#6a7684");
      ctx.fillStyle = g; ctx.fillRect(x + 6, y - 10, w - 12, h - 10);
      ctx.beginPath(); for (let k = 0; k < 4; k++) ctx.arc(x + 14 + k * 26, y + h - 14 + Math.sin(k * 2 + G.t * 2) * 3, 20, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.arc(x + 30, y + h - 24, 8, 0, 7); ctx.fill();
      if (Math.sin(G.t * 7 + s * 20) > 0.97) { ctx.fillStyle = "rgba(255,255,200,.6)"; ctx.fillRect(x, y, w, h); }
      break;
    }
    case "fumaca": {
      // fumaça de gases poluentes subindo de uma chaminé
      ctx.fillStyle = "#555"; ctx.fillRect(x + w / 2 - 14, CHAO - 70, 28, 70); ctx.fillStyle = "#c0392b"; ctx.fillRect(x + w / 2 - 14, CHAO - 62, 28, 6);
      const top = y + 10, n = Math.max(2, Math.floor((CHAO - 70 - top) / 34) + 1);
      for (let k = 0; k < n; k++) {
        const yy = CHAO - 80 - k * 34, r = 26 + Math.sin(G.t * 3 + k) * 4;
        if (yy < top) break;
        ctx.fillStyle = `rgba(${70 + k * 6},${70 + k * 6},${66 + k * 6},.92)`;
        ctx.beginPath(); ctx.arc(x + w / 2 + Math.sin(G.t * 2 + k * 1.3) * 12, yy, r, 0, 7); ctx.arc(x + w / 2 + 18, yy + 8, r * 0.7, 0, 7); ctx.arc(x + w / 2 - 18, yy + 6, r * 0.7, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "rgba(70,70,66,.92)"; ctx.beginPath(); ctx.arc(x + w / 2, top + 10, 30, 0, 7); ctx.arc(x + w / 2 + 22, top + 18, 22, 0, 7); ctx.arc(x + w / 2 - 22, top + 18, 22, 0, 7); ctx.fill();
      texto("CO₂", x + w / 2, top + 14, 11, "#ddd", "center", 900, false);
      break;
    }
    case "raio": {
      // nuvem carregada que solta raios de tempos em tempos
      ctx.fillStyle = "#4a5562"; ctx.beginPath(); ctx.arc(x + 10, 70, 24, 0, 7); ctx.arc(x + 38, 58, 30, 0, 7); ctx.arc(x + 66, 72, 22, 0, 7); ctx.rect(x + 10, 70, 56, 24); ctx.fill();
      if (o.aviso && !o.ativo) { ctx.fillStyle = "rgba(255,240,150,.5)"; ctx.beginPath(); ctx.arc(x + 38, 80, 22 + Math.sin(G.t * 30) * 4, 0, 7); ctx.fill(); texto("!", x + 38, 120, 22, "#ffd166", "center", 900); }
      if (o.ativo) {
        const fim = y + h; ctx.strokeStyle = "#fff6b0"; ctx.lineWidth = 6; ctx.lineJoin = "miter"; ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.moveTo(x + 38, 94);
        let xx = x + 38; for (let yy = 94; yy < fim; yy += 30) { xx = x + 38 + (Math.random() - 0.5) * 26; ctx.lineTo(xx, Math.min(fim, yy + 30)); }
        ctx.stroke(); ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
      }
      break;
    }
    case "enxurrada": {
      const g = ctx.createLinearGradient(0, y, 0, CHAO); g.addColorStop(0, "#c9a36b"); g.addColorStop(1, "#7a5a3a");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, CHAO);
      for (let k = 0; k <= 14; k++) ctx.lineTo(x + k * w / 14, y + 8 + Math.sin(k * 1.3 + G.t * 10) * 6 + (k === 0 || k === 14 ? h - 8 : 0));
      ctx.lineTo(x + w, CHAO); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + 14 + k * 28, y + 10 + Math.sin(k + G.t * 8) * 4, 4, 0, 7); ctx.fill(); }
      break;
    }
  }
  ctx.restore();
}

function posto(x, F) {
  const final = F.id === "serra";
  if (final) {
    // Pico da Caledônia e a nascente
    ctx.fillStyle = "#8f9499"; ctx.beginPath(); ctx.moveTo(x - 80, CHAO); ctx.lineTo(x + 60, CHAO - 120); ctx.lineTo(x + 260, CHAO); ctx.fill();
    ctx.fillStyle = "#5ec8f2"; ctx.beginPath(); ctx.ellipse(x - 20, CHAO - 4, 40, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#555"; ctx.fillRect(x + 58, CHAO - 220, 5, 100);
    ctx.fillStyle = "#e0782f"; ctx.beginPath(); ctx.moveTo(x + 63, CHAO - 220); ctx.lineTo(x + 120, CHAO - 205); ctx.lineTo(x + 63, CHAO - 190); ctx.fill();
    texto("Pico da Caledônia · 2.219 m", x + 60, CHAO - 240, 15, "#fff", "center", 900);
    texto("Nascente", x - 20, CHAO - 24, 12, "#fff", "center", 800);
  } else {
    const larg = Math.max(182, F.nome.length * 9 + 80);
    ctx.fillStyle = "#1d1d1b"; ctx.fillRect(x - 6, CHAO - 170, 10, 170); ctx.fillRect(x + larg - 32, CHAO - 170, 10, 170);
    ctx.fillStyle = F.extra ? "#3a6fa8" : "#e0782f"; ctx.fillRect(x - 14, CHAO - 196, larg, 40);
    texto((F.extra ? "CHEGADA · " : "POSTO · ") + F.nome.toUpperCase(), x - 14 + larg / 2, CHAO - 176, 12, "#fff", "center", 900, false);
  }
}

/* ---------- jogador ---------- */
function jogador(F) {
  const p = G.p;
  const baixo = p.abaixoT > 0 && p.chao;
  if (p.inv > 0 && Math.floor(p.inv * 12) % 2 === 0 && !p.caindo) return barco(F);
  barco(F);
  ctx.save();
  // sombra
  if (!p.caindo) { const d = clamp((CHAO - p.y) / 200, 0, 1); ctx.fillStyle = `rgba(0,0,0,${0.22 * (1 - d)})`; ctx.beginPath(); ctx.ellipse(PX, CHAO + 2, 28 * (1 - d * 0.5), 6, 0, 0, 7); ctx.fill(); }
  const bob = 0;
  ctx.translate(PX, p.y + bob + (F.rio ? Math.sin(G.t * 3) * 2 - 6 : 0));
  ctx.rotate(p.ang);
  let sx = 1, sy = 1;
  if (baixo) { sx = 1.25; sy = 0.55; }
  else if (!p.chao) { sx = 0.92; sy = 1.08; }
  ctx.scale(sx, sy);
  const estado = F.voo && !p.chao ? "voo" : !p.chao ? "pulo" : baixo ? "abaixado" : G.concluida && G.fimT > 0.5 ? "parado" : "corre";
  desenharPersonagem(ctx, personagem.id, G.t, estado);
  ctx.restore();
}
function barco(F) {
  if (!F.rio) return;
  const y = CHAO + Math.sin(G.t * 3) * 2;
  ctx.fillStyle = "#7a5233"; ctx.beginPath(); ctx.moveTo(PX - 90, y - 14); ctx.lineTo(PX + 90, y - 14); ctx.lineTo(PX + 70, y + 12); ctx.lineTo(PX - 74, y + 12); ctx.fill();
  ctx.fillStyle = "#a8794f"; ctx.fillRect(PX - 88, y - 18, 176, 6);
  ctx.fillStyle = "#f3efe2"; ctx.fillRect(PX - 70, y - 50, 40, 32); ctx.fillStyle = "#9a4b2f"; ctx.fillRect(PX - 74, y - 56, 48, 8);
  texto("BATELÃO", PX + 20, y - 2, 10, "#fff", "center", 900, false);
}

/* ---------- HUD ---------- */
function hud(F) {
  // faixa superior
  ctx.fillStyle = "rgba(29,29,27,.78)"; ctx.fillRect(0, 0, W, 44);
  for (let i = 0; i < G.maxVidas; i++) coracao(22 + i * 26, 22, i < G.vidas);
  texto(Math.floor(G.pontos).toLocaleString("pt-BR") + " pts", 22 + G.maxVidas * 26 + 10, 22, 17, "#ffd166", "left", 900, false);
  texto("⏱ " + fmtTempo(G.tempo), 360, 22, 15, "#fff", "left", 700, false);
  // cartas da fase
  for (let i = 0; i < 3; i++) { ctx.fillStyle = G.cartas[G.fase][i] ? "#e0782f" : "rgba(255,255,255,.25)"; rr(470 + i * 20, 11, 15, 22, 2); ctx.fill(); }
  // progresso da fase
  const fr = clamp(G.dist / LEN, 0, 1);
  texto(F.extra ? `Extra · ${F.nome}` : `${G.fase + 1}/${FASES.length} · ${F.nome}`, 548, 15, 11, F.extra ? "#ffd166" : "#fff", "left", 800, false);
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(548, 26, 290, 8);
  ctx.fillStyle = "#89ac58"; ctx.fillRect(548, 26, 290 * fr, 8);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(548 + 290 * fr, 30, 6, 0, 7); ctx.fill();
}
function coracao(x, y, cheio) {
  ctx.save(); ctx.translate(x, y); ctx.scale(0.9, 0.9);
  ctx.fillStyle = cheio ? "#e0483f" : "rgba(255,255,255,.22)";
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-14, -2, -10, -14, 0, -6); ctx.bezierCurveTo(10, -14, 14, -2, 0, 8); ctx.fill();
  ctx.restore();
}

/* =====================================================================
   LAÇO PRINCIPAL
   ===================================================================== */
let ultimo = performance.now();
function laco(agora) {
  const dt = Math.min(0.033, (agora - ultimo) / 1000); ultimo = agora;
  if (G && modo === "correndo") atualizar(dt);
  if (G && ["correndo", "intro", "pausa", "pergunta", "carta"].includes(modo)) {
    if (modo !== "correndo") G.t += dt * 0.3;
    desenhar();
  }
  requestAnimationFrame(laco);
}
requestAnimationFrame(laco);

/* =====================================================================
   TELAS
   ===================================================================== */
function mostrarTela(id) {
  ["tela-inicio", "tela-jogo", "tela-fim", "tela-ranking"].forEach(t => $(t).classList.toggle("oculto", t !== id));
  if (id === "tela-jogo") { ajustar(); }
  window.scrollTo(0, 0);
}

// personagens
const boxP = $("personagens");
PERS.forEach(p => {
  const b = document.createElement("button"); b.type = "button"; b.dataset.id = p.id;
  b.innerHTML = `<span class="ret"><canvas width="240" height="240" aria-hidden="true"></canvas></span><b>${esc(p.nome)}</b>`;
  b.onclick = () => escolherPersonagem(p.id);
  boxP.appendChild(b);
});
function escolherPersonagem(id) {
  personagem = PERS.find(p => p.id === id) || PERS[0];
  boxP.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === personagem.id));
  const X = EXTRAS[personagem.id];
  $("pers-texto").innerHTML = `<b>${esc(personagem.nome)}:</b> ${esc(personagem.texto)}` + (X ? ` <b>Fase extra: ${esc(X.nome)}.</b>` : "") + ` <i>Personagens inspirados nas mascotes do Atlas Macacu (p. 52).</i>`;
  try { localStorage.setItem("travessia_pers", personagem.id); } catch {}
}
$("dificuldades").addEventListener("click", e => {
  const b = e.target.closest("button[data-dif]"); if (!b) return;
  dif = b.dataset.dif;
  $("dificuldades").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
});
$("lista-fases").innerHTML = FASES.map(f => `<li><b>${esc(f.nome)}</b> – ${esc(f.subtitulo)}</li>`).join("") +
  `<li><b>Fase extra</b> – muda conforme o personagem: ${PERS.map(p => esc(EXTRAS[p.id] ? EXTRAS[p.id].nome : "")).filter(Boolean).join(", ")}.</li>`;
// animação dos personagens na tela inicial
function animarMenu(agora) {
  if (!$("tela-inicio").classList.contains("oculto")) {
    const t = agora / 1000;
    boxP.querySelectorAll("button").forEach(b => {
      const c = b.querySelector("canvas"), x = c.getContext("2d");
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
      const sel = b.dataset.id === personagem.id;
      x.fillStyle = "rgba(0,0,0,.16)"; x.beginPath(); x.ellipse(120, 222, 56, 10, 0, 0, 7); x.fill();
      x.translate(120, 218); x.scale(1.75, 1.75);
      desenharPersonagem(x, b.dataset.id, t + b.dataset.id.length * 0.37, sel ? "corre" : "parado");
    });
  }
  requestAnimationFrame(animarMenu);
}
requestAnimationFrame(animarMenu);

function jogar(fase = 0) {
  const nome = $("nome").value.trim();
  if (!nome && !TESTE) { $("nome").focus(); $("nome").placeholder = "Digite seu nome para jogar"; $("nome").scrollIntoView({ block: "center" }); return; }
  try { localStorage.setItem("atlasmacacu_jogador", JSON.stringify({ nome, turma: $("turma").value.trim() })); } catch {}
  mostrarTela("tela-jogo");
  try { if (window.matchMedia("(pointer:coarse)").matches && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch {}
  novaPartida(fase);
}
$("btn-jogar").onclick = () => jogar(0);
$("btn-denovo").onclick = () => jogar(0);
$("btn-menu").onclick = () => mostrarTela("tela-inicio");
$("btn-ranking").onclick = () => { mostrarTela("tela-ranking"); mostrarRanking("ranking-pagina", null, 30); };
$("btn-rank-voltar").onclick = () => mostrarTela("tela-inicio");
$("link-pdf").href = CFG.pdfAtlas || "https://www.atlasmacacu.com.br/";

/* ---------- fim ---------- */
async function fimDeJogo(venceu) {
  if (G.acabou) return;
  G.acabou = true; modo = "fim";
  esconderSobre(); $("toast").classList.add("oculto");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const pontosFinais = Math.round(G.pontos + (venceu ? G.vidas * 200 * DIFS[dif].mult : 0));
  const nCartas = G.cartas.flat().filter(Boolean).length;
  $("fim-tit").innerHTML = venceu ? "Travessia <b>concluída!</b>" : "Fim da <b>travessia</b>";
  $("fim-sub").textContent = venceu
    ? `Você chegou ao Pico da Caledônia, o ponto mais alto de Cachoeiras de Macacu, e completou a fase extra “${FASES[FASES.length - 1].nome}” com ${personagem.nome}! Acertou ${G.acertos} de ${FASES.length * (N_PERG[dif] || 1)} perguntas.`
    : G.fasesFeitas >= BASE
      ? `Você chegou ao Pico da Caledônia! As vidas acabaram na fase extra “${FASES[G.fase].nome}”. Tente de novo para completá-la!`
      : `As vidas acabaram em ${FASES[G.fase].nome}. Você passou por ${G.fasesFeitas} de ${FASES.length} fases. Tente de novo!`;
  $("fim-pontos").textContent = pontosFinais.toLocaleString("pt-BR");
  $("fim-tempo").textContent = fmtTempo(G.tempo);
  $("fim-fases").textContent = `${G.fasesFeitas}/${FASES.length}`;
  $("fim-cartas").textContent = `${nCartas}/${FASES.length * 3}`;
  $("fim-lista").innerHTML = FASES.map((f, i) => f.cartas.map((c, k) => G.cartas[i][k]
    ? `<div class="carta"><span class="ct-fase">${esc(f.nome)}</span><b>${esc(c.titulo)}</b>${esc(c.texto)}<small>Atlas Macacu, p. ${esc(c.pagina)}</small></div>`
    : `<div class="carta falta"><span class="ct-fase">${esc(f.nome)}</span><b>Carta não coletada</b>Leia o Atlas Macacu, p. ${esc(c.pagina)}, para descobrir.</div>`).join("")).join("");
  mostrarTela("tela-fim");
  let meuId = null;
  if (TESTE) { $("fim-salvo").textContent = "Partida de teste (começou por uma fase escolhida): não vai para o ranking."; }
  else {
    $("fim-salvo").textContent = "Salvando no ranking…";
    try {
      const r = await salvar({ nome: $("nome").value.trim().slice(0, 30), turma: $("turma").value.trim().slice(0, 30), pontos: pontosFinais,
        tempo: Math.round(G.tempo * 10) / 10, fases: G.fasesFeitas, cartas: nCartas, personagem: personagem.id, dificuldade: dif });
      meuId = r.id; $("fim-salvo").textContent = r.online ? "Resultado salvo no ranking." : "Resultado salvo no ranking deste computador.";
    } catch (e) { console.error(e); $("fim-salvo").textContent = "Não foi possível salvar no ranking agora."; }
  }
  mostrarRanking("ranking-fim", meuId, 15);
}
async function mostrarRanking(alvo, meuId, limite) {
  const box = $(alvo); box.innerHTML = '<p class="vazio">Carregando…</p>';
  try {
    const l = await listar(limite);
    if (!l.length) { box.innerHTML = '<p class="vazio">Ninguém completou a travessia ainda. Seja o primeiro!</p>'; return; }
    const nomeP = id => (PERS.find(p => p.id === id) || {}).nome || "";
    box.innerHTML = `<table class="ranking"><thead><tr><th>#</th><th>Jogador</th><th>Personagem</th><th>Nível</th><th class="r">Fases</th><th class="r">Pontos</th><th class="r">Tempo</th></tr></thead><tbody>` +
      l.map((r, i) => `<tr class="${r.id === meuId ? "voce" : ""}"><td class="n">${i + 1}º</td><td>${esc(r.nome)}${r.turma ? `<span class="turma">${esc(r.turma)}</span>` : ""}</td><td>${esc(nomeP(r.personagem))}</td><td>${esc((DIFS[r.dificuldade] || {}).nome || "")}</td><td class="r">${r.fases}/${TOTAL}</td><td class="r"><b>${Number(r.pontos).toLocaleString("pt-BR")}</b></td><td class="r">${fmtTempo(r.tempo)}</td></tr>`).join("") +
      "</tbody></table>" + (online() ? "" : '<p class="aviso">Ranking deste computador. O ranking online aparece quando o Firebase estiver configurado em js/config.js.</p>');
  } catch (e) { console.error(e); box.innerHTML = '<p class="vazio">Não foi possível carregar o ranking.</p>'; }
}

/* ---------- início ---------- */
try {
  const j = JSON.parse(localStorage.getItem("atlasmacacu_jogador") || "null");
  if (j) { $("nome").value = j.nome || ""; $("turma").value = j.turma || ""; }
} catch {}
let pSalvo = null; try { pSalvo = localStorage.getItem("travessia_pers"); } catch {}
escolherPersonagem(pSalvo || "lontrilha");
if (params.get("pers")) escolherPersonagem(params.get("pers"));
if (TESTE) { const n = clamp(parseInt(params.get("fase"), 10) - 1 || 0, 0, TOTAL - 1); jogar(n); }
// para testes automatizados
window.__travessia = { get G() { return G; }, get modo() { return modo; }, pular, abaixar, comecarCorrida };
