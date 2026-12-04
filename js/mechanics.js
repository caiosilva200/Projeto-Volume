import { estado, aplicarVolume, aoMudar } from "./state.js";

const $ = (id) => document.getElementById(id);

export const CONFIG = {
  PIXELS_POR_GRAVETO: 300,
  MAX_ITENS: 5,           
  CARENCIA_MS: 2000,
  DECAIMENTO_MS: 2000
};

export const TIPOS = [
  { nome: "graveto", valor: 1 },
  { nome: "tora",    valor: 4 },
  { nome: "tronco",  valor: 10 }
];

let ultimaAtividade = null; 
let ultimoDecaimento = 0;
const msg = (t) => ($("mensagem").textContent = t);


const itens = [];
let acumulado = 0, ultimoPonto = null;

function iniciarM1() {
  const arvore = $("arvore");
  arvore.addEventListener("pointermove", (e) => {
    if (ultimoPonto) acumulado += Math.hypot(e.clientX - ultimoPonto.x, e.clientY - ultimoPonto.y);
    ultimoPonto = { x: e.clientX, y: e.clientY };
    if (acumulado >= CONFIG.PIXELS_POR_GRAVETO) {
      if (itens.length < CONFIG.MAX_ITENS) { acumulado -= CONFIG.PIXELS_POR_GRAVETO; criarItem(0); }
      else acumulado = CONFIG.PIXELS_POR_GRAVETO - 1; 
    }
  });
  arvore.addEventListener("pointerleave", () => { ultimoPonto = null; });
}

function posicaoZona(spot) {
  const z = $("zonaLenha").getBoundingClientRect();
  const c = $("cena").getBoundingClientRect();
  return { left: z.left - c.left + 10 + (spot % 2) * 100, top: z.top - c.top + 10 + Math.floor(spot / 2) * 50 };
}

function criarItem(nivel) {
  const spot = [0, 1, 2, 3, 4, 5].find((s) => !itens.some((i) => Number(i.dataset.spot) === s));
  const tipo = TIPOS[nivel];
  const el = document.createElement("div");
  el.className = "lenha";
  el.textContent = tipo.nome;          
  el.dataset.nivel = nivel;
  el.dataset.spot = spot;
  const pos = posicaoZona(spot);
  el.style.left = `${pos.left}px`;
  el.style.top = `${pos.top}px`;
  el.addEventListener("pointerdown", (e) => arrastar(e, el));
  $("cena").appendChild(el);
  itens.push(el);
  $("lenhaCount").textContent = itens.length;
}

function arrastar(e, el) {
  el.setPointerCapture(e.pointerId);
  el.classList.add("arrastando");
  delete el.dataset.bslot; 
  const cena = $("cena").getBoundingClientRect();
  const dx = e.clientX - cena.left - el.offsetLeft;
  const dy = e.clientY - cena.top - el.offsetTop;
  const fornalha = $("fornalha"), bancada = $("bancada");
  const dentro = (alvo, x, y) => {
    const r = alvo.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const mover = (ev) => {
    el.style.left = `${ev.clientX - cena.left - dx}px`;
    el.style.top = `${ev.clientY - cena.top - dy}px`;
    fornalha.classList.toggle("sobre", dentro(fornalha, ev.clientX, ev.clientY));
    bancada.classList.toggle("sobre", dentro(bancada, ev.clientX, ev.clientY));
  };
  const soltar = (ev) => {
    el.removeEventListener("pointermove", mover);
    el.removeEventListener("pointerup", soltar);
    el.removeEventListener("pointercancel", soltar);
    el.classList.remove("arrastando");
    fornalha.classList.remove("sobre");
    bancada.classList.remove("sobre");
    if (ev.type !== "pointerup") return;
    if (dentro(fornalha, ev.clientX, ev.clientY)) queimar(el);
    else if (dentro(bancada, ev.clientX, ev.clientY)) encaixarNaBancada(el, ev);
  };
  el.addEventListener("pointermove", mover);
  el.addEventListener("pointerup", soltar);
  el.addEventListener("pointercancel", soltar);
}

function queimar(el) {
  const tipo = TIPOS[Number(el.dataset.nivel)];
  removerItem(el);
  aplicarVolume(estado.volume + tipo.valor, { origem: `queimou ${tipo.nome} (+${tipo.valor})` });
  msg(`Fornalha alimentada com ${tipo.nome}.`);
}

function removerItem(el) {
  el.remove();
  const i = itens.indexOf(el);
  if (i >= 0) itens.splice(i, 1);
  $("lenhaCount").textContent = itens.length;
}

function encaixarNaBancada(el, ev) {
  const slots = [...document.querySelectorAll(".slot-bancada")];
  const ocupado = (n) => itens.some((i) => i !== el && i.dataset.bslot === String(n));
  let alvo = slots.findIndex((sl) => {
    const r = sl.getBoundingClientRect();
    return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
  });
  if (alvo < 0 || ocupado(alvo)) alvo = [0, 1].find((n) => !ocupado(n)) ?? -1;
  if (alvo < 0) { 
    const pos = posicaoZona(Number(el.dataset.spot));
    el.style.left = `${pos.left}px`; el.style.top = `${pos.top}px`;
    msg("A bancada só comporta dois itens.");
    return;
  }
  const c = $("cena").getBoundingClientRect();
  const r = slots[alvo].getBoundingClientRect();
  el.style.left = `${r.left - c.left + (r.width - el.offsetWidth) / 2}px`;
  el.style.top = `${r.top - c.top + (r.height - el.offsetHeight) / 2}px`;
  el.dataset.bslot = alvo;
}

const COMANDO_UNIR = "unir";
let buffer = "", timerBuffer = null;

function aoTeclar(e) {
  if (["SELECT", "INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  buffer = (buffer + e.key.toLowerCase()).slice(-12);
  $("bufferTeclas").textContent = buffer;
  clearTimeout(timerBuffer);
  timerBuffer = setTimeout(limparBuffer, 3000);
  if (buffer.endsWith(COMANDO_UNIR)) { unir(); limparBuffer(); }
}
function limparBuffer() { buffer = ""; $("bufferTeclas").textContent = "-"; }

function unir() {
  const naBancada = itens.filter((i) => i.dataset.bslot !== undefined);
  if (naBancada.length < 2) return erroUnir("A bancada precisa de dois itens.");
  const [a, b] = naBancada;
  if (a.dataset.nivel !== b.dataset.nivel) return erroUnir("Itens diferentes não se combinam.");
  const proximo = Number(a.dataset.nivel) + 1;
  if (proximo >= TIPOS.length) return erroUnir(`Não existe item melhor que ${TIPOS[proximo - 1].nome}.`);
  removerItem(a);
  removerItem(b);
  criarItem(proximo);
  $("ultimaUniao").textContent = `${TIPOS[proximo - 1].nome} + ${TIPOS[proximo - 1].nome} = ${TIPOS[proximo].nome}`;
  $("m2-teclado").classList.remove("erro");
  msg(`Combinação feita: ${TIPOS[proximo].nome}.`);
  ultimaAtividade = Date.now(); 
}
function erroUnir(texto) {
  $("m2-teclado").classList.add("erro");
  msg(texto);
}

function tick() {
  const agora = Date.now();
  let situacao;

  if (ultimaAtividade === null) situacao = "aguardando a primeira lenha";
  else if (estado.mutado) situacao = "pausado (mudo)";
  else if (agora - ultimaAtividade < CONFIG.CARENCIA_MS) situacao = "carência";
  else {
    situacao = "ativo";
    if (estado.volume > 0 && agora - ultimoDecaimento >= CONFIG.DECAIMENTO_MS) {
      ultimoDecaimento = agora;
      aplicarVolume(estado.volume - 1, { origem: "decaimento", contar: false });
    }
  }
  $("currentStep").textContent = `Decaimento: ${situacao}`;
}

export function iniciarMecanicas() {
  
  aoMudar((e) => { if (e.ultimaOrigem !== "decaimento") { ultimaAtividade = Date.now(); ultimoDecaimento = Date.now(); } });
  iniciarM1();
  document.addEventListener("keydown", aoTeclar);
  setInterval(tick, 200);
}

export function reiniciarMecanicas() {
  [...itens].forEach(removerItem);
  acumulado = 0; ultimoPonto = null;
  limparBuffer();
  $("ultimaUniao").textContent = "-";
  $("m2-teclado").classList.remove("erro");
  ultimaAtividade = null;
  msg("");
}
