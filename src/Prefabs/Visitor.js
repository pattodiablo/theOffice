import { G } from '../Core/Game.js';
import { VISIT } from '../Settings.js';
import { makeVisitor, dropVisitor, visitor } from './Agent.js';
import { flowFrom } from '../World/Navigation.js';
import { doorSound, arrivalChime } from '../Core/Audio.js';

// Guardia visitante (piso 1): convierte la espera del ascensor en la lección del juego, sin palabras.
// Llamas al ascensor → suena el timbre, se abren las puertas y sale un guardia (de práctica) → patrulla un rato
// (si te ve: "!", semáforo en rojo, te busca… pero no te atrapa) → vuelve al ascensor, las puertas se cierran
// → el ascensor sigue bajando VISIT.after segundos y llega vacío para ti.
let phase = 'off', t = 0;          // off · wait (contando hasta abrir) · out (patrulla) · leave (volviendo) · done

const doorPoint = () => { const [x, y] = G.EXIT.point(5.5, -4); return [x, y]; };   // justo adentro, frente a la puerta

export function syncVisitor() {
  const v = G.level?.visitor;
  if (!v || !v.path?.length || !G.exitOk) { dropVisitor(); phase = 'off'; return; }
  makeVisitor([doorPoint(), ...v.path]); resetVisitor();
}
// el guardia está afuera (para la flecha guía: señala el escondite)
export const visitorOut = () => phase === 'out' || phase === 'leave';
export function resetVisitor() { phase = visitor ? 'idle' : 'off'; t = 0; G.visitDoor = false; G.elevHold = false; if (visitor) visitor.away = true; }

export function updateVisitor(dt) {
  if (phase === 'off' || !visitor) return;
  t += dt;
  if (phase === 'idle' && G.elev === 'calling') { phase = 'wait'; t = 0; G.elevHold = true; }
  else if (phase === 'wait' && t > VISIT.delay) {                     // ding, se abren las puertas y aparece
    phase = 'out'; t = 0; arrivalChime(); G.visitDoor = true;
    const [x, y] = doorPoint(); Object.assign(visitor, { x, y, wp: 1, dir: 1, state: 'patrol', wait: 0, meter: 0, away: false });
    visitor.ang = Math.atan2(visitor.path[1][1] - y, visitor.path[1][0] - x);
  }
  else if (phase === 'out' && t > .9 && G.visitDoor && Math.hypot(visitor.x - visitor.path[0][0], visitor.y - visitor.path[0][1]) > 8) { G.visitDoor = false; }   // ya salió: cierra
  else if (phase === 'out' && t > VISIT.stay) {
    if (visitor.state === 'ko') { finish(); return; }                 // lo noqueaste: el ascensor no lo espera
    phase = 'leave'; t = 0; visitor.state = 'leave'; visitor.leaveField = flowFrom(...visitor.path[0]);
  }
  else if (phase === 'leave') {
    if (!G.visitDoor && Math.hypot(visitor.x - visitor.path[0][0], visitor.y - visitor.path[0][1]) < 10) { G.visitDoor = true; doorSound(); }   // le abren
    if (visitor.away || t > 12) finish();
  }
}
function finish() {
  phase = 'done'; if (visitor.state !== 'ko') visitor.away = true;
  if (G.visitDoor) { G.visitDoor = false; doorSound(); }
  G.elevHold = false; G.elevT = Math.min(G.elevT, VISIT.after);
}
