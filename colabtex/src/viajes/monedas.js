"use strict";
/* ============================================================
   Viajes — monedas

   Todo el dinero viaja como ENTEROS en la unidad menor de su moneda
   (centavos de dólar, pesos chilenos sin decimales, yenes…). Con
   decimales en coma flotante, 0,1 + 0,2 no da 0,3 y un viaje de cien
   gastos terminaba con saldos de «$0,01» que nadie debía. Con enteros,
   lo que pagan y lo que le toca a cada uno suman exactamente el total.

   `DEC` son los decimales que se usan DE VERDAD, que no siempre son los
   de la ISO: el peso colombiano, la rupia indonesia y el forinto tienen
   dos en la norma y cero en la calle, y un reparto en centavos de peso
   colombiano solo estorba.

   Puro (sin DOM ni Firebase) salvo `tasasDeHoy`, que usa fetch y
   localStorage si existen: se prueba desde Node.
   ============================================================ */

/* [código, nombre, decimales] — las de Sudamérica primero, que es de
   donde sale casi todo viaje de este sitio. */
export const MONEDAS = [
  ["CLP", "Peso chileno", 0], ["ARS", "Peso argentino", 2], ["PEN", "Sol peruano", 2],
  ["BOB", "Boliviano", 2], ["BRL", "Real brasileño", 2], ["UYU", "Peso uruguayo", 2],
  ["PYG", "Guaraní paraguayo", 0], ["COP", "Peso colombiano", 0], ["VES", "Bolívar venezolano", 2],
  ["USD", "Dólar estadounidense", 2], ["EUR", "Euro", 2], ["MXN", "Peso mexicano", 2],
  ["GBP", "Libra esterlina", 2], ["CAD", "Dólar canadiense", 2], ["AUD", "Dólar australiano", 2],
  ["NZD", "Dólar neozelandés", 2], ["CHF", "Franco suizo", 2], ["JPY", "Yen japonés", 0],
  ["CNY", "Yuan chino", 2], ["KRW", "Won surcoreano", 0], ["HKD", "Dólar de Hong Kong", 2],
  ["SGD", "Dólar de Singapur", 2], ["TWD", "Nuevo dólar taiwanés", 0], ["THB", "Baht tailandés", 2],
  ["VND", "Dong vietnamita", 0], ["IDR", "Rupia indonesia", 0], ["MYR", "Ringgit malayo", 2],
  ["PHP", "Peso filipino", 2], ["INR", "Rupia india", 2], ["LKR", "Rupia de Sri Lanka", 2],
  ["NPR", "Rupia nepalí", 2], ["AED", "Dírham de EAU", 2], ["SAR", "Riyal saudí", 2],
  ["QAR", "Riyal catarí", 2], ["ILS", "Nuevo séquel", 2], ["JOD", "Dinar jordano", 3],
  ["TRY", "Lira turca", 2], ["EGP", "Libra egipcia", 2], ["MAD", "Dírham marroquí", 2],
  ["TND", "Dinar tunecino", 3], ["ZAR", "Rand sudafricano", 2], ["KES", "Chelín keniano", 2],
  ["TZS", "Chelín tanzano", 0], ["SEK", "Corona sueca", 2], ["NOK", "Corona noruega", 2],
  ["DKK", "Corona danesa", 2], ["ISK", "Corona islandesa", 0], ["PLN", "Esloti polaco", 2],
  ["CZK", "Corona checa", 2], ["HUF", "Forinto húngaro", 0], ["RON", "Leu rumano", 2],
  ["BGN", "Lev búlgaro", 2], ["RSD", "Dinar serbio", 0], ["UAH", "Grivna ucraniana", 2],
  ["GEL", "Lari georgiano", 2], ["CRC", "Colón costarricense", 0], ["GTQ", "Quetzal", 2],
  ["HNL", "Lempira", 2], ["NIO", "Córdoba nicaragüense", 2], ["PAB", "Balboa panameño", 2],
  ["DOP", "Peso dominicano", 2], ["CUP", "Peso cubano", 2], ["JMD", "Dólar jamaicano", 2],
  ["XCD", "Dólar del Caribe Oriental", 2], ["XOF", "Franco CFA (BCEAO)", 0], ["XPF", "Franco CFP", 0]
];

const POR_CODIGO = new Map(MONEDAS.map(m => [m[0], m]));

export const esMoneda = cod => typeof cod === "string" && /^[A-Z]{3}$/.test(cod);
export const decimales = cod => { const m = POR_CODIGO.get(cod); return m ? m[2] : 2; };
export const nombreMoneda = cod => { const m = POR_CODIGO.get(cod); return m ? m[1] : cod; };
const escala = cod => 10 ** decimales(cod);

/* Número «humano» (12,5) → entero en la unidad menor (1250). */
export const aMenor = (monto, cod) => Math.round(Number(monto) * escala(cod));
/* Entero en la unidad menor → número «humano». */
export const deMenor = (n, cod) => Number(n) / escala(cod);

/* ---------- formato ----------
   «es-CL» a propósito: el sitio es chileno y así el peso sale «$12.500»
   y el dólar «US$12,50», que se distinguen a simple vista. */
const FORMATOS = new Map();
function formateador(cod, dec) {
  const k = cod + dec;
  if (!FORMATOS.has(k)) {
    let f;
    try {
      f = new Intl.NumberFormat("es-CL", { style: "currency", currency: cod, minimumFractionDigits: dec, maximumFractionDigits: dec });
    } catch (e) {
      const n = new Intl.NumberFormat("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      f = { format: x => cod + " " + n.format(x) };
    }
    FORMATOS.set(k, f);
  }
  return FORMATOS.get(k);
}
/* Entero en unidad menor → «$12.500». `signo: true` antepone «+» a lo positivo. */
export function formato(menor, cod, { signo = false } = {}) {
  const dec = decimales(cod);
  /* El signo va delante del símbolo («−$1.500»): «es-CL» lo pone detrás
     («$-1.500»), que se lee mal. */
  const txt = formateador(cod, dec).format(Math.abs(deMenor(menor, cod))).replace(/\u00a0/g, " ");
  return menor < 0 ? "−" + txt : signo && menor > 0 ? "+" + txt : txt;
}
/* El número sin símbolo, para rellenar un campo de texto («12500», «12,5»). */
export function aTexto(menor, cod) {
  const dec = decimales(cod);
  const x = deMenor(menor, cod);
  return dec ? x.toFixed(dec).replace(/\.?0+$/, "").replace(".", ",") : String(Math.round(x));
}

/* ---------- lectura de lo que escribe la gente ----------
   «12.500» es doce mil quinientos en Chile y doce y medio en EE. UU.; no
   hay forma de saberlo sin mirar la moneda. Reglas:
   - con punto Y coma, el decimal es el que va último («1.234,56», «1,234.56»);
   - un separador repetido es de miles («1.234.567»);
   - uno solo seguido de exactamente 3 cifras es de miles si la moneda no
     tiene decimales («12.500» CLP) y decimal si los tiene… salvo que sean
     más de los que admite («1,234» USD = mil doscientos treinta y cuatro);
   - en cualquier otro caso es decimal («12,5», «3.99»).
   Admite además sumas y restas simples («12000+3500-500»), que es lo que
   hace la gente con la boleta en la mano. Devuelve NaN si no es un número. */
export function leerMonto(texto, cod) {
  const t = String(texto == null ? "" : texto).replace(/[\s$€£¥₩₹]|[A-Za-z]{1,3}\$?/g, "");
  if (!t) return NaN;
  const partes = t.match(/[+-]?[^+-]+/g);
  if (!partes || partes.join("") !== t) return NaN;
  let suma = 0;
  for (const p of partes) {
    const signo = p[0] === "-" ? -1 : 1;
    const n = leerUno(p.replace(/^[+-]/, ""), cod);
    if (!Number.isFinite(n)) return NaN;
    suma += signo * n;
  }
  return Math.round(suma * escala(cod)) / escala(cod);
}
function leerUno(t, cod) {
  if (!/^[\d.,]+$/.test(t) || !/\d/.test(t)) return NaN;
  const dec = decimales(cod);
  const ip = t.lastIndexOf("."), ic = t.lastIndexOf(",");
  let entero = t, frac = "";
  if (ip >= 0 && ic >= 0) {
    const i = Math.max(ip, ic);
    entero = t.slice(0, i); frac = t.slice(i + 1);
  } else if (ip >= 0 || ic >= 0) {
    const sep = ip >= 0 ? "." : ",";
    const trozos = t.split(sep);
    if (trozos.length > 2) { entero = trozos.join(""); }
    else {
      const despues = trozos[1];
      /* Tres cifras detrás son miles, salvo en las monedas de tres
         decimales (dinar jordano o tunecino), donde son milésimas. */
      if (despues.length === 3 && trozos[0].length > 0 && dec !== 3) entero = trozos.join("");
      else { entero = trozos[0]; frac = despues; }
    }
  }
  entero = entero.replace(/[.,]/g, "");
  if (/[.,]/.test(frac)) return NaN;
  const n = Number((entero || "0") + (frac ? "." + frac : ""));
  return Number.isFinite(n) ? n : NaN;
}

/* ---------- tipos de cambio ----------
   La tasa de un gasto es cuánto vale UNA unidad de su moneda en la
   moneda del viaje («1 USD = 935,12 CLP»), y queda guardada en el gasto:
   el dólar de mañana no cambia lo que costó el almuerzo de ayer.

   Se pide UNA tabla con base USD y se cruza (tasa = r[base] / r[moneda]),
   no una tabla por moneda: con base CLP la API da 0.001476 por dólar —
   cuatro cifras — y el cruce desde USD conserva seis o siete. Una vez al
   día por navegador, en localStorage. open.er-api.com es gratuita, sin
   clave y con CORS abierto. */
const URL_TASAS = "https://open.er-api.com/v6/latest/USD";
const CLAVE_TASAS = "viajes.tasasUSD";

export function cruzar(tabla, de, a) {
  if (de === a) return 1;
  if (!tabla || !tabla[de] || !tabla[a]) return null;
  return redondeaTasa(tabla[a] / tabla[de]);
}
/* Siete cifras significativas: más es ruido, menos se nota con el yen. */
export function redondeaTasa(x) {
  if (!(x > 0) || !Number.isFinite(x)) return null;
  return Number(x.toPrecision(7));
}

let pidiendo = null;
export async function tasasDeHoy() {
  const hoy = new Date().toISOString().slice(0, 10);
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE_TASAS) || "null");
    if (guardada && guardada.dia === hoy && guardada.r) return guardada;
  } catch (e) { /* sin localStorage o JSON roto: se pide */ }
  if (!pidiendo) {
    pidiendo = fetch(URL_TASAS).then(r => r.json()).then(j => {
      if (j.result !== "success" || !j.rates) throw new Error("respuesta sin tasas");
      const t = { dia: hoy, r: j.rates, fuente: j.time_last_update_utc || "" };
      try { localStorage.setItem(CLAVE_TASAS, JSON.stringify(t)); } catch (e) { /* lleno */ }
      return t;
    }).finally(() => { pidiendo = null; });
  }
  return pidiendo;
}
