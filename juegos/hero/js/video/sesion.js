// Una partida que no se juega: el bot toca perfecto y cada cuadro se pide por su número (js/video/grabador.js), así el
// video sale parejo aunque el computador sea lento. Es la misma sesión del juego (motor, autopista, Batalla de Rock)
// con otro reloj y sin entrada, pantalla ni resultado: no manda nada a la página, ni puntaje, ni estrellas, ni monedas.
import { GameSession } from '../game/session.js';
import { DIFF_LABEL, PARTS } from '../core/constants.js';
import { fetchSongFile, fileUrl } from '../library.js';
import { rockSitio, cargaEscena } from '../sitio/rock.js';
import { settings } from '../settings.js';
import { AudioVideo } from './sonido.js';
import { cierreEn } from './guion.js';
import { ANCHO, ALTO, ESCALA, W, H, AUTOPISTA, ROCK, fondoPortada, pintaVelos, pintaTitulo, pintaCierre } from './encuadre.js';

const PASO = 1 / 60; // con que el bot toca lo que va antes del tramo
const CALIENTA = 9; // segundos de escena sin dibujar antes del tramo: el público y las luces ya vienen encendidos

const imagen = (url) => new Promise((ok) => {
  const i = new Image();
  i.onload = () => ok(i);
  i.onerror = () => ok(null);
  i.src = url;
});
// Cede el hilo sin setTimeout, que en una pestaña de fondo espera un segundo
export const respira = () => new Promise((ok) => {
  const c = new MessageChannel();
  c.port1.onmessage = () => { c.port1.close(); ok(); };
  c.port2.postMessage(0);
});

export class SesionVideo extends GameSession {
  constructor(app, { entry, song, part, diff, guion, frase }) {
    super(app, { entry, song, players: [{ type: 'local', name: '', part, diff, bot: true, mode: 'normal' }] });
    this.yo = this.players[0];
    this.yo.label = '';
    this.guion = guion;
    this.perf = 0;
    this.canvas = document.createElement('canvas');
    this.canvas.width = ANCHO;
    this.canvas.height = ALTO;
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.dpr = ESCALA;
    this.titulo = { frase, cancion: entry.meta.name, artista: entry.meta.artist, parte: `${PARTS[part].label} ${DIFF_LABEL[diff]}`, portada: null, logo: null };
  }

  _creaAudio() { return new AudioVideo(); }
  _reloj() { return this.perf; }

  // Baja la canción, monta el escenario y toca hasta donde parte el tramo. `sigue()` en false lo corta (y devuelve false)
  async prepara({ track, aviso, sigue }) {
    const files = {};
    for (const [stem, file] of Object.entries(this.entry.audio)) files[stem] = () => fetchSongFile(this.entry, file, track?.(file));
    const T = this.titulo;
    await Promise.all([
      this.audio.load(files),
      imagen('../../marca/paginita-pro.png').then((i) => (T.logo = i)),
      this.entry.album ? fileUrl(this.entry, this.entry.album).then(imagen).then((i) => (T.portada = i), () => {}) : null,
      ...[600, 700].map((p) => document.fonts.load(`${p} 30px Rajdhani`).catch(() => {})),
    ]);
    if (!sigue()) return false;
    aviso('Montando el escenario…');
    await this._montaEscena();
    if (!sigue()) return false;
    aviso('Tocando hasta el tramo elegido…');
    return this._adelanta(sigue);
  }

  async _montaEscena() {
    try {
      const E = await cargaEscena();
      this.escena = E;
      await E.video({ yo: { look: rockSitio.look, nombre: settings.playerName }, w: ANCHO, h: ALTO, ...ROCK });
      // la escena no regula su calidad con el reloj del video
      this._iniciaRock({
        pulso: (d) => E.pulso({ ...d, dtJuego: 0 }), carga: (q) => E.carga(q), poder: (q, on) => E.poder(q, on),
        hype: (...a) => E.hype(...a), ataque: (q) => E.ataque(q), fin: (...a) => E.fin(...a),
      }, this.yo);
      const [m, c] = await Promise.all([this._musicaRock().catch(() => null), this._cantoRock().catch(() => null)]);
      if (m) E.musica(m);
      if (c) E.canto(c);
    } catch (err) {
      console.warn('[hero] video sin el escenario 3D', err);
      this.escena?.desmonta();
      this.escena = this.rock = null;
      this.respaldo = fondoPortada(this.titulo.portada);
    }
  }

  // El bot toca hasta `now` (sin dibujar)
  _toca(now) {
    const { bot, engine: e } = this.yo;
    this.now = now;
    bot.update(now);
    e.update(now);
    if (e.kind === 'drums' && !e.spActive && e.sp >= 0.5) e.spAction(now); // el bot del juego solo lo activa en guitarra
  }

  async _adelanta(sigue) {
    const { ini, intro } = this.guion, tibio = ini - (intro ? 0.5 : CALIENTA);
    if (!intro) for (let t = 0; t < tibio; t += PASO) this._toca(t);
    let n = 0;
    for (let t = tibio; this.escena && t < ini; t += 1 / 30) {
      this._toca(t);
      this._pulsoRock(t);
      this.escena.cuadro(1 / 30, false);
      if (++n % 10 === 0) { await respira(); if (!sigue()) return false; }
    }
    if (!intro) this._toca(ini);
    // lo que pasó antes no se ve ni se oye
    const p = this.yo;
    p.fxQueue.length = p.popups.length = p.netEvents.length = 0;
    this.audio.efectos.length = 0;
    if (intro) this.audio.playSample('ripple', 0.8);
    return true;
  }

  _drawOpts() {
    return {
      noteSpeed: settings.noteSpeed, lefty: false, tilt: settings.highwayTilt, style: 'wood', shake: true, alto: false, celular: false,
      compartido: false, introAge: this.guion.intro ? this.perf / 1000 : 99, perf: this.perf, video: AUTOPISTA,
    };
  }

  // Dibuja el segundo `v` del video en this.canvas; hay que pedirlos en orden, cada `dt`
  cuadro(v, dt) {
    const p = this.yo, ctx = this.ctx, now = this.guion.ini + v;
    this.perf = v * 1000;
    this.audio.v = v;
    this._toca(now);
    p.netEvents.length = 0;
    ctx.setTransform(ESCALA, 0, 0, ESCALA, 0, 0);
    if (this.escena) {
      this._pulsoRock(now);
      ctx.drawImage(this.escena.cuadro(dt), 0, 0, W, H);
    } else ctx.drawImage(this.respaldo, 0, 0, W, H);
    pintaVelos(ctx);
    this.renderer.draw(ctx, { x: 0, y: 0, w: W, h: H }, p, now, this.song, this._drawOpts());
    pintaTitulo(ctx, this.titulo);
    pintaCierre(ctx, this.titulo, cierreEn(this.guion, v));
  }

  destroy() {
    this.audio.stop();
    this.escena?.desmonta();
    this.escena = this.rock = null;
  }
}
