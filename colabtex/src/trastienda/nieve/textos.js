/* Lo que va escrito en el nivel 7 (la cumbre). Mismas formas que fondo/textos.js. */
export const NOTAS7 = [
  ["Salí de urgencias y afuera era un cerro. No hay calle ni autos, y ya no se ve la ciudad.", "La huella sube. Cuando oigas venir el viento, métete debajo de uno de los que cantan.", "— Nora"],
  ["Son altísimos y no se mueven. Creí que eran estatuas, hasta que uno bajó la cabeza.", "No corras cerca de ellos. No los alumbres."],
  ["Debajo está tibio y huele a pieza cerrada. A los pocos segundos baja la cara y te mira.", "No lo mires a los ojos. Mira el suelo, mira las plumas. Se aburre antes que tú."],
  ["Hay unos que no cantan. Tienen los ojos negros enteros, y abren más los brazos.", "Al lado había gente de pie, con capas blancas. Les hablé un rato. Adentro de la capucha no hay nadie."],
  ["Conté las pisadas que suben: muchas. Las que bajan: ninguna.", "Los que dejé atrás ya no están donde los dejé."],
  ["Solo se mueven cuando no se ve. Cuando se despeja están más cerca, y están mirando.", "No hacen nada. Eso es lo peor. No hacen nada."],
  ["Arriba hay una puerta parada en la nieve, sin casa. Es de una cámara de frío, y al fondo se oye música de supermercado.", "Me salió algo blanco en los brazos. No duele. Te espero adentro. Si ves una capa con mi linterna, sigue de largo.", "— N."],
];
export const PORQUE_NIEVE = {
  frio: "Te congelaste a la intemperie. Cuando empiece el viento, sigue el canto y métete debajo.", mudo: "Ese no cantaba. Los de ojos negros no cobijan a nadie.", ojos: "Lo miraste a los ojos demasiado rato. Debajo, mira para otro lado.",
  corre: "No les gusta que corran cerca. Pasa caminando.", luz: "No les gusta la linterna.",
};
const cuantas = est => { let u = 0; for (const j of est.jug) if (j.vivo) u = Math.max(u, est.mapa.cerro.donde(j.x, j.z).u); return u; };
export const NIVEL7 = {
  nombre: "La cumbre", lema: "La salida de urgencias da a un cerro. Arriba hay unos pájaros altísimos que cantan. Cuando venga el viento blanco, el único lugar tibio es debajo de ellos.", carga: ["Abriendo las puertas de urgencias", "Juntando nubes", "Peinando las plumas"],
  cosa: ["ventisca", "ventiscas"], de: 5, usa: { cobijo: "Mantén para meterte bajo sus plumas", fueraP: "Salir", arriba: "Mantén para abrir la puerta", helada: "La puerta está congelada" },
  pistas: { inicio: "Sube por la huella.", sigue: "Sigue subiendo.", aviso: "Viene el viento. Sigue el canto y métete debajo.", blanco: "¡Te estás congelando! Sigue el canto.", abajo: "Quédate debajo. No lo mires a los ojos.", sal: "Ya pasó. Puedes salir.", cima: "Abre la puerta. No te des vuelta." },
  avisos: { viene: "Se viene el viento blanco.", canto: "El canto dice dónde están. Métete debajo de uno.", entra: "Está tibio. No le mires los ojos.", mira: "Te está mirando a los ojos.", pasa: "Se despejó.", detras: "Los de atrás se movieron.", molesta: "Lo estás molestando.", corre: "Camina. No les gusta que corran.", luz: "Apaga la linterna.", helada: "La puerta está congelada. Espera a que pase el viento.", cima: "El viento paró. Ya no cantan.", frio: "Se te están durmiendo las manos.", otro: "se metió debajo de uno", vuelve: "Despertaste más abajo, en la huella. Alguien te dejó ahí." },
  aguanta: ["Calor", "Congelándote", "", ""], entrada: "Hay un papel en la nieve.",
  sale: "Cierras la puerta y el silencio cambia: ahora suena música de supermercado. Estás en una cámara de frío, entre cajas de helado. Al sacudirte la nieve de la manga cae una pluma, y no estaba encima: estaba prendida.", queda: "Por fin está tibio. Desde aquí se ve bien la huella, y se ve subir gente. Tienes puesta una capa blanca. No recuerdas en qué momento dejaste de tener frío.",
  hechos: est => est.nie.n,
  pista(est) { const P = this.pistas, o = est.nie, j = est.jug[est.yo]; if (o.modo === "cima") return P.cima; if (j.bajo >= 0) return o.modo === "calma" ? P.sal : P.abajo; if (o.modo === "aviso") return P.aviso; if (o.modo === "blanco") return P.blanco; return o.n ? P.sigue : P.inicio; },
  avance: est => [est.nie.modo, est.nie.n, Math.floor(cuantas(est) * 12)].join(),
  resumen: est => [["Subiste", (est.fin === "sale" ? 100 : Math.min(99, Math.round(cuantas(est) * 100))) + " %"], ["Vientos blancos", String(est.nie.n)]],
  barra: (est, j) => (j.frio > 0.12 ? { v: 1 - j.frio, t: j.frio > 0.6 ? "Te estás congelando" : "Calor" } : null),
};
export const REGLAS7 = [
  "Sube por la huella hasta la puerta de la cumbre. Cada tanto se viene el viento blanco: no se ve nada y afuera te congelas. Métete debajo de las plumas de un pájaro y espera. El canto te dice dónde están. No lo mires a los ojos cuando baje la cara.",
  "Los que no cantan tienen los ojos negros: quien se mete debajo de uno no sale. No corras cerca de ellos ni los alumbres. Los que dejas atrás te siguen, pero solo cuando no se ve.",
];
export const CAMBIA7 = [["Usar", "Usar, meterse bajo las plumas"]];
