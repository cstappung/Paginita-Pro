// «Crear video» (solo administradores): elige una canción y el bot la toca perfecta en un video vertical para TikTok,
// Reels o Shorts, con la invitación a la página. Lo arma js/video/ cuadro por cuadro; no juega ni guarda nada.
import { h, Screen, fmtTime, toast } from './dom.js';
import { artImg, loadSongChart } from '../library.js';
import { PARTS, PART_ORDER, DIFFS, DIFF_LABEL } from '../core/constants.js';
import { celular } from '../sitio/celular.js';
import { SongSelectScreen } from './songSelect.js';
import { DURACIONES, guion, mejorTramo, nombreArchivo } from '../video/guion.js';
import { ANCHO, ALTO } from '../video/encuadre.js';
import { SesionVideo } from '../video/sesion.js';
import { formatos, graba } from '../video/grabador.js';
import { TASA } from '../video/sonido.js';

const FRASE = '¿Quieres probarlo? Ve a';
// lo último que elegiste, para hacer varios seguidos
const ultimo = { dur: 60, part: '', diff: 'expert', frase: FRASE };

export function abreVideo(app) {
  if (celular) return toast('Los videos se crean en un computador, con Chrome o Edge', 4500);
  app.show(new SongSelectScreen(app, {
    mode: 'pick', video: true,
    onPick: (s) => (s ? app.show(new VideoScreen(app, s)) : app.goMenu()),
  }));
}

export class VideoScreen extends Screen {
  constructor(app, entry) {
    super(app);
    this.entry = entry;
    this.song = null;
    this.trabajo = null; // {sigue} mientras se crea
    this.url = null;
  }

  render() {
    const m = this.entry.meta;
    const campo = (titulo, el) => h('label', { class: 'vd-campo' }, h('span', {}, titulo), el);
    this.partSel = h('select', { 'data-nav': true, onchange: () => { ultimo.part = this.partSel.value; this.pintaDif(); } });
    this.difSel = h('select', { 'data-nav': true, onchange: () => { ultimo.diff = this.difSel.value; } });
    this.durSel = h('select', { 'data-nav': true, onchange: () => { ultimo.dur = Number(this.durSel.value); this.pintaDesde(); } },
      ...DURACIONES.map((d) => h('option', { value: d, selected: d === ultimo.dur }, d ? `${d} segundos` : 'Canción completa')));
    this.desdeSel = h('select', { 'data-nav': true });
    this.frase = h('input', { type: 'text', maxlength: 40, value: ultimo.frase, translate: 'no', oninput: () => { ultimo.frase = this.frase.value; } });
    this.crear = h('button', { class: 'primary', 'data-nav': true, disabled: true, onclick: () => (this.trabajo ? this.cancela() : this.crea()) }, 'Crear video');
    this.estado = h('div', { class: 'vd-estado', role: 'status' }, 'Leyendo la canción…');
    this.barra = h('div', { class: 'lp-fill' });
    this.barraCaja = h('div', { class: 'lp-bar vd-barra', hidden: true }, this.barra);
    this.salida = h('div', { class: 'vd-salida' });
    this.vista = h('div', { class: 'vd-vista' }, h('div', { class: 'vd-vacio' }, artImg(this.entry, 'album', false), h('p', {}, 'Aquí se ve el video mientras se crea')));
    this.campos = h('fieldset', { class: 'vd-campos', disabled: true },
      campo('Instrumento', this.partSel), campo('Dificultad', this.difSel), campo('Duración', this.durSel), campo('Desde', this.desdeSel),
      campo('Invitación de arriba', this.frase));
    return h('div', { class: 'screen video-crear' },
      h('div', { class: 'ss-head' },
        h('button', { class: 'back-btn', onclick: () => this.back() }, '‹'),
        h('h1', { translate: 'no' }, m.name), h('span', { class: 'count', translate: 'no' }, m.artist)),
      h('div', { class: 'vd-cuerpo' },
        h('div', { class: 'vd-panel' },
          h('p', { class: 'vd-nota' }, 'El bot toca la canción sin fallar y sale un video vertical con sonido. No guarda puntaje, estrellas ni monedas.'),
          this.campos, this.crear, this.barraCaja, this.estado, this.salida),
        this.vista));
  }

  afterMount() {
    this.app.menuBg.stop();
    this.app.preview.stop();
    loadSongChart(this.entry).then((song) => {
      if (!this.el?.isConnected) return;
      this.song = song;
      const partes = PART_ORDER.filter((p) => song.parts[p]);
      this.partSel.replaceChildren(...partes.map((p) => h('option', { value: p, selected: p === ultimo.part }, PARTS[p].label)));
      this.pintaDif();
      this.campos.disabled = this.crear.disabled = false;
      this.estado.textContent = '';
      this.crear.focus();
    }, (err) => { this.estado.textContent = `No se pudo leer la canción: ${err.message}`; });
  }

  beforeUnmount() {
    this.cancela();
    this.suelta();
  }

  back() {
    this.app.show(new SongSelectScreen(this.app, {
      mode: 'pick', video: true, selectId: this.entry.id,
      onPick: (s) => (s ? this.app.show(new VideoScreen(this.app, s)) : this.app.goMenu()),
    }));
  }

  pintaDif() {
    const hay = this.song.parts[this.partSel.value], ds = DIFFS.filter((d) => hay[d]);
    this.difSel.replaceChildren(...ds.map((d) => h('option', { value: d, selected: d === ultimo.diff }, DIFF_LABEL[d])));
    this.pintaDesde();
  }

  // De qué parte de la canción: la mejor (automática), el principio o una sección del chart
  pintaDesde() {
    const antes = this.desdeSel.value, fin = this.song.endTime, dur = Number(this.durSel.value);
    const tope = dur ? fin - dur + 4 : 0;
    const secs = this.song.sections.filter((s) => s.time > 1 && s.time <= tope);
    this.desdeSel.disabled = !dur || tope <= 0;
    this.desdeSel.replaceChildren(
      ...(this.desdeSel.disabled ? [] : [h('option', { value: 'mejor' }, 'La mejor parte (automático)')]),
      h('option', { value: '0' }, 'El principio'),
      ...secs.map((s) => h('option', { value: s.time, translate: 'no' }, `${fmtTime(s.time * 1000)} · ${s.name}`)));
    if ([...this.desdeSel.options].some((o) => o.value === antes)) this.desdeSel.value = antes;
  }

  suelta() {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
    this.salida.replaceChildren();
  }

  cancela() {
    if (this.trabajo) this.trabajo.sigue = false;
  }

  async crea() {
    const yo = (this.trabajo = { sigue: true }), sigue = () => yo.sigue;
    const { song, entry } = this, part = this.partSel.value, diff = this.difSel.value, dur = Number(this.durSel.value);
    const track = song.parts[part][diff], fin = song.endTime;
    const desde = this.desdeSel.value === 'mejor' ? mejorTramo({ notas: track.notes, secciones: song.sections, fin, dur }) : Number(this.desdeSel.value);
    const g = guion({ desde, dur, fin });
    this.suelta();
    this.campos.disabled = true;
    this.crear.textContent = 'Cancelar';
    this.barraCaja.hidden = false;
    const pon = (f, t) => { this.barra.style.width = `${Math.round(Math.min(1, f) * 100)}%`; if (t) this.estado.textContent = t; };
    let sesion = null, blob = null, texto = '';
    try {
      pon(0, 'Preparando…');
      const formato = await formatos(ANCHO, ALTO, TASA);
      if (!formato) throw new Error('este navegador no sabe crear videos. Usa Chrome o Edge al día en un computador');
      sesion = new SesionVideo(this.app, { entry, song, part, diff, guion: g, frase: this.frase.value.trim() });
      // el avance de la descarga lo dice la misma cuenta de bytes de cuando se juega
      const track_ = this.app.downloadTracker(entry, { set: (f, t) => pon(f, t) });
      if (await sesion.prepara({ track: track_, aviso: (t) => pon(1, t), sigue })) {
        sesion.canvas.className = 'vd-lienzo';
        this.vista.replaceChildren(sesion.canvas);
        const t0 = performance.now();
        blob = await graba({
          sesion, formato, sigue,
          avance: (p) => {
            const van = (performance.now() - t0) / 1000, falta = p > 0.02 && van > 3 ? (van / p) * (1 - p) : 0;
            pon(p, p >= 1 ? 'Listo' : `Creando el video… ${Math.floor(p * 100)} %${falta ? ` · faltan unos ${falta < 90 ? `${Math.ceil(falta / 5) * 5} segundos` : `${Math.ceil(falta / 60)} minutos`}` : ''}`);
          },
        });
      }
      if (!blob) texto = 'Video cancelado.';
      else if (formato.audio.mux !== 'aac' || formato.video.mux !== 'avc') texto = 'Este navegador lo creó en un formato que YouTube acepta, pero TikTok e Instagram quizás no. Para esos, créalo en Chrome o Edge en Windows o Mac.';
    } catch (err) {
      console.error(err);
      texto = `No se pudo crear el video: ${err.message}`;
    }
    sesion?.destroy();
    this.trabajo = null;
    if (!this.el?.isConnected) return;
    this.campos.disabled = false;
    this.pintaDesde();
    this.crear.textContent = 'Crear video';
    this.barraCaja.hidden = true;
    this.estado.textContent = texto;
    if (blob) this.muestra(blob);
  }

  muestra(blob) {
    const nombre = nombreArchivo(this.entry.meta.artist, this.entry.meta.name), url = (this.url = URL.createObjectURL(blob));
    this.vista.replaceChildren(h('video', { class: 'vd-lienzo', src: url, controls: true, loop: true, playsinline: true, autoplay: true }));
    const archivo = new File([blob], nombre, { type: 'video/mp4' });
    const comparte = navigator.canShare?.({ files: [archivo] });
    const baja = h('a', { class: 'vd-baja', href: url, download: nombre, 'data-nav': true }, 'Descargar');
    this.salida.replaceChildren(
      h('b', {}, `✓ Video listo · ${(blob.size / 1e6).toLocaleString('es', { maximumFractionDigits: 1 })} MB`),
      h('div', { class: 'vd-botones' }, baja,
        ...(comparte ? [h('button', { 'data-nav': true, onclick: () => navigator.share({ files: [archivo] }).catch(() => {}) }, 'Compartir')] : [])));
    baja.focus();
  }
}
