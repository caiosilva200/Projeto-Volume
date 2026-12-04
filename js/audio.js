const player = document.getElementById("player");

export function definirVolume(percentual) {
  const valor = Math.max(0, Math.min(100, percentual));
  player.volume = valor / 100; 
}


export function atualizarAudio(estado) {
  player.muted = estado.mutado;
  definirVolume(estado.volume);
}

export function iniciarAudio() {
  player.play().catch((erro) => console.warn("Não foi possível tocar o áudio:", erro));
}

export function pararAudio() {
  player.pause();
  player.currentTime = 0;
}