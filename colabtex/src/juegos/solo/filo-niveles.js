/* Los niveles de FILO, para todo lo que no es jugar: el menú, las tablas, las
   medallas, las monedas, los logros y el verificador salen de aquí.

   Las medallas están en milisegundos. Pagan monedas y dan logros, y los dos se
   calculan otra vez en cada visita a partir del tiempo guardado: **una vez
   publicado el juego, un límite solo puede subir (hacerse más fácil), nunca
   bajar**, o alguien perdería monedas que ya gastó. El trazado de cada nivel
   (`juegos/club/filo/niveles/<id>.trazado.js`) lleva los mismos números en
   segundos; `tests/filo-pagina.test.cjs` comprueba que coincidan.

   Los tres primeros enseñan un arma cada uno (`enseña`). El orden de la lista es
   el de jugar; el id no lo dice: `techos4` es el tercero.

   `enObra: true`: ya se puede correr con `?nivel=`, pero la ciudad todavía no
   lo viste. No sale en el menú, no tiene tabla y no se guarda ningún tiempo.
   Al vestirlo se borra aquí y se agrega su pestaña en ranks.js. */
export const NIVELES_FILO = [
  { id: "techos1", n: 1, sector: "Los Techos", nombre: "Nunca pares", enseña: "lo básico, con la katana", medallas: { oro: 60000, plata: 74000, bronce: 98000 } },
  { id: "techos2", n: 2, sector: "Los Techos", nombre: "Más arriba", enseña: "el mazo", medallas: { oro: 58000, plata: 72000, bronce: 97000 } },
  { id: "techos4", n: 3, sector: "Los Techos", nombre: "A quemarropa", enseña: "la pistola", medallas: { oro: 50000, plata: 64000, bronce: 88000 } },
  { id: "techos3", n: 4, sector: "Los Techos", nombre: "El tren de la lluvia", medallas: { oro: 54000, plata: 68000, bronce: 92000 } }
];
/* «Sin fin» no tiene meta ni medallas: compiten los metros (`puntos`). */
export const SINFIN_FILO = { id: "sinfin", n: "∞", sector: "Toda la ciudad", nombre: "Sin fin", infinito: true };
export const MEDALLAS_FILO = ["oro", "plata", "bronce"];
export const nivelFilo = id => id === SINFIN_FILO.id ? SINFIN_FILO : NIVELES_FILO.find(x => x.id === id) || null;
export const categoriaFilo = id => "club-filo-" + id;
export const nivelDeCategoriaFilo = c => { const m = /^club-filo-([a-z0-9]+)$/.exec(String(c || "")); const n = m && nivelFilo(m[1]); return n && !n.enObra ? n : null; };
/* "oro", "plata", "bronce" o "" (terminado sin medalla). */
export function medallaFilo(id, ms) {
  const n = nivelFilo(id), t = Number(ms);
  if (!n || !n.medallas || !Number.isFinite(t) || t <= 0) return "";
  return MEDALLAS_FILO.find(m => t <= n.medallas[m]) || "";
}
/* Lo que paga un nivel según tu mejor tiempo: terminarlo, y cada medalla una
   vez (el oro incluye las otras dos). Repetirlo no paga: solo mejorar. */
export const PAGO_FILO = { termina: 40, bronce: 30, plata: 60, oro: 120 };
/* «Sin fin» paga por llegar más lejos: cada distancia, una sola vez. */
export const PAGO_SINFIN = [[250, 30], [600, 50], [1200, 80], [2500, 120]];
export function monedasFilo(cat, ms, puntos = 0) {
  const n = nivelDeCategoriaFilo(cat);
  if (n && n.infinito) return PAGO_SINFIN.reduce((s, [m, p]) => s + (Number(puntos) >= m ? p : 0), 0);
  if (!n || !(Number(ms) > 0)) return 0;
  const m = medallaFilo(n.id, ms), p = PAGO_FILO;
  return p.termina + (m ? p.bronce : 0) + (m === "plata" || m === "oro" ? p.plata : 0) + (m === "oro" ? p.oro : 0);
}
/* 0:48,35: así se lee un tiempo en el juego, en la tabla y en los avisos. */
export function relojFilo(ms) {
  const c = Math.max(0, Math.floor((Number(ms) || 0) / 10 + 1e-6));
  return `${Math.floor(c / 6000)}:${String(Math.floor(c / 100) % 60).padStart(2, "0")},${String(c % 100).padStart(2, "0")}`;
}
/* Una fila de la tabla en palabras: metros en «Sin fin», tiempo en los niveles. */
export const esSinfin = cat => cat === categoriaFilo(SINFIN_FILO.id);
export const marcaFilo = (cat, f) => esSinfin(cat) ? `${Math.floor(Number(f.puntos) || 0).toLocaleString("es-CL")} m` : relojFilo(f.tiempo);
