/* FILO — las teclas de cada acción, que elige quien juega (menú, «Controles»).

   `ajustes.teclas` = { mapa: {accion: [código, código?]}, letras: {código: rótulo} }.
   Un código es el `KeyboardEvent.code` (el lugar de la tecla, no su letra) o
   'M0'…'M4' para los botones del mouse. `letras` guarda lo que dice la tecla en
   el teclado de esa persona: en uno latino, 'Semicolon' es la Ñ.

   Aquí no hay pantalla: lo usan control.js, marcador.js y menu.js. */
export const ACCIONES = [
  ['adelante', 'Adelante', ['KeyW', 'ArrowUp']],
  ['atras', 'Atrás', ['KeyS', 'ArrowDown']],
  ['izquierda', 'Izquierda', ['KeyA', 'ArrowLeft']],
  ['derecha', 'Derecha', ['KeyD', 'ArrowRight']],
  ['salta', 'Saltar', ['Space']],
  ['desliza', 'Deslizarte', ['KeyC']],
  ['tajo', 'Cortar o disparar', ['M0']],
  ['impulso', 'Impulso', ['M2', 'KeyE']],
  ['poder', 'Poder', ['KeyQ']],
  ['recarga', 'Recargar la pistola', ['KeyR']],
  ['reinicia', 'Empezar de nuevo', ['Backspace']],
  ['silencia', 'Silenciar', ['KeyM']],
  ['pausa', 'Pausa', ['KeyP']]
];
export const LUGARES = 2;                                          // teclas por acción
const IDS = ACCIONES.map(a => a[0]);
export const nombreDe = id => ACCIONES.find(a => a[0] === id)[1];

/* Por qué una tecla no sirve ('' = sirve). Ctrl, Alt y Windows abren atajos
   del navegador (Ctrl+W cierra la pestaña) y Esc es siempre la salida. */
export function rechazo(c) {
  if (/^M[0-4]$/.test(c)) return '';
  if (c === 'Escape') return 'Esc siempre pausa.';
  if (/^(Control|Alt|Meta|OS)/.test(c)) return 'Ctrl, Alt y Windows no se pueden usar: junto a otra tecla abren atajos del navegador, y uno cierra la pestaña.';
  if (!/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Enter|Tab|Backspace|Backquote|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Backslash|Comma|Period|Slash|Intl\w+|Insert|Home|End|Page(Up|Down))$/.test(c)) return 'Esa tecla la usa el navegador o el equipo.';
  return '';
}

export const deFabrica = () => Object.fromEntries(ACCIONES.map(([id, , c]) => [id, [...c]]));
/* Lo guardado puede venir de otra versión o roto: se queda lo que sirve, sin
   teclas repetidas, y una acción que falte toma las suyas si están libres. */
export function lee(guardado) {
  const m = guardado && typeof guardado === 'object' && guardado.mapa; if (!m || typeof m !== 'object') return deFabrica();
  const usadas = new Set(), sale = {}, toma = l => l.filter(c => typeof c === 'string' && !rechazo(c) && !usadas.has(c) && usadas.add(c)).slice(0, LUGARES);
  for (const id of IDS) if (Array.isArray(m[id])) sale[id] = toma(m[id].slice(0, LUGARES));
  for (const [id, , c] of ACCIONES) if (!sale[id]) sale[id] = toma(c);
  return sale;
}
export const esDeFabrica = mapa => JSON.stringify(mapa, IDS) === JSON.stringify(deFabrica(), IDS);

/* Pone `c` en un lugar de una acción (`c` vacío lo borra). Si era de otra, esa
   recibe la que había aquí: así nadie se queda sin tecla por un cambio.
   Devuelve el mapa nuevo y a quién se la quitó. */
export function pon(mapa, id, i, c) {
  const n = Object.fromEntries(IDS.map(k => [k, [...mapa[k]]])), antes = n[id][i] || '';
  let de = ''; if (c) for (const k of IDS) { const j = n[k].indexOf(c); if (j >= 0) { de = k; n[k][j] = antes; } }
  n[id][i] = c; for (const k of IDS) n[k] = Array.from(n[k], x => x || '').filter(Boolean);
  return { mapa: n, de: de === id ? '' : de };
}

/* Código → acción, para no buscar en cada tecla. */
export const alReves = mapa => { const r = {}; for (const id of IDS) for (const c of mapa[id]) r[c] = id; return r; };

const NOMBRE = {
  Space: 'Espacio', Enter: 'Enter', Tab: 'Tab', Backspace: 'Retroceso', ShiftLeft: 'Mayús izquierda', ShiftRight: 'Mayús derecha', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Insert: 'Insert', Home: 'Inicio', End: 'Fin', PageUp: 'Re Pág', PageDown: 'Av Pág', NumpadEnter: 'Enter numérico', NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num .',
  M0: 'Clic', M1: 'Clic del medio', M2: 'Clic derecho', M3: 'Botón lateral 1', M4: 'Botón lateral 2',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Backslash: '\\', Comma: ',', Period: '.', Slash: '/', IntlBackslash: '<'
};
/* Lo que dice la tecla en este teclado, si no es lo que diría su código. */
export function letra(e) {
  const k = e.key; if (k === 'Dead') return '´';
  if (/^(Digit|Numpad)/.test(e.code) || NOMBRE[e.code] && !/^(Back(quote|slash)|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Intl)/.test(e.code)) return '';
  return typeof k === 'string' && [...k].length === 1 && k.trim() ? k.toUpperCase() : '';
}
export function rotulo(c, letras) {
  const l = letras && letras[c]; if (typeof l === 'string' && [...l].length === 1) return l;
  return NOMBRE[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}

/* Cómo se nombra cada botón en las ayudas. `marca` envuelve cada tecla, para
   dibujarla después como tecla. */
export function frases(ajuste, marca = x => x) {
  const m = lee(ajuste), l = ajuste && ajuste.letras, r = id => m[id].map(c => marca(rotulo(c, l))), una = id => r(id)[0] || '(sin tecla)', dos = r('impulso');
  return { corre: una('adelante'), mira: 'mouse', salta: una('salta'), desliza: una('desliza'), corta: una('tajo'), impulso: dos.join(' o ') || '(sin tecla)', recarga: una('recarga'), poder: una('poder'), derecha: una('derecha'), avanza: una('adelante'), sigue: 'sin soltar ' + una('adelante') };
}
