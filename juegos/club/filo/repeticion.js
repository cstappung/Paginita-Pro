/* FILO: lo que se graba de una carrera y cómo se vuelve a correr.

   El motor no tiene azar ni reloj: con el mismo trazado, las mismas opciones
   y la misma entrada en cada paso da exactamente la misma carrera. Por eso la
   prueba antitrampas (y la silueta de tu mejor marca) es solo la entrada.

   Puro y UMD: lo usan la pantalla (`src/filo/carrera.js`), el verificador
   (`src/juegos/solo/verifica/filo.js`) y los tests.

   `limpia` da lo mismo que `motor.limpia` (lo comprueba filo-pagina.test.cjs),
   con una diferencia: la mirada cambia solo en los pasos pares.

   Regla de oro: al motor se le pasa SIEMPRE lo que devuelve `limpia` (o la
   grabadora), nunca lo que leyó el control. Es lo que cabe en la prueba. */
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.FiloRepeticion = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PASOS_SEG = 120;
  /* Trece minutos: es lo que cabe en los 200 000 caracteres de una prueba
     (unos 230 por segundo jugando con mouse). Una primera pasada con muchas
     caídas cabe; más que eso no es una marca. */
  const MAX_PASOS = 13 * 60 * PASOS_SEG;
  /* «Sin fin» no tiene meta: a 8 m/s, 30.000 m son una hora. Con trece minutos
     la marca se quedaba pegada cerca de los 6.500 m aunque se llegara más lejos
     (lo vio Pía el 29 dic 2026). Su prueba tiene un tope propio de texto en
     verifica.js y en las reglas: `TEXTO_SINFIN`. */
  const MAX_SINFIN = 120 * 60 * PASOS_SEG, TEXTO_SINFIN = 1600000;
  const VUELTA = 4096, ALZA = 1010;      // los topes de motor.limpia: una vuelta, y casi un cuarto arriba o abajo
  const BOTONES = ['salta', 'desliza', 'impulso', 'tajo', 'poder', 'recarga'];
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const VALOR = new Int8Array(128).fill(-1);
  for (let i = 0; i < 64; i++) VALOR[LETRAS.charCodeAt(i)] = i;

  const msDe = pasos => Math.round(pasos * 1000 / PASOS_SEG);
  const nueva = () => ({ ax: 0, az: 0, giro: 0, alza: 0, salta: false, desliza: false, impulso: false, tajo: false, poder: false, recarga: false });
  // La palanca en octavos: exacto en binario, así que no hay redondeo que se desvíe.
  const eje = v => { const x = Math.round(Math.max(-1, Math.min(1, +v || 0)) * 8); return (x === 0 ? 0 : x) / 8; };
  const entero = v => { const x = Math.round(+v); return Number.isFinite(x) ? x : 0; };

  /* La entrada `e` del paso `n`, limpia, escrita en `r`. `antes` es la limpia
     del paso anterior. La mirada solo cambia en los pasos pares (60 veces por
     segundo): con una pantalla de 144 Hz la prueba pesaría el doble, y 8 ms
     no se notan porque la cámara sigue al mouse en vivo. */
  function limpia(e, n, antes, r) {
    r.ax = eje(e.ax); r.az = eje(e.az);
    if (n % 2 === 0 || !antes) {
      r.giro = ((entero(e.giro) % VUELTA) + VUELTA) % VUELTA;
      r.alza = Math.max(-ALZA, Math.min(ALZA, entero(e.alza))) + 0;
      if (r.alza === 0) r.alza = 0;       // sin −0
    } else { r.giro = antes.giro; r.alza = antes.alza; }
    for (const b of BOTONES) r[b] = !!e[b];
    return r;
  }
  const mascara = e => { let m = 0; for (let i = 0; i < BOTONES.length; i++) if (e[BOTONES[i]]) m |= 1 << i; return m; };

  /* La grabadora. No crea objetos ni textos mientras se corre: escribe letras
     en un arreglo que ya existe y presta dos entradas que se turnan (el motor
     puede quedarse con la del paso anterior; con la de hace dos, no). */
  function graba(tope = MAX_PASOS) {
    let buf = new Uint8Array(1 << 16), l = 0, n = 0, ult = -1;
    const par = [nueva(), nueva()], cero = nueva();
    const pon = v => { if (l === buf.length) { const b = new Uint8Array(l * 2); b.set(buf); buf = b; } buf[l++] = LETRAS.charCodeAt(v); };
    const largo = v => { while (v > 31) { pon(32 | (v & 31)); v = Math.floor(v / 32); } pon(v); };
    const signo = v => largo(v < 0 ? -2 * v - 1 : 2 * v);
    return {
      get n() { return n; },
      get largo() { return l; },
      reinicia() { l = 0; n = 0; ult = -1; Object.assign(par[0], cero); Object.assign(par[1], cero); },
      paso(e) {
        const antes = n ? par[(n + 1) & 1] : cero, r = limpia(e, n, n ? antes : null, par[n & 1]);
        if (n < tope) {
          let dg = r.giro - antes.giro; if (dg >= VUELTA / 2) dg -= VUELTA; else if (dg < -VUELTA / 2) dg += VUELTA;
          const da = r.alza - antes.alza, m = mascara(r), ejes = r.ax !== antes.ax || r.az !== antes.az;
          const que = (dg ? 1 : 0) | (da ? 2 : 0) | (m !== mascara(antes) ? 4 : 0) | (ejes ? 8 : 0);
          if (que) {
            const d = n - ult; ult = n;
            pon(que | (Math.min(d, 4) - 1) << 4);
            if (d >= 4) largo(d - 4);
            if (que & 1) signo(dg);
            if (que & 2) signo(da);
            if (que & 4) pon(m);
            if (que & 8) { pon(r.ax * 8 + 8); pon(r.az * 8 + 8); }
          }
        }
        n++;
        return r;
      },
      texto() { let s = ''; for (let i = 0; i < l; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, Math.min(l, i + 8192))); return s; }
    };
  }

  /* El lector: `paso()` da la entrada del paso siguiente; `error` dice si el
     texto está mal; `queda` si sobran jugadas después de lo leído. */
  function lee(texto) {
    const s = String(texto || '');
    let i = 0, n = 0, prox = -1, que = 0, error = '';
    const par = [nueva(), nueva()], cero = nueva();
    const saca = () => { const v = i < s.length ? VALOR[s.charCodeAt(i) & 127] : -1; if (v < 0 || s.charCodeAt(i) > 127) { error = 'La grabación no se puede leer.'; return 0; } i++; return v; };
    const largo = () => { let v = 0, k = 1; for (let j = 0; j < 5; j++) { const c = saca(); v += (c & 31) * k; if (!(c & 32)) return v; k *= 32; } error = 'La grabación tiene un número imposible.'; return 0; };
    const signo = () => { const v = largo(); return v % 2 ? -(v + 1) / 2 : v / 2; };
    const cabeza = () => {
      if (i >= s.length) { prox = Infinity; return; }
      const c = saca(); que = c & 15;
      const d = c >> 4; prox = (prox < 0 ? -1 : prox) + (d < 3 ? d + 1 : 4 + largo());
      if (!que) error = 'La grabación tiene una jugada vacía.';
    };
    cabeza();
    return {
      get error() { return error; },
      get queda() { return prox !== Infinity; },
      paso() {
        const antes = n ? par[(n + 1) & 1] : cero, r = Object.assign(par[n & 1], antes);
        if (n === prox && !error) {
          if (que & 1) r.giro = (((r.giro + signo()) % VUELTA) + VUELTA) % VUELTA;
          if (que & 2) { r.alza += signo(); if (r.alza > ALZA || r.alza < -ALZA) error = 'La mirada de la grabación se sale de rango.'; }
          if ((que & 3) && n % 2) error = 'La mirada de la grabación cambia fuera de su paso.';
          if (que & 4) { const m = saca(); for (let b = 0; b < BOTONES.length; b++) r[BOTONES[b]] = !!(m >> b & 1); }
          if (que & 8) { const x = saca(), z = saca(); if (x > 16 || z > 16) error = 'La palanca de la grabación se sale de rango.'; r.ax = (x - 8) / 8 + 0; r.az = (z - 8) / 8 + 0; }
          cabeza();
        }
        n++;
        return r;
      }
    };
  }

  /* Vuelve a correr `n` pasos. `cada(est, i, entrada)` mira cada paso (y puede
     devolver `false` para cortar). Devuelve `{est, fin, error}`: `fin` es
     en qué paso de la grabación llegó a la meta (0 si no llegó). */
  function rehace(motor, trazado, opciones, texto, n, cada) {
    const L = lee(texto), est = motor.crea(trazado, opciones || {});
    let fin = 0;
    for (let i = 0; i < n; i++) {
      const e = L.paso();
      if (L.error) return { est, fin, error: L.error };
      motor.paso(est, e);
      if (est.fin) fin = i + 1;
      if (cada && cada(est, i, e) === false) break;
      if (fin) break;
    }
    if (!L.error && L.queda) return { est, fin, error: 'La grabación sigue después de la meta.' };
    return { est, fin, error: L.error };
  }

  /* Lo mismo, de a pedazos: una hora de carrera son 430 mil pasos y rehacerla
     de una vez dejaba la página pegada. Cede el turno cada pocos milésimos. */
  async function rehaceSuave(motor, trazado, opciones, texto, n) {
    const L = lee(texto), est = motor.crea(trazado, opciones || {}), ocio = typeof requestIdleCallback === 'function';
    const turno = () => new Promise(ya => ocio ? requestIdleCallback(d => ya(Math.max(4, d.timeRemaining())), { timeout: 200 }) : setTimeout(ya, 0, 24));
    let i = 0, fin = 0;
    while (i < n && !fin) {
      const hasta = Date.now() + await turno();
      do for (let k = 0; k < 60 && i < n && !fin; k++, i++) {
        const e = L.paso(); if (L.error) return { est, fin, error: L.error };
        motor.paso(est, e); if (est.fin) fin = i + 1;
      } while (i < n && !fin && Date.now() < hasta);
    }
    if (!L.error && L.queda) return { est, fin, error: 'La grabación sigue después de la meta.' };
    return { est, fin, error: L.error };
  }

  /* El sello ata la grabación a la cuenta, al nivel y al tiempo: la prueba de
     otra persona, copiada tal cual con otro nombre, no pasa. No es un secreto
     (este archivo es público): frena la copia fácil, no a quien lea esto. */
  function sello(cuenta, nivel, n, texto) {
    const s = cuenta + '|' + nivel + '|' + n + '|' + texto;
    let a = 0x811c9dc5, b = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ (c + i), 0x85ebca6b); b ^= b >>> 13; }
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }

  return { PASOS_SEG, MAX_PASOS, MAX_SINFIN, TEXTO_SINFIN, VUELTA, ALZA, BOTONES, msDe, nueva, limpia, graba, lee, rehace, rehaceSuave, sello };
});
