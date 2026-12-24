// La boca que canta: de la canción de verdad a la forma de la boca, cuadro por cuadro. Puro (sin DOM ni three.js);
// lo usan la sesión de PRO HERO (game/session.js, `_cantoRock`) y tests/rock.test.cjs.
//
// Dos fuentes, que se combinan:
//   1. La letra del chart (songParser.js, `song.letra`): cada sílaba con su segundo. De su texto salen las vocales (una
//      «o» junta los labios, una «i» los estira) y las consonantes que cierran la boca (m, b, p).
//   2. La voz en su propia pista (`vocals.ogg`): cuánto suena abre o cierra la boca, y su timbre dice qué vocal es.
// Sin ninguna de las dos no hay canto (null). Se probó buscar la voz dentro de la mezcla (al centro del estéreo, y con una
// red neuronal chica): tomaba los solos de guitarra por voz, y una boca que canta el solo es peor que una callada.
//
// El resultado, `armaCanto`, son bytes a FPS_CANTO por segundo: `ab` cuánto abre, `re` labios juntos, `an` labios
// estirados, `vo` si está cantando (sigue en 1 entre sílabas) y `fu` cuánto se esfuerza (notas largas).
export const FPS_CANTO = 60;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- de una sílaba escrita a formas de la boca ---------- */
// [abre, redonda, ancha]
const F = {
  a: [1, 0, 0.1], e: [0.62, 0, 0.6], i: [0.34, 0, 1], o: [0.7, 0.72, 0], u: [0.34, 1, 0],
  ae: [0.92, 0, 0.45], uh: [0.6, 0.08, 0.1], er: [0.44, 0.42, 0], ih: [0.42, 0, 0.6], aa: [0.95, 0.12, 0],
};
const DIP = { ai: ['a', 'i'], ei: ['e', 'i'], oi: ['o', 'i'], au: ['a', 'u'], ou: ['o', 'u'], iu: ['i', 'u'] };
// las palabras inglesas más cantadas que no se leen como se escriben
const RARAS = {
  the: 'uh', a: 'uh', of: 'uh', was: 'uh', what: 'uh', love: 'uh', come: 'uh', some: 'uh', done: 'uh', one: 'uh', none: 'uh', from: 'uh', blood: 'uh', does: 'uh', young: 'uh', touch: 'uh', enough: 'uh', rough: 'uh', "'cause": 'uh', cause: 'o',
  to: 'u', do: 'u', you: 'u', who: 'u', through: 'u', your: 'o', two: 'u', lose: 'u', move: 'u', soul: 'ou', though: 'ou', could: 'er', would: 'er', should: 'er', world: 'er', word: 'er', heard: 'er', were: 'er', hurt: 'er', earth: 'er',
  i: 'ai', "i'm": 'ai', "i'll": 'ai', "i've": 'ai', "i'd": 'ai', eye: 'ai', eyes: 'ai', die: 'ai', lie: 'ai', lies: 'ai', tie: 'ai', find: 'ai', mind: 'ai', kind: 'ai', blind: 'ai', behind: 'ai', child: 'ai', wild: 'ai', sign: 'ai', buy: 'ai',
  he: 'i', she: 'i', we: 'i', me: 'i', be: 'i', been: 'ih', people: 'i', live: 'ih', give: 'ih', pretty: 'ih', said: 'e', head: 'e', dead: 'e', death: 'e', bread: 'e', breath: 'e', again: 'e', any: 'e', friend: 'e', there: 'e', where: 'e', their: 'e', "they're": 'e', wear: 'e', tear: 'e', have: 'ae',
  they: 'ei', great: 'ei', break: 'ei', hey: 'ei', are: 'a', heart: 'a', want: 'aa', watch: 'aa', my: 'ai', by: 'ai', why: 'ai', cry: 'ai', fly: 'ai', sky: 'ai', try: 'ai', dry: 'ai', high: 'ai', know: 'ou', show: 'ou', slow: 'ou', low: 'ou', blow: 'ou', grow: 'ou', own: 'ou', throw: 'ou', go: 'ou', no: 'ou', so: 'ou', gone: 'o', old: 'ou', cold: 'ou', hold: 'ou', told: 'ou', gold: 'ou', "don't": 'ou', "won't": 'ou', both: 'ou', most: 'ou', only: 'ou',
  now: 'au', how: 'au', down: 'au', town: 'au', crown: 'au', our: 'au', all: 'o', call: 'o', fall: 'o', walk: 'o', talk: 'o', small: 'o', wall: 'o', put: 'er', good: 'er', look: 'er', took: 'er',
};
const INGLES = new Set("the you and i to my of it is your that we are be on for don't i'm what with this all never when can't know was they like down just".split(' '));
const FONETICO = new Set('que de la el y en los las mi tu te se por con una un es lo yo como si para mas pero del al su amor corazon wa ga wo ni kimi boku nao eu voce che non di il ich du und der die'.split(' '));
const sinAcentos = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/* ¿se lee en inglés o como se escribe? (español, italiano, japonés en letras latinas…) */
export function idiomaDe(palabras) {
  let en = 0, fo = 0;
  for (const p of palabras) {
    const q = p.toLowerCase();
    if (/[ñ¿¡áéíóú]/.test(q)) fo++;
    if (INGLES.has(q)) en++;
    if (FONETICO.has(sinAcentos(q))) fo++;
  }
  return en > fo ? 'en' : 'fo';
}

/* cómo parte o termina la sílaba: 'm' labios cerrados (m, b, p), 'f' casi cerrados, 'w' redondos, 'l' la lengua, '' nada */
const consonante = (c, en) => (!c ? '' : /[mbp]$/.test(c) || (!en && /v$/.test(c)) ? 'm' : /(f|v|ph)$/.test(c) ? 'f' : /w$|^wh?/.test(c) ? 'w' : /^h$/.test(c) ? '' : 'l');

/* {ini, v: [formas], fin} de una sílaba. `palabra` es la palabra entera y `sola` si la sílaba es toda la palabra */
export function formaSilaba(txt, { en = false, palabra = txt, sola = true } = {}) {
  let s = sinAcentos(String(txt).toLowerCase().replace(/ñ/g, 'n').replace(/’/g, "'")).replace(/[^a-z']/g, '');
  const w = sinAcentos(String(palabra).toLowerCase().replace(/’/g, "'")).replace(/[^a-z']/g, '');
  if (!s) return { ini: 'l', v: [F.uh], fin: '' };
  if (!en) {
    s = s.replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/^y(?=[aeiou])|(?<=[aeiou])y(?=[aeiou])/g, 'j').replace(/y/g, 'i').replace(/'/g, '');
    const m = s.match(/^([^aeiou]*)([aeiou]+)?([^aeiou]*)/);
    if (!m[2]) return { ini: consonante(m[1].slice(0, 1), false), v: [F[/^[mn]/.test(s) ? 'u' : 'uh']], fin: consonante(s.slice(-1), false) };
    return { ini: consonante(m[1].replace(/([mbpfv])[rl]$/, '$1'), false), v: [...m[2]].slice(0, 3).map((c) => F[c]), fin: consonante(m[3].slice(0, 1), false) };
  }
  const m = s.replace(/^y(?=[aeiou])/, 'j').replace(/^qu/, 'kw').match(/^([^aeiouy]*)([aeiouy]+[wh]*(?![aeiouy]))?(.*)$/);
  const ini = consonante(m[1].replace(/([mbpfv])[rl]$/, '$1'), true), v = m[2] || '', cola = m[3] || '';
  const muda = /^[^aeiouy']+e(s|d)?$/.test(cola), co = cola.replace(/e(s|d)?$/, '').replace(/'/g, ''), fin = consonante(co.slice(0, 1) === 'r' || co.slice(0, 1) === 'l' ? co.slice(1, 2) : co.slice(0, 1), true);
  let k = sola ? RARAS[w] : null;
  if (!k) {
    if (!v) k = 'er';
    else if (/^igh/.test(v + cola)) k = 'ai';
    else if (/^(ee|ea|ie|ei$)/.test(v)) k = /^r/.test(cola) && v === 'ea' ? 'e' : 'i';
    else if (/^(oo|ew|ue|ui|eu)/.test(v)) k = 'u';
    else if (/^(ai|ay|ey|ei)/.test(v)) k = 'ei';
    else if (/^(oa|oe)/.test(v)) k = 'ou';
    else if (/^(oi|oy)/.test(v)) k = 'oi';
    else if (/^(ou|ow)/.test(v)) k = 'au';
    else if (/^(au|aw)/.test(v)) k = 'o';
    else if (/^r/.test(cola) && !muda) k = { a: 'a', o: 'o' }[v[0]] || 'er';
    else if (muda) k = { a: 'ei', e: 'i', i: 'ai', o: 'ou', u: 'u', y: 'ai' }[v[0]];
    else if (/^l[lkdtm]/.test(cola) && v[0] === 'a') k = 'o';
    else if (v[0] === 'y') k = sola ? 'ai' : 'i';
    else if (!cola) k = { a: sola ? 'a' : 'uh', e: 'i', i: 'i', o: 'ou', u: 'u' }[v[0]];
    else k = { a: 'ae', e: 'e', i: 'ih', o: 'aa', u: 'uh' }[v[0]];
  }
  return { ini, v: (DIP[k] || [k]).map((x) => F[x]), fin };
}

/* ---------- escuchar la voz ---------- */
const percentil = (arr, q) => { const v = Float32Array.from(arr).sort(); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : 0; };
const media = (x, W) => { const n = x.length, a = new Float64Array(n + 1), o = new Float32Array(n); for (let i = 0; i < n; i++) a[i + 1] = a[i] + x[i]; for (let i = 0; i < n; i++) { const p = Math.max(0, i - W), q = Math.min(n, i + W + 1); o[i] = (a[q] - a[p]) / (q - p); } return o; };

const tablasFFT = (N) => { const T = { cos: new Float32Array(N / 2), sen: new Float32Array(N / 2), win: new Float32Array(N) }; for (let i = 0; i < N; i++) { const a = 2 * Math.PI * i / N; T.win[i] = 0.5 - 0.5 * Math.cos(a); if (i < N / 2) { T.cos[i] = Math.cos(a); T.sen[i] = Math.sin(a); } } return T; };
/* FFT de tamaño potencia de 2, en el lugar */
function fft(re, im, { cos, sen }) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let L = 2; L <= n; L <<= 1) {
    const h = L >> 1, p = n / L;
    for (let i = 0; i < n; i += L) for (let k = 0; k < h; k++) {
      const c = cos[k * p], s = sen[k * p], a = i + k, b = a + h, x = re[b] * c + im[b] * s, y = im[b] * c - re[b] * s;
      re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
    }
  }
}

/* La pista de la voz sola. L y R: las muestras a `sr` por segundo (R puede faltar). `respira`: se llama de a ratos y se
   espera (deja pasar los cuadros del juego). Devuelve por cuadro la fuerza de la voz (`v`, 0 a 1), si está cantando
   (`hay`) y su timbre (`ab`, `fr`: abierta y de adelante, de -1 a 1); null si la pista viene vacía */
export async function analizaVoz(L, R, sr, { respira = null } = {}) {
  const N = 512, H = N >> 1, fps = FPS_CANTO, n = Math.floor(L.length / sr * fps), T = tablasFFT(N), re = new Float32Array(N), im = new Float32Array(N);
  const b = (f) => Math.min(H - 1, Math.round(f * N / sr)), B = [[180, 420], [480, 1000], [1000, 1600], [1800, 3200], [180, 4200]].map((x) => x.map(b));
  const E = B.map(() => new Float32Array(n));
  let reloj = Date.now();
  for (let i = 0; i < n; i++) {
    if (respira && !(i & 63) && Date.now() - reloj > 5) { await respira(); reloj = Date.now(); }
    const c = Math.round(i * sr / fps) - H;
    // los dos canales en una sola FFT (uno en la parte real y otro en la imaginaria): |X(k)|² + |X(-k)|² suma los dos
    for (let j = 0; j < N; j++) { const k = c + j, w = k >= 0 && k < L.length ? T.win[j] : 0; re[j] = w ? L[k] * w : 0; im[j] = w && R ? R[k] * w : 0; }
    fft(re, im, T);
    for (let q = 0; q < 5; q++) { let s = 0; for (let k = B[q][0]; k <= B[q][1]; k++) { const m = N - k; s += re[k] * re[k] + im[k] * im[k] + re[m] * re[m] + im[m] * im[m]; } E[q][i] = s; }
  }
  const tot = E[4].map(Math.sqrt), ref = percentil(tot, 0.93);
  if (!(ref > 0.05)) return null;
  const v = media(tot, 1).map((x) => lim(x / ref, 0, 1)), hay = prende(media(v, 3), 0.16, 0.07);
  const db = (x) => Math.log(x + ref * ref * 1e-5), ab = new Float32Array(n), fr = new Float32Array(n);
  for (let i = 0; i < n; i++) { ab[i] = db(E[1][i] + E[2][i]) - db(E[0][i]); fr[i] = db(E[3][i]) - db(E[2][i] * 0.7 + E[1][i] * 0.3); }
  return { fps, n, v, hay, ab: comparado(ab, hay), fr: comparado(fr, hay) };
}
/* prende y apaga con dos umbrales, para que no parpadee */
const prende = (x, alto, bajo) => { let on = false; return Uint8Array.from(x, (y) => ((on = on ? y > bajo : y > alto) ? 1 : 0)); };
/* el timbre contra lo normal de esta voz: así no importan el micrófono ni la mezcla */
function comparado(x, hay) {
  const s = media(x, 2); let m = 0, d = 0, c = 0;
  for (let i = 0; i < s.length; i++) if (hay[i]) { m += s[i]; c++; }
  m /= c || 1; for (let i = 0; i < s.length; i++) if (hay[i]) d += (s[i] - m) ** 2;
  d = Math.sqrt(d / (c || 1)) || 1;
  return s.map((y) => lim((y - m) / (1.6 * d), -1, 1));
}

/* ---------- la línea de la boca ---------- */
/* Cada sílaba con su comienzo y su final en segundos. `letra` = {silabas: [{t, fin?, txt, une}], frases: [[a, b]]} (`une`:
   la palabra sigue en la próxima sílaba; sin `fin`, dura hasta la siguiente) */
function duraciones(letra, voz) {
  const S = letra.silabas, out = [];
  let f = 0;
  for (let i = 0; i < S.length; i++) {
    const s = S[i], sig = S[i + 1]?.t ?? Infinity;
    while (f < letra.frases.length && letra.frases[f][1] <= s.t + 0.01) f++;
    const fr = letra.frases[f], tope = Math.min(sig, fr && fr[0] <= s.t + 0.05 ? fr[1] : Infinity);
    let fin = s.fin ? Math.min(s.fin, sig) : tope;
    if (!s.fin && fin - s.t > 0.7) {
      // una sílaba larga: hasta que la voz calla (si se la oye); si no, lo que dura una nota larga
      let z = s.t + 0.9;
      if (voz) { let k = Math.round((s.t + 0.25) * voz.fps); const m = Math.min(voz.n, Math.round((s.t + 8) * voz.fps)); while (k < m && voz.hay[k]) k++; z = k / voz.fps; }
      fin = Math.min(fin, z);
    }
    out.push(Math.max(fin, s.t + 0.09));
  }
  return out;
}

/* Junta la letra y la voz (cualquiera puede faltar) en las pistas de la boca; null si no hay con qué */
export function armaCanto({ letra = null, voz = null, dur = 0 } = {}) {
  const S = letra?.silabas || [], fps = FPS_CANTO;
  const n = Math.ceil(Math.max(dur, (voz?.n || 0) / fps, S.length ? S[S.length - 1].t + 3 : 0) * fps);
  const ab = new Float32Array(n), re = new Float32Array(n), an = new Float32Array(n), vo = new Float32Array(n), fu = new Float32Array(n);
  const cuadro = (t) => lim(Math.round(t * fps), 0, n);
  if (S.length) {
    const palabras = [], de = [];
    S.forEach((s, i) => { if (i && S[i - 1].une) palabras[palabras.length - 1] += s.txt; else palabras.push(s.txt); de.push(palabras.length - 1); });
    const en = idiomaDe(palabras) === 'en', fin = duraciones(letra, voz), G = S.map((s, i) => formaSilaba(s.txt, { en, palabra: palabras[de[i]], sola: !s.une && !(i && S[i - 1].une) }));
    S.forEach((s, i) => {
      const a = cuadro(s.t), z = cuadro(fin[i]), v = G[i].v, d = z - a, larga = lim((fin[i] - s.t - 0.35) / 0.7, 0, 1);
      for (let k = a; k < z; k++) {
        // un diptongo se queda en la primera vocal y pasa a la segunda recién al final, como al cantar
        const u = (k - a) / d, p = v.length === 1 ? 0 : v.length === 2 ? lim((u - 0.62) / 0.25, 0, 1) : lim((u - 0.2) / 0.2, 0, 1) + lim((u - 0.7) / 0.2, 0, 1);
        const q = Math.min(v.length - 1, Math.floor(p)), x = v[q], y = v[Math.min(v.length - 1, q + 1)], w = p - q;
        ab[k] = x[0] + (y[0] - x[0]) * w; re[k] = x[1] + (y[1] - x[1]) * w; an[k] = x[2] + (y[2] - x[2]) * w;
        vo[k] = 1; fu[k] = larga * lim((k - a) / (0.35 * fps), 0, 1);
      }
    });
    // con la voz en su propia pista, lo que suena manda cuánto abre
    if (voz) for (let k = 0; k < Math.min(n, voz.n); k++) if (vo[k]) { ab[k] *= 0.5 + 0.6 * Math.sqrt(voz.v[k]); fu[k] *= 0.5 + 0.5 * voz.v[k]; }
    const suaves = [ab, re, an].map((x) => media(x, 2));
    // las consonantes van después de suavizar: una «m» tiene que llegar a cerrar los labios del todo
    const cierra = (t, tipo, r) => {
      const [k0, r2] = tipo === 'm' ? [0, 0.055] : tipo === 'f' ? [0.16, 0.05] : tipo === 'w' ? [0.34, 0.06] : [0.5, 0.045], c = t * fps, W = Math.ceil((r2 + 0.035) * fps);
      for (let k = Math.max(0, Math.floor(c - W)); k <= Math.min(n - 1, c + W); k++) {
        const g = lim((Math.abs(k - c) / fps - r2 * 0.45) / 0.045, 0, 1), m = (k0 + (1 - k0) * g * g * (3 - 2 * g));
        suaves[0][k] *= r * m + 1 - r; if (tipo === 'w') suaves[1][k] = Math.max(suaves[1][k], (1 - g) * 0.9);
      }
    };
    S.forEach((s, i) => {
      if (G[i].ini) cierra(s.t - 0.012, G[i].ini, 1);
      else if (i && s.t - fin[i - 1] < 0.05) cierra(s.t - 0.01, 'l', 0.6);
      if (G[i].fin && G[i].fin !== 'l') cierra(fin[i] - 0.035, G[i].fin, 1);
    });
    ab.set(suaves[0]); re.set(suaves[1]); an.set(suaves[2]);
  } else if (voz) {
    // solo el oído: la fuerza abre la boca y el timbre dice si es una «a», una «i» o una «u»
    const L = media(voz.v, 1);
    for (let k = 0; k < Math.min(n, voz.n); k++) {
      if (!voz.hay[k]) continue;
      const f = Math.sqrt(L[k]), a = voz.ab[k], d = voz.fr[k];
      vo[k] = 1; ab[k] = f * lim(0.66 + 0.4 * a, 0.18, 1); re[k] = lim(-d * 0.9 - a * 0.7 + 0.05, 0, 1) * 0.85; an[k] = lim(d * 0.9 - a * 0.2, 0, 1) * 0.8;
    }
    let l = 0; for (let k = 0; k < n; k++) { l = vo[k] && ab[k] > 0.4 ? l + 1 : Math.max(0, l - 6); fu[k] = lim((l / fps - 0.4) / 0.8, 0, 1); }
    for (const x of [re, an]) x.set(media(x, 3));
  } else return null;
  // entre palabra y palabra sigue cantando: `vo` no se apaga en los huecos cortos, y entra y sale en un décimo
  for (let k = 0, u = -1e9; k < n; k++) if (vo[k]) { if (k - u > 1 && k - u < 0.7 * fps) vo.fill(1, u, k); u = k; }
  if (!vo.some((x) => x)) return null;
  const b = (x) => Uint8Array.from(x, (y) => Math.round(255 * lim(y, 0, 1)));
  return { fps, n, ab: b(ab), re: b(re), an: b(an), vo: b(media(vo, 5)), fu: b(media(fu, 6)) };
}
