import { TR } from './Translations.js';

// Idioma del juego: el del navegador del jugador (lo que recomienda Poki); ?lang=es lo fuerza para probar.
// Los textos se escriben en inglés en el código y t('…') los traduce; si falta una traducción, queda en inglés.
// Para agregar un idioma: un bloque nuevo en Data/Translations.js con las mismas claves en inglés.
export const LANGS = ['en', ...Object.keys(TR)];

function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  const list = [q, ...(navigator.languages || [navigator.language])].filter(Boolean).map(l => l.toLowerCase().split('-')[0]);
  return list.find(l => LANGS.includes(l)) || 'en';
}
export const LANG = detect();
try { document.documentElement.lang = LANG; } catch (e) {}

const D = TR[LANG] || {};
// t('HIT! {n} LEFT', { n: 2 }) → "¡GOLPE! QUEDAN 2"
export function t(s, vars) {
  let r = D[s] ?? s;
  if (vars) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return r;
}
