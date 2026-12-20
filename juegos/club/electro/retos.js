/* Electrodle: los tres retos que no son «adivina cuál es», puros.
   - Bandas: un Mastermind del código de colores de una resistencia.
   - Circuito: calcular una corriente, un voltaje o una resistencia
     equivalente de un circuito dibujado.
   - Conexiones: separar 16 fichas en cuatro grupos de cuatro.
   Cada reto sale de una semilla entera: la del día viene de la fecha y la
   de la práctica, del azar. Sin DOM, para comprobarlo desde Node
   (tests/electro.test.cjs). UMD: `ElectroRetos` en la página, `module.exports`
   en Node. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.ElectroRetos = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const elige = (l, rng) => l[Math.floor(rng() * l.length)];
  function baraja(lista, rng) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /* Tres cifras significativas, con coma decimal. */
  const num = x => Number(Number(x).toPrecision(3)).toLocaleString("es-CL", { maximumFractionDigits: 3 });
  function ohmios(r) {
    if (r >= 1e6) return `${num(r / 1e6)} MΩ`;
    if (r >= 1e3) return `${num(r / 1e3)} kΩ`;
    return `${num(r)} Ω`;
  }

  /* ================= Bandas =================
     Una resistencia de cuatro bandas: dos cifras, multiplicador y
     tolerancia. El código es una cadena de cuatro caracteres, cada uno el
     índice del color en base 12 («472a» = amarillo, violeta, rojo, dorado
     = 4,7 kΩ ±5 %). El objetivo siempre es de la serie E12. */
  const COLORES = [
    { n: "Negro", c: "#1b1b1b" }, { n: "Café", c: "#7a4a1e" }, { n: "Rojo", c: "#d32f2f" },
    { n: "Naranjo", c: "#f57c00" }, { n: "Amarillo", c: "#fbc02d" }, { n: "Verde", c: "#2e7d32" },
    { n: "Azul", c: "#1565c0" }, { n: "Violeta", c: "#7b1fa2" }, { n: "Gris", c: "#8d8d8d" },
    { n: "Blanco", c: "#f4f4f4" }, { n: "Dorado", c: "#c9a227" }, { n: "Plateado", c: "#b9c2cb" }
  ];
  const TOLERANCIA = { 1: 1, 2: 2, 10: 5, 11: 10 };   // color → ±%
  /* Los colores que admite cada banda. */
  const PERMITIDOS = [[1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6], [1, 2, 10, 11]];
  const NOMBRE_BANDA = ["1.ª cifra", "2.ª cifra", "Multiplicador", "Tolerancia"];
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  const INTENTOS_BANDAS = 6;
  const deCodigo = s => String(s).split("").map(ch => parseInt(ch, 12));
  const aCodigo = l => l.map(i => i.toString(12)).join("");
  const codigoValido = s => typeof s === "string" && s.length === 4 && deCodigo(s).every((c, i) => PERMITIDOS[i].includes(c));
  const valor = s => { const [a, b, m] = deCodigo(s); return (10 * a + b) * Math.pow(10, m); };
  const textoBandas = s => `${ohmios(valor(s))} ±${TOLERANCIA[deCodigo(s)[3]]} %`;
  function bandasDe(semilla) {
    const r = mulberry32(semilla), m = elige(E12, r);
    return aCodigo([Math.floor(m / 10), m % 10, Math.floor(r() * 6), elige(PERMITIDOS[3], r)]);
  }
  /* Como Wordle: verde en su lugar; amarillo, el color está en otra banda
     (contando cuántas veces está); gris, no está. La flecha compara solo
     el valor, sin la tolerancia. */
  function comparaBandas(intento, objetivo) {
    const a = deCodigo(intento), o = deCodigo(objetivo), e = ["no", "no", "no", "no"], resto = [];
    a.forEach((c, i) => { if (c === o[i]) e[i] = "si"; else resto.push(o[i]); });
    a.forEach((c, i) => { if (e[i] === "si") return; const k = resto.indexOf(c); if (k >= 0) { e[i] = "casi"; resto.splice(k, 1); } });
    const va = valor(intento), vo = valor(objetivo);
    return { e, flecha: vo > va ? "↑" : vo < va ? "↓" : "=" };
  }

  /* ================= Circuito =================
     Cinco topologías de resistencias con una fuente. Se pide la corriente
     de la fuente, la resistencia que ve la fuente o un voltaje. */
  const VALORES_R = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000];
  const FUENTES = [5, 9, 12, 15, 24];
  const INTENTOS_CIRCUITO = 6;
  const par = (a, b) => a * b / (a + b);
  const TOPOLOGIAS = {
    serieparalelo: { n: 3, req: R => R[0] + par(R[1], R[2]),
      v: (V, R) => ({ et: "V₂", val: V * par(R[1], R[2]) / (R[0] + par(R[1], R[2])), dice: "el voltaje en R2 y R3, que están en paralelo", como: "I · (R2 ∥ R3)" }),
      pasos: R => [`R2 ∥ R3 = ${ohmios(par(R[1], R[2]))}`, `Req = R1 + R2 ∥ R3 = ${ohmios(R[0] + par(R[1], R[2]))}`] },
    divisor: { n: 3, req: R => R[0] + par(R[1], R[2]),
      v: (V, R) => ({ et: "Vout", val: V * par(R[1], R[2]) / (R[0] + par(R[1], R[2])), dice: "Vout, el voltaje en la carga R3", como: "I · (R2 ∥ R3)" }),
      pasos: R => [`R2 ∥ R3 = ${ohmios(par(R[1], R[2]))}`, `Req = R1 + R2 ∥ R3 = ${ohmios(R[0] + par(R[1], R[2]))}`] },
    paralelo: { n: 3, req: R => 1 / (1 / R[0] + 1 / R[1] + 1 / R[2]),
      pasos: R => [`1/Req = 1/R1 + 1/R2 + 1/R3`, `Req = ${ohmios(1 / (1 / R[0] + 1 / R[1] + 1 / R[2]))}`] },
    escalera: { n: 4, req: R => R[0] + par(R[1], R[2] + R[3]),
      v: (V, R) => { const ra = par(R[1], R[2] + R[3]), va = V * ra / (R[0] + ra);
        return { et: "V₄", val: va * R[3] / (R[2] + R[3]), dice: "el voltaje en R4", como: `V₂ · R4 / (R3 + R4), con V₂ = I · (R2 ∥ (R3 + R4)) = ${num(va)} V` }; },
      pasos: R => [`R3 + R4 = ${ohmios(R[2] + R[3])}`, `R2 ∥ (R3 + R4) = ${ohmios(par(R[1], R[2] + R[3]))}`, `Req = R1 + R2 ∥ (R3 + R4) = ${ohmios(R[0] + par(R[1], R[2] + R[3]))}`] },
    serie: { n: 3, req: R => R[0] + R[1] + R[2],
      v: (V, R) => ({ et: "V₂", val: V * R[1] / (R[0] + R[1] + R[2]), dice: "el voltaje en R2", como: "I · R2" }),
      pasos: R => [`Req = R1 + R2 + R3 = ${ohmios(R[0] + R[1] + R[2])}`] }
  };
  function circuitoDe(semilla) {
    const r = mulberry32(semilla), topo = elige(Object.keys(TOPOLOGIAS), r), T = TOPOLOGIAS[topo];
    const R = Array.from({ length: T.n }, () => elige(VALORES_R, r)), V = elige(FUENTES, r);
    const req = T.req(R), opciones = ["I", "Req"].concat(T.v ? ["V"] : []);
    const pide = topo === "divisor" ? "V" : elige(opciones, r);
    let resp, unidad, et, dice, pasos = T.pasos(R);
    if (pide === "I") { resp = V / req * 1000; unidad = "mA"; et = "I"; dice = "la corriente que entrega la fuente"; pasos = pasos.concat(`I = V / Req = ${V} V / ${ohmios(req)} = ${num(resp)} mA`); }
    else if (pide === "Req") { unidad = req >= 1000 ? "kΩ" : "Ω"; resp = unidad === "kΩ" ? req / 1000 : req; et = "Req"; dice = "la resistencia equivalente que ve la fuente"; }
    else {
      const v = T.v(V, R); resp = v.val; unidad = "V"; et = v.et; dice = v.dice;
      pasos = pasos.concat(`I = V / Req = ${num(V / req * 1000)} mA`, `${et} = ${v.como} = ${num(resp)} V`);
    }
    return { topo, R, V, pide, et, dice, unidad, resp, pasos };
  }
  /* ================= Circuito, segunda era =================
     Desde `RENOVACION` (motor.js): dos topologías más, más valores y
     fuentes, y una pregunta más, la potencia que entrega la fuente. Los
     días anteriores siguen con `circuitoDe`. */
  const TOPOLOGIAS2 = Object.assign({}, TOPOLOGIAS, {
    doble: { n: 4, req: R => R[0] + par(R[1], R[2]) + R[3],
      v: (V, R) => { const rp = par(R[1], R[2]); return { et: "V₃", val: V * rp / (R[0] + rp + R[3]), dice: "el voltaje en R3 (que está en paralelo con R2)", como: "I · (R2 ∥ R3)" }; },
      pasos: R => [`R2 ∥ R3 = ${ohmios(par(R[1], R[2]))}`, `Req = R1 + R2 ∥ R3 + R4 = ${ohmios(R[0] + par(R[1], R[2]) + R[3])}`] },
    ramas: { n: 4, req: R => par(R[0] + R[1], R[2] + R[3]),
      v: (V, R) => ({ et: "V₄", val: V * R[3] / (R[2] + R[3]), dice: "el voltaje en R4", como: "V · R4 / (R3 + R4), porque cada rama tiene todo el voltaje de la fuente" }),
      pasos: R => [`R1 + R2 = ${ohmios(R[0] + R[1])}`, `R3 + R4 = ${ohmios(R[2] + R[3])}`, `Req = (R1 + R2) ∥ (R3 + R4) = ${ohmios(par(R[0] + R[1], R[2] + R[3]))}`] }
  });
  const VALORES_R2 = [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000, 1200, 1500, 1800, 2200, 2700, 3300, 3900, 4700, 5600, 6800, 8200, 10000];
  const FUENTES2 = [3.3, 5, 6, 9, 12, 15, 18, 24];
  function circuitoDe2(semilla) {
    const r = mulberry32(semilla), topo = elige(Object.keys(TOPOLOGIAS2), r), T = TOPOLOGIAS2[topo];
    const R = Array.from({ length: T.n }, () => elige(VALORES_R2, r)), V = elige(FUENTES2, r);
    const req = T.req(R), opciones = ["I", "Req", "P"].concat(T.v ? ["V", "V"] : []);
    const pide = elige(topo === "divisor" ? ["V", "V", "P"] : opciones, r);
    let resp, unidad, et, dice, pasos = T.pasos(R);
    const Vt = String(V).replace(".", ",");
    if (pide === "I") { resp = V / req * 1000; unidad = "mA"; et = "I"; dice = "la corriente que entrega la fuente"; pasos = pasos.concat(`I = V / Req = ${Vt} V / ${ohmios(req)} = ${num(resp)} mA`); }
    else if (pide === "Req") { unidad = req >= 1000 ? "kΩ" : "Ω"; resp = unidad === "kΩ" ? req / 1000 : req; et = "Req"; dice = "la resistencia equivalente que ve la fuente"; }
    else if (pide === "P") {
      const mw = V * V / req * 1000;
      unidad = mw >= 1000 ? "W" : "mW"; resp = unidad === "W" ? mw / 1000 : mw; et = "P"; dice = "la potencia que entrega la fuente";
      pasos = pasos.concat(`P = V² / Req = (${Vt} V)² / ${ohmios(req)} = ${num(resp)} ${unidad}`);
    } else {
      const v = T.v(V, R); resp = v.val; unidad = "V"; et = v.et; dice = v.dice;
      pasos = pasos.concat(`I = V / Req = ${num(V / req * 1000)} mA`, `${et} = ${v.como} = ${num(resp)} V`);
    }
    return { topo, R, V, pide, et, dice, unidad, resp, pasos };
  }

  /* Un número escrito con coma o punto; nada más. */
  function leeNumero(s) {
    const t = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(",", ".");
    if (!/^\d+(\.\d+)?$|^\.\d+$/.test(t) || t.length > 14) return NaN;
    return parseFloat(t);
  }
  /* Verde a menos de 1,5 % (el redondeo de tres cifras cabe), amarillo a
     menos de 10 %; la flecha dice hacia dónde está la respuesta. */
  function evaluaCircuito(intento, resp) {
    const x = leeNumero(intento);
    if (!Number.isFinite(x)) return null;
    const err = (x - resp) / resp, a = Math.abs(err);
    return { e: a <= 0.015 ? "si" : a <= 0.10 ? "casi" : "no", flecha: a <= 0.015 ? "" : resp > x ? "↑" : "↓", err };
  }

  /* ================= Conexiones =================
     Cada día salen cuatro grupos, uno de cada nivel (1 fácil … 4 retorcido),
     y cuatro fichas de cada uno. Ninguna ficha se repite en todo el banco,
     así que la solución es única; `choca` separa grupos que el mismo día
     se prestarían a confusión (Ohm el apellido y Ohmio la unidad). */
  const GRUPOS = [
    { id: "unidades", nivel: 1, t: "Unidades del SI", f: ["Ohmio", "Voltio", "Amperio", "Faradio", "Henrio", "Vatio", "Hercio", "Culombio"], choca: ["apellidos"] },
    { id: "prefijos", nivel: 1, t: "Prefijos del SI", f: ["Kilo", "Mega", "Giga", "Mili", "Micro", "Nano", "Pico", "Tera"] },
    { id: "instrumentos", nivel: 1, t: "Instrumentos de medida", f: ["Multímetro", "Osciloscopio", "Amperímetro", "Voltímetro", "Óhmetro", "Vatímetro", "Frecuencímetro"] },
    { id: "renovables", nivel: 1, t: "Energías renovables", f: ["Solar", "Eólica", "Hidráulica", "Geotérmica", "Mareomotriz", "Biomasa"] },
    { id: "compuertas", nivel: 2, t: "Compuertas lógicas", f: ["AND", "OR", "NAND", "NOR", "XOR", "XNOR", "NOT"] },
    { id: "protocolos", nivel: 2, t: "Protocolos de comunicación", f: ["I2C", "SPI", "UART", "CAN", "USB", "Ethernet", "RS-232", "Bluetooth"], choca: ["familias"] },
    { id: "ondas", nivel: 2, t: "Formas de onda", f: ["Senoidal", "Cuadrada", "Triangular", "Diente de sierra", "Pulso"] },
    { id: "semiconductores", nivel: 2, t: "Materiales semiconductores", f: ["Silicio", "Germanio", "Arseniuro de galio", "Carburo de silicio", "Nitruro de galio"] },
    { id: "terminales", nivel: 3, t: "Terminales de un transistor", f: ["Base", "Colector", "Emisor", "Compuerta", "Drenador", "Surtidor"] },
    { id: "motor", nivel: 3, t: "Partes de un motor", f: ["Rotor", "Estator", "Escobillas", "Conmutador", "Devanado", "Entrehierro"] },
    { id: "metales", nivel: 3, t: "Metales conductores", f: ["Cobre", "Plata", "Oro", "Aluminio", "Latón"] },
    { id: "capacitores", nivel: 3, t: "Tipos de capacitor", f: ["Cerámico", "Electrolítico", "Tantalio", "Poliéster", "Mica"] },
    { id: "colores", nivel: 4, t: "Colores del código de resistencias", f: ["Café", "Naranjo", "Violeta", "Gris", "Dorado", "Plateado", "Amarillo"] },
    { id: "apellidos", nivel: 4, t: "Apellidos con ley propia", f: ["Ohm", "Kirchhoff", "Lenz", "Coulomb", "Faraday", "Joule", "Ampère"], choca: ["unidades"] },
    { id: "filtros", nivel: 4, t: "Respuestas de filtro", f: ["Butterworth", "Chebyshev", "Bessel", "Elíptico", "Gaussiano"] },
    { id: "familias", nivel: 4, t: "Familias lógicas", f: ["TTL", "CMOS", "ECL", "RTL", "DTL"], choca: ["protocolos"] }
  ];
  const MAX_ERRORES = 4;
  function conexionesDe(semilla) {
    const r = mulberry32(semilla);
    let grupos;
    for (let k = 0; k < 50; k++) {
      grupos = [1, 2, 3, 4].map(n => elige(GRUPOS.filter(g => g.nivel === n), r));
      if (!grupos.some(g => (g.choca || []).some(c => grupos.some(h => h.id === c)))) break;
    }
    const sel = grupos.map(g => ({ id: g.id, t: g.t, nivel: g.nivel, f: baraja(g.f, r).slice(0, 4) }));
    return { grupos: sel, fichas: baraja(sel.flatMap(g => g.f), r) };
  }
  /* Un intento son cuatro índices de ficha, ordenados: «0-3-7-12». */
  const intentoValido = s => typeof s === "string" && /^\d{1,2}(-\d{1,2}){3}$/.test(s) &&
    (l => new Set(l).size === 4 && l.every(i => i >= 0 && i < 16) && l.join("-") === s)(s.split("-").map(Number).sort((a, b) => a - b));
  const claveIntento = l => l.slice().sort((a, b) => a - b).join("-");
  /* Qué grupo es un intento (o −1) y cuántas fichas tiene del que más tiene. */
  function evaluaConexiones(c, intento) {
    const idx = intento.split("-").map(Number), nombres = idx.map(i => c.fichas[i]);
    let mejor = 0, grupo = -1;
    c.grupos.forEach((g, k) => { const n = nombres.filter(x => g.f.includes(x)).length; if (n > mejor) mejor = n; if (n === 4) grupo = k; });
    return { grupo, mejor };
  }
  function estadoConexiones(c, intentos) {
    const hallados = [], errores = [];
    for (const s of intentos) { const v = evaluaConexiones(c, s); if (v.grupo >= 0) { if (!hallados.includes(v.grupo)) hallados.push(v.grupo); } else errores.push(s); }
    return { hallados, errores: errores.length, gano: hallados.length === 4, perdio: errores.length >= MAX_ERRORES };
  }

  /* ================= Conexiones, segunda era =================
     Desde `RENOVACION` (motor.js) el diario sale de este banco, mucho más
     grande, y los días anteriores siguen con `GRUPOS` tal cual (el
     verificador antitrampas rehace el historial de cada cuenta).
     Aquí una ficha SÍ puede estar en dos grupos: es lo que da las trampas
     (Volta y Voltio, Rosa entre los colores). La solución sigue siendo
     única porque cada ficha que sale en el tablero pertenece a uno solo de
     los cuatro grupos del día: la que está en dos de ellos no sale. Las
     listas tienen que ser completas frente a las fichas de los otros
     grupos; si dos categorías se pisan en el sentido y no en la lista,
     van en `choca` (en ambos sentidos basta con uno). Dos grupos del mismo
     nivel nunca salen juntos.
     Un grupo nuevo va al final de su nivel con `desde: "AAAA-MM-DD"`. */
  const GRUPOS2 = [
    // ---- nivel 1: la categoría se ve de lejos ----
    { id: "unidades", nivel: 1, t: "Unidades eléctricas del SI", f: ["Ohmio", "Voltio", "Amperio", "Faradio", "Henrio", "Vatio", "Culombio", "Siemens", "Tesla", "Weber", "Hercio"] },
    { id: "prefijos", nivel: 1, t: "Prefijos del SI", f: ["Kilo", "Mega", "Giga", "Tera", "Peta", "Mili", "Micro", "Nano", "Pico", "Femto"] },
    { id: "instrumentos", nivel: 1, t: "Instrumentos de medida", f: ["Multímetro", "Osciloscopio", "Amperímetro", "Voltímetro", "Óhmetro", "Vatímetro", "Frecuencímetro", "Megóhmetro"] },
    { id: "renovables", nivel: 1, t: "Energías renovables", f: ["Solar", "Eólica", "Hidráulica", "Geotérmica", "Mareomotriz", "Biomasa", "Undimotriz"] },
    { id: "norenovables", nivel: 1, t: "Energías no renovables", f: ["Carbón", "Petróleo", "Gas natural", "Diésel", "Uranio", "Fuel oil"] },
    { id: "particulas", nivel: 1, t: "Partículas subatómicas", f: ["Electrón", "Protón", "Neutrón", "Fotón", "Positrón", "Muon", "Neutrino", "Quark"] },
    { id: "conectores", nivel: 1, t: "Conectores", f: ["USB-C", "USB", "HDMI", "RJ45", "BNC", "XLR", "Jack de 3,5 mm", "DB9", "Molex"] },
    { id: "herramientas", nivel: 1, t: "En el taller de electrónica", f: ["Cautín", "Estaño", "Protoboard", "Alicate", "Pelacables", "Malla desoldante", "Flux", "Pistola de calor"] },
    { id: "placas", nivel: 1, t: "Placas de desarrollo", f: ["Arduino", "Raspberry Pi", "ESP32", "Micro:bit", "BeagleBone", "Teensy"] },
    { id: "pantallas", nivel: 1, t: "Tecnologías de pantalla", f: ["LCD", "OLED", "Plasma", "CRT", "Tinta electrónica", "MicroLED", "QLED"] },
    { id: "ampolletas", nivel: 1, t: "Tipos de ampolleta", f: ["Incandescente", "Halógena", "Fluorescente", "Ahorradora", "Vapor de sodio", "Haluro metálico", "LED"] },
    { id: "pasivos", nivel: 1, t: "Componentes pasivos", f: ["Resistencia", "Capacitor", "Inductor", "Transformador", "Potenciómetro", "Termistor", "Fusible"], choca: ["sensores"] },
    // ---- nivel 2 ----
    { id: "colores", nivel: 2, t: "Colores del código de resistencias", f: ["Negro", "Café", "Rojo", "Naranjo", "Amarillo", "Verde", "Azul", "Violeta", "Gris", "Blanco", "Dorado", "Plateado"] },
    { id: "compuertas", nivel: 2, t: "Compuertas lógicas", f: ["AND", "OR", "NAND", "NOR", "XOR", "XNOR", "NOT", "Buffer"] },
    { id: "protocolos", nivel: 2, t: "Protocolos de comunicación", f: ["I2C", "SPI", "UART", "CAN", "USB", "Ethernet", "RS-232", "Bluetooth", "Wi-Fi", "Zigbee", "LoRa"], choca: ["familias"] },
    { id: "ondas", nivel: 2, t: "Formas de onda", f: ["Senoidal", "Cuadrada", "Triangular", "Diente de sierra", "Pulso", "Escalón", "Impulso"] },
    { id: "semiconductores", nivel: 2, t: "Materiales semiconductores", f: ["Silicio", "Germanio", "Arseniuro de galio", "Carburo de silicio", "Nitruro de galio", "Fosfuro de indio"] },
    { id: "memorias", nivel: 2, t: "Tipos de memoria", f: ["RAM", "ROM", "EEPROM", "Flash", "SRAM", "DRAM", "EPROM", "Caché"] },
    { id: "modulaciones", nivel: 2, t: "Modulaciones", f: ["AM", "FM", "PWM", "QAM", "PSK", "FSK", "ASK", "OFDM"] },
    { id: "bandas", nivel: 2, t: "Bandas de radio", f: ["HF", "VHF", "UHF", "SHF", "LF", "MF", "EHF", "VLF"] },
    { id: "baterias", nivel: 2, t: "Químicas de batería", f: ["Litio-ion", "Plomo-ácido", "Níquel-cadmio", "Níquel-metal hidruro", "Alcalina", "LiPo", "Zinc-carbón"] },
    { id: "aislantes", nivel: 2, t: "Materiales aislantes", f: ["Vidrio", "Mica", "Teflón", "Caucho", "Porcelana", "PVC", "Baquelita"], choca: ["capacitores"] },
    { id: "sensores", nivel: 2, t: "Sensores", f: ["Termistor", "Fotorresistencia", "Termopar", "Acelerómetro", "Giroscopio", "Encoder", "Galga extensométrica", "Sensor Hall"] },
    { id: "encapsulados", nivel: 2, t: "Encapsulados de chip", f: ["DIP", "SOIC", "QFP", "BGA", "TO-220", "SOT-23", "TO-92", "QFN"] },
    { id: "transistores", nivel: 2, t: "Tipos de transistor", f: ["BJT", "MOSFET", "JFET", "IGBT", "Darlington", "HEMT", "Fototransistor"] },
    { id: "cables", nivel: 2, t: "Tipos de cable", f: ["Coaxial", "Par trenzado", "Fibra óptica", "Cable plano", "Apantallado", "Multifilar"] },
    { id: "perifericos", nivel: 2, t: "Periféricos de un microcontrolador", f: ["ADC", "DAC", "GPIO", "DMA", "Timer", "Watchdog", "Comparador"] },
    { id: "empresas", nivel: 2, t: "Empresas de electrónica", f: ["Intel", "AMD", "Nvidia", "Qualcomm", "Texas Instruments", "Siemens", "Philips", "Samsung", "Bosch", "Sony"], choca: ["pilas"] },
    { id: "tiposmotor", nivel: 2, t: "Tipos de motor eléctrico", f: ["Paso a paso", "Brushless", "Servomotor", "Universal", "De inducción", "Síncrono", "Lineal"] },
    { id: "diodos", nivel: 2, t: "Tipos de diodo", f: ["Zener", "Schottky", "LED", "Varicap", "Túnel", "Láser", "Fotodiodo"] },
    { id: "eda", nivel: 2, t: "Programas para diseñar circuitos", f: ["KiCad", "Eagle", "Altium", "LTspice", "Proteus", "Multisim", "Fritzing"], choca: ["hdl"] },
    // ---- nivel 3 ----
    { id: "terminales", nivel: 3, t: "Terminales de un transistor", f: ["Base", "Colector", "Emisor", "Compuerta", "Drenador", "Surtidor"] },
    { id: "motor", nivel: 3, t: "Partes de un motor", f: ["Rotor", "Estator", "Escobillas", "Conmutador", "Devanado", "Entrehierro", "Eje", "Rodamiento"] },
    { id: "metales", nivel: 3, t: "Metales que conducen en un circuito", f: ["Cobre", "Plata", "Oro", "Aluminio", "Latón", "Estaño", "Tungsteno"] },
    { id: "capacitores", nivel: 3, t: "Tipos de capacitor", f: ["Cerámico", "Electrolítico", "Tantalio", "Poliéster", "Mica", "Polipropileno", "Supercondensador"] },
    { id: "teoremas", nivel: 3, t: "Teoremas de circuitos", f: ["Thévenin", "Norton", "Superposición", "Millman", "Tellegen", "Máxima transferencia", "Reciprocidad"] },
    { id: "trafo", nivel: 3, t: "Partes de un transformador", f: ["Primario", "Secundario", "Núcleo", "Devanado", "Chapas", "Aislamiento"] },
    { id: "pila", nivel: 3, t: "Partes de una pila", f: ["Ánodo", "Cátodo", "Electrolito", "Separador", "Borne", "Carcasa"] },
    { id: "flipflops", nivel: 3, t: "Tipos de flip-flop", f: ["SR", "JK", "D", "T"] },
    { id: "bases", nivel: 3, t: "Sistemas de numeración", f: ["Binario", "Octal", "Decimal", "Hexadecimal"] },
    { id: "griegas", nivel: 3, t: "Letras griegas de la electricidad", f: ["Omega", "Mu", "Tau", "Phi", "Rho", "Sigma", "Épsilon", "Lambda", "Beta"] },
    { id: "filtros", nivel: 3, t: "Tipos de filtro", f: ["Pasa bajos", "Pasa altos", "Pasa banda", "Rechaza banda", "Notch", "Pasa todo"] },
    { id: "respuestas", nivel: 3, t: "Respuestas de filtro", f: ["Butterworth", "Chebyshev", "Bessel", "Elíptico", "Gaussiano", "Linkwitz-Riley"] },
    { id: "familias", nivel: 3, t: "Familias lógicas", f: ["TTL", "CMOS", "ECL", "RTL", "DTL", "BiCMOS"] },
    { id: "tamanos", nivel: 3, t: "Tamaños de pila", f: ["AA", "AAA", "C", "D", "9 V", "CR2032", "AAAA"] },
    { id: "pcb", nivel: 3, t: "Partes de una placa impresa", f: ["Pista", "Vía", "Pad", "Serigrafía", "Máscara antisoldante", "Plano de tierra"] },
    { id: "tablero", nivel: 3, t: "En el tablero eléctrico de la casa", f: ["Automático", "Diferencial", "Fusible", "Barra de tierra", "Interruptor general", "Contactor"] },
    { id: "leyes", nivel: 3, t: "Apellidos con ley propia", f: ["Ohm", "Kirchhoff", "Lenz", "Coulomb", "Faraday", "Ampère", "Gauss", "Biot"], choca: ["personas"] },
    { id: "ruido", nivel: 3, t: "Tipos de ruido", f: ["Blanco", "Rosa", "Térmico", "De disparo", "Flicker", "Avalancha"] },
    { id: "conexion", nivel: 3, t: "Formas de conectar", f: ["Serie", "Paralelo", "Estrella", "Triángulo", "Mixta"] },
    { id: "cgs", nivel: 3, t: "Unidades que no son del SI", f: ["Gauss", "Maxwell", "Oersted", "Gilbert", "Statvoltio", "Abamperio"], choca: ["personas"] },
    { id: "hdl", nivel: 3, t: "Lenguajes para describir hardware", f: ["VHDL", "Verilog", "SystemVerilog", "Chisel"] },
    // ---- nivel 4: juegos de palabras y cultura ----
    { id: "pokemon", nivel: 4, t: "Pokémon de tipo eléctrico", f: ["Pikachu", "Raichu", "Jolteon", "Zapdos", "Magnemite", "Voltorb", "Electabuzz", "Ampharos", "Pichu"] },
    { id: "electrico", nivel: 4, t: "Van antes de «eléctrico»", f: ["Campo", "Arco", "Auto", "Choque", "Cerco", "Piano", "Bajo", "Motor"] },
    { id: "tesla", nivel: 4, t: "Van con «de Tesla»", f: ["Bobina", "Torre", "Válvula", "Turbina"] },
    { id: "faraday", nivel: 4, t: "Van con «de Faraday»", f: ["Jaula", "Constante", "Disco", "Efecto", "Ley"] },
    { id: "micro", nivel: 4, t: "Van después de «micro»", f: ["Controlador", "Procesador", "Ondas", "Chip", "Fono", "Segundo"] },
    { id: "foto", nivel: 4, t: "Van después de «foto»", f: ["Diodo", "Transistor", "Celda", "Resistencia", "Voltaica", "Multiplicador"] },
    { id: "termo", nivel: 4, t: "Van después de «termo»", f: ["Par", "Metro", "Dinámica", "Eléctrica", "Grafía"] },
    { id: "electro", nivel: 4, t: "Van después de «electro»", f: ["Imán", "Válvula", "Cardiograma", "Doméstico", "Shock", "Química", "Magnetismo"] },
    { id: "personas", nivel: 4, t: "Personas que dieron nombre a una unidad", f: ["Volta", "Watt", "Hertz", "Henry", "Tesla", "Weber", "Siemens", "Ohm", "Ampère", "Coulomb", "Faraday", "Gauss", "Maxwell", "Oersted"] },
    { id: "animales", nivel: 4, t: "Animales que sienten o dan electricidad", f: ["Anguila", "Raya torpedo", "Tiburón", "Ornitorrinco", "Pez elefante", "Abejorro"] },
    { id: "pedales", nivel: 4, t: "Efectos de guitarra eléctrica", f: ["Distorsión", "Overdrive", "Fuzz", "Wah-wah", "Delay", "Reverb", "Chorus"] },
    { id: "centrales", nivel: 4, t: "Centrales hidroeléctricas de Chile", f: ["Ralco", "Pangue", "Rapel", "Colbún", "El Toro", "Pehuenche", "Antuco", "Alto Maipo"] },
    { id: "pilas", nivel: 4, t: "Marcas de pilas", f: ["Duracell", "Energizer", "Varta", "Rayovac", "Eveready"] }
  ];
  const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const chocan = (a, b) => (a.choca || []).includes(b.id) || (b.choca || []).includes(a.id);
  /* Las fichas de `g` que pueden salir junto a `otros`: las que no están en
     ninguno de ellos. */
  const propias = (g, otros) => g.f.filter(x => !otros.some(h => h !== g && h.f.some(y => norm(y) === norm(x))));
  const grupos2En = (nivel, fecha) => GRUPOS2.filter(g => g.nivel === nivel && (!g.desde || !fecha || g.desde <= fecha));
  /* Arma el tablero con los cuatro grupos ya elegidos. */
  function armaConexiones(grupos, r) {
    const sel = grupos.map(g => ({ id: g.id, t: g.t, nivel: g.nivel, f: baraja(propias(g, grupos), r).slice(0, 4) }));
    return { grupos: sel, fichas: baraja(sel.flatMap(g => g.f), r) };
  }
  /* ¿Este grupo cabe con los ya elegidos? */
  const cabe = (g, elegidos) => !elegidos.some(h => chocan(g, h)) && propias(g, elegidos.concat(g)).length >= 4 &&
    elegidos.every(h => propias(h, elegidos.concat(g)).length >= 4);
  /* El del día `k` (días desde la renovación): en cada nivel, una vuelta
     barajada por todos sus grupos, así que uno vuelve recién cuando
     salieron los demás de su nivel. Si no cabe con los de niveles más
     fáciles (o salió ayer), se toma el siguiente de la vuelta. */
  const vueltas2 = new Map();
  function vueltaGrupos(nivel, p, lista) {
    const k = nivel + ":" + p + ":" + lista.length;
    if (!vueltas2.has(k)) {
      const a = baraja(lista, mulberry32((0x2c1b3c6d ^ Math.imul(nivel, 0x9e3779b1) ^ Math.imul(p + 1, 0x85ebca6b)) >>> 0));
      if (p > 0) { const ant = vueltaGrupos(nivel, p - 1, lista); if (a[0] === ant[ant.length - 1]) [a[0], a[1]] = [a[1], a[0]]; }
      vueltas2.set(k, a);
      if (vueltas2.size > 256) vueltas2.delete(vueltas2.keys().next().value);
    }
    return vueltas2.get(k);
  }
  /* Los grupos de cada día se eligen en orden desde el día 0 y se
     recuerdan, porque el de un nivel nunca repite el de ayer en ese nivel
     (al saltar uno que no cabe se podía caer justo en el de ayer). Son
     unos pocos microsegundos por día. */
  const elegidosDia = [];
  function gruposDelDia(k, fechaDe) {
    for (let d = elegidosDia.length; d <= k; d++) {
      const ayer = d ? elegidosDia[d - 1] : [], elegidos = [];
      for (const nivel of [1, 2, 3, 4]) {
        const lista = grupos2En(nivel, fechaDe && fechaDe(d)), N = lista.length;
        for (let j = 0; j < 2 * N; j++) {
          const x = d + j, g = vueltaGrupos(nivel, Math.floor(x / N), lista)[x % N];
          if (!ayer.includes(g) && cabe(g, elegidos)) { elegidos.push(g); break; }
        }
      }
      elegidosDia.push(elegidos);
    }
    return elegidosDia[k];
  }
  /* `fechaDe(d)`: la fecha del día d, para los grupos con `desde`. */
  function conexionesDelDia(k, fechaDe) {
    return armaConexiones(gruposDelDia(k, fechaDe), mulberry32((Math.imul(k + 1, 0x27d4eb2d) ^ 0x165667b1) >>> 0));
  }
  /* La práctica: cuatro grupos al azar que quepan juntos. */
  function conexionesAlAzar(semilla) {
    const r = mulberry32(semilla), elegidos = [];
    for (const nivel of [1, 2, 3, 4]) {
      const ok = baraja(grupos2En(nivel), r).find(g => cabe(g, elegidos));
      if (ok) elegidos.push(ok);
    }
    return armaConexiones(elegidos, r);
  }

  return {
    mulberry32, ohmios, num,
    COLORES, TOLERANCIA, PERMITIDOS, NOMBRE_BANDA, E12, INTENTOS_BANDAS, deCodigo, aCodigo, codigoValido, valor, textoBandas, bandasDe, comparaBandas,
    TOPOLOGIAS, INTENTOS_CIRCUITO, circuitoDe, TOPOLOGIAS2, circuitoDe2, leeNumero, evaluaCircuito,
    GRUPOS, MAX_ERRORES, conexionesDe, GRUPOS2, conexionesDelDia, conexionesAlAzar, propias, intentoValido, claveIntento, evaluaConexiones, estadoConexiones
  };
});
