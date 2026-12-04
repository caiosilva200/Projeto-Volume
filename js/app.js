import { estado, aoMudar, reiniciar } from "./state.js";
import { atualizarAudio, iniciarAudio, pararAudio } from "./audio.js";
import { iniciarMecanicas, reiniciarMecanicas } from "./mechanics.js";

const $ = (id) => document.getElementById(id);

function atualizarInterface(e) {
  $("currentVolume").textContent = e.volume;
  $("volumeBar").style.width = `${e.volume}%`;
  
  $("actionsCount").textContent = e.acoes;
  $("historyList").replaceChildren(...[...e.historico].reverse().slice(0, 10).map((h) => {
    const li = document.createElement("li");
    li.textContent = `${h.instante.toLocaleTimeString("pt-BR")} - ${h.valor}% (${h.origem})`;
    return li;
  }));
}

aoMudar(atualizarAudio);     
aoMudar(atualizarInterface);

$("startAudio").addEventListener("click", iniciarAudio);
$("stopAudio").addEventListener("click", pararAudio);

$("resetBtn").addEventListener("click", () => { reiniciar(); reiniciarMecanicas(); });

iniciarMecanicas();
atualizarAudio(estado);
atualizarInterface(estado);