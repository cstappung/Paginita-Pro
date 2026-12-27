// El cable con la sala. En línea el marco habla con la página de Juegos por
// postMessage y ella reparte los estados de navegador a navegador; a solas no
// hay cable y la misma interfaz responde aquí mismo.
//
// Cada huevo publica su estado doce veces por segundo. Sus golpes viajan dentro
// (g), con un número que solo crece: quien los recibe aplica los que no había
// visto, y el primer estado de alguien solo pone la marca, para que entrar a
// media partida no repita golpes viejos.

export const HZ = 12;
const GUARDA = 16;
export const COMO = ['n', 'c', 'm', 'e', 'o', 'b', 'r'];

const r2 = (n) => Math.round(n * 100) / 100;

export class Red {
  constructor(h) {
    this.h = h;
    this.local = new URLSearchParams(location.search).get('modo') !== 'online';
    this.yo = 'yo';
    this.mirando = false;
    this.semilla = 1;
    this.jugadores = [];
    this.fuera = new Set();
    this.caidos = new Set();
    this.ronda = 0;
    this.fin = false;
    this.otros = new Map(); // uid -> {e, visto, marca}
    this.g = [];
    this.ultimo = 0;
    this.t = 0;
    this.nace = performance.now();
    if (this.local) {
      this.semilla = 1 + Math.floor(Math.random() * 1e9);
      this.jugadores = [{ uid: 'yo', nombre: 'Tú', orden: 0 }];
      queueMicrotask(() => h.alConfig?.(this));
      return;
    }
    addEventListener('message', (ev) => {
      if (ev.source !== parent || ev.origin !== location.origin) return;
      const m = ev.data;
      if (m?.canal === 'yemas2-padre') this.recibe(m);
    });
    this.post('listo');
  }

  post(tipo, d = {}) {
    if (!this.local) parent.postMessage({ canal: 'yemas2-hijo', tipo, ...d }, location.origin);
  }

  recibe(m) {
    const h = this.h;
    if (m.tipo === 'config') {
      this.yo = m.yo;
      this.mirando = !!m.mirando;
      this.semilla = m.semilla || 1;
      this.jugadores = m.jugadores || [];
      h.alConfig?.(this);
    } else if (m.tipo === 'vivo') {
      const ahora = performance.now();
      const v = m.v || {};
      for (const uid of this.otros.keys()) if (!v[uid]) { this.otros.delete(uid); h.alIrse?.(uid); }
      for (const [uid, e] of Object.entries(v)) {
        if (uid === this.yo || !e || typeof e !== 'object') continue;
        let o = this.otros.get(uid);
        const nuevo = !o;
        if (nuevo) this.otros.set(uid, o = { e, visto: ahora, marca: 0 });
        if (!nuevo && o.e.q === e.q && e.q !== undefined) continue;
        o.e = e;
        o.visto = ahora;
        const g = Array.isArray(e.g) ? e.g : [];
        let tope = o.marca;
        for (const x of g) {
          if (!Array.isArray(x) || !(x[0] > o.marca)) continue;
          if (x[0] > tope) tope = x[0];
          if (!nuevo) h.alGolpe?.(uid, x);
        }
        o.marca = tope;
        h.alEstado?.(uid, e, nuevo);
      }
    } else if (m.tipo === 'marcador') {
      this.fuera = new Set(m.fuera || []);
      this.caidos = new Set(m.caidos || []);
      this.ronda = m.ronda || 0;
      this.fin = !!m.fin;
      h.alMarcador?.(m);
    } else if (m.tipo === 'voces') h.alVoces?.(m);
  }

  orden(uid) {
    return this.jugadores.find((j) => j.uid === uid)?.orden ?? 99;
  }

  nombre(uid) {
    return this.jugadores.find((j) => j.uid === uid)?.nombre || 'Alguien';
  }

  // Quiénes siguen en la partida, por asiento.
  presentes() {
    return this.jugadores.filter((j) => !this.fuera.has(j.uid) && (j.uid === this.yo ? !this.mirando : this.otros.has(j.uid)));
  }

  // Un golpe para quien dirige. Los perdigones de un tiro al mismo zombie se
  // juntan en uno solo mientras no hayan salido.
  golpea(blanco, dano, como = 'n', extra) {
    const c = COMO.indexOf(como);
    const junta = extra === undefined && this.g.find((x) => x.sin && x[1] === blanco && x[3] === c);
    if (junta) { junta[2] = Math.min(9e8, Math.round(junta[2] + dano)); return junta[0]; }
    this.ultimo = Math.max(this.ultimo + 1, Date.now());
    const x = [this.ultimo, blanco, Math.round(Math.min(9e8, dano)), c];
    x.sin = true;
    this.g.push(x);
    if (this.g.length > GUARDA) this.g.shift();
    return x[0];
  }

  // Devuelve true cuando toca publicar.
  toca(dt) {
    if (this.local) return false;
    this.t -= dt;
    if (this.t > 0) return false;
    this.t = Math.max(0, this.t + 1 / HZ);
    return true;
  }

  publica(e) {
    e.g = this.g.map((x) => { x.sin = false; return x.slice(); });
    for (const k of ['x', 'y', 'z', 'a', 'i', 'v', 'la', 'ad']) e[k] = r2(e[k] || 0);
    this.post('estado', { e });
  }

  accion(tipo, d = {}) { this.post(tipo, d); }

  // Dirige el asiento más bajo entre los que pueden. `zb` en el estado de otro
  // es la señal de que ya está dirigiendo.
  dirige(yaDirijo) {
    if (this.local) return true;
    if (this.mirando || this.fuera.has(this.yo) || this.fin) return false;
    const mio = this.orden(this.yo);
    const ahora = performance.now();
    const pres = this.presentes();
    let hayMenor = false;
    for (const j of pres) {
      if (j.uid === this.yo) continue;
      if (j.orden < mio) hayMenor = true;
      const o = this.otros.get(j.uid);
      if (o?.e.zb) {
        if (j.orden < mio) return false;
      }
    }
    if (yaDirijo) return true;
    if (hayMenor) return false;
    // Al empezar se espera un poco a los asientos que aún no aparecen.
    const faltan = this.jugadores.some((j) => j.orden < mio && !this.fuera.has(j.uid) && !this.otros.has(j.uid));
    if (faltan && ahora - this.nace < 4000) return false;
    return true;
  }

  // El último estado de los zombies que alguien publicó.
  zb() {
    let mejor = null, ord = 1e9;
    for (const [uid, o] of this.otros) {
      const n = this.orden(uid);
      if (o.e.zb && !this.fuera.has(uid) && n < ord) { mejor = o; ord = n; }
    }
    if (mejor) this.ultimoZb = mejor.e.zb;
    return mejor ? mejor.e.zb : null;
  }
}
