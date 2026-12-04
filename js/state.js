export const estado = {
  volume: 20,            
  volumeAnterior: 20,
  mutado: false,
  acoes: 0,
  inicio: Date.now(),
  historico: [],
  ultimaOrigem: "inicio"
};

const ouvintes = [];
export function aoMudar(fn) { ouvintes.push(fn); }
const notificar = () => ouvintes.forEach((fn) => fn(estado));

export function aplicarVolume(novoVolume, { origem = "manual", contar = true } = {}) {
  const valor = Math.round(Math.max(0, Math.min(100, Number(novoVolume))));
  if (Number.isNaN(valor)) return;
  estado.volumeAnterior = estado.volume;
  estado.volume = valor;
  estado.ultimaOrigem = origem;
  if (contar) {
    estado.acoes++;
    estado.historico.push({ valor, origem, instante: new Date() });
    if (estado.historico.length > 50) estado.historico.shift();
  }
  notificar();
}

export function reiniciar() {
  Object.assign(estado, {
    volume: 20, volumeAnterior: 20, mutado: false, acoes: 0, inicio: Date.now(),
    historico: [], ultimaOrigem: "reinicio"
  });
  notificar();
}
