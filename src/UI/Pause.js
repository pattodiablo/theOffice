import { G } from '../Core/Game.js';
import { EDITOR } from '../Core/Constants.js';
import { setPauseMuted } from '../Core/Audio.js';
import { pokiBusy } from '../Core/Poki.js';
import { t } from '../Data/i18n.js';
import { keys, joy } from '../Core/Input.js';

// Pausa automática: si el jugador cambia de pestaña, minimiza, bloquea el teléfono o la ventana pierde el foco
// mientras juega, el juego se congela (modo 'pause'), se calla y aparece una pantalla con un botón grande ▶.
// Se sigue tocando ▶, Espacio/Enter o Escape. La tecla P (o Escape) también pausa a mano en PC.
let el, btn;

export function initPause() {
  el = document.createElement('div'); el.id = 'pause'; el.hidden = true;
  el.innerHTML = `<p class="ptitle">${t('PAUSED')}</p><button class="playbtn" id="resumeBtn" aria-label="Resume">▶</button>`;
  document.body.append(el); btn = el.querySelector('#resumeBtn');
  btn.addEventListener('click', resume);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('blur', () => pause());
  addEventListener('pagehide', () => pause());
  addEventListener('keydown', e => {
    if (!el.hidden) { if (/^(Space|Enter|NumpadEnter|Escape|KeyP)$/.test(e.code)) { e.preventDefault(); resume(); } return; }
    if ((e.code === 'KeyP' || e.code === 'Escape') && canPause()) { e.preventDefault(); pause(); }
  }, true);
}

const canPause = () => !EDITOR && G.mode === 'play' && !pokiBusy();

export function pause() {
  if (!el || !el.hidden || !canPause()) return;
  G.mode = 'pause'; el.hidden = false; setPauseMuted(true);
  for (const k in keys) keys[k] = false;                                  // al volver no queda una tecla "pegada"
  joy.id = null; joy.x = joy.y = 0; const j = document.getElementById('joy'); if (j) j.style.display = 'none';
  document.body.classList.add('paused');
}
export function resume() {
  if (!el || el.hidden) return;
  el.hidden = true; document.body.classList.remove('paused'); setPauseMuted(false);
  if (G.mode === 'pause') G.mode = 'play';
}
export const isPaused = () => !!el && !el.hidden;
