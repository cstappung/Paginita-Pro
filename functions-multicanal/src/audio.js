import path from 'node:path';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { rm, stat } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { spawn, spawnSync } from 'node:child_process';
import { AppError } from './http.js';

// La imagen se copia tal cual: solo se rehace el sonido, así que no se pierde calidad y tarda segundos.
const FORMATS = { '.mp4': ['mp4', 'aac', 'video/mp4'], '.m4v': ['mp4', 'aac', 'video/mp4'], '.mov': ['mov', 'aac', 'video/quicktime'], '.webm': ['webm', 'libopus', 'video/webm'], '.avi': ['avi', 'libmp3lame', 'video/x-msvideo'], '.mkv': ['matroska', 'aac', 'video/x-matroska'] };
const LEVEL = -14; // LUFS de la música con el volumen al 100 %: así el control se siente igual con cualquier canción
const LIMIT = 15 * 60_000;
const NO_TOOL = 'No encontramos la herramienta de sonido en la nube.';

const bundled = () => { try { return createRequire(import.meta.url)('ffmpeg-static'); } catch { return null; } };
let exe; // en la nube viene con la app (ffmpeg-static); si no está, se usa el del sistema
const tool = () => (exe ??= [process.env.MULTICANAL_FFMPEG, bundled()].find((p) => p && existsSync(p))
  ?? (spawnSync('ffmpeg', ['-version'], { windowsHide: true }).status === 0 ? 'ffmpeg' : ''));
export const isReady = () => !!tool();

/** `input` alimenta a ffmpeg y `output` recibe lo que entrega; sin ellos, solo importa su registro. */
function ffmpeg(args, { input, output } = {}) {
  return new Promise((resolve, reject) => {
    if (!tool()) return reject(new AppError(NO_TOOL));
    const p = spawn(tool(), ['-hide_banner', '-nostdin', '-nostats', ...args], { windowsHide: true, stdio: [input ? 'pipe' : 'ignore', output ? 'pipe' : 'ignore', 'pipe'] });
    if (input) pipeline(input, p.stdin).catch(() => {}); // si se corta, lo dice el código de salida
    if (output) output(p.stdout);
    let log = '';
    p.stderr.setEncoding('utf8').on('data', (t) => { log = (log + t).slice(-200_000); });
    p.on('error', () => reject(new AppError(NO_TOOL)));
    const limit = setTimeout(() => p.kill(), LIMIT);
    p.on('close', (code) => { clearTimeout(limit); resolve({ ok: code === 0, log }); });
  });
}

async function probe(file) {
  const { log } = await ffmpeg(['-i', file]);
  const [, h, m, s] = log.match(/Duration: (\d+):(\d+):([\d.]+)/) ?? [];
  return { audio: /Stream #0:\d+.*: Audio:/.test(log), video: /Stream #0:\d+.*: Video:/.test(log), duration: h ? h * 3600 + m * 60 + Number(s) : null };
}

const BLOCK = 0.02; // segundos
/** Cuánto bajar la música en cada instante según la voz: baja rápido cuando empieza y vuelve de a poco. */
async function ducking(video) {
  const gains = [];
  let rest = Buffer.alloc(0);
  let now = 0; // decibeles que se le quitan a la música
  const size = 8000 * BLOCK * 2;
  const measure = async (stream) => {
    for await (const chunk of stream) {
      rest = rest.length ? Buffer.concat([rest, chunk]) : chunk;
      let at = 0;
      for (; at + size <= rest.length; at += size) {
        let sum = 0;
        for (let i = at; i < at + size; i += 2) sum += rest.readInt16LE(i) ** 2;
        const level = 10 * Math.log10(sum / (size / 2) / 32768 ** 2 + 1e-10);
        const want = Math.min(12, Math.max(0, (level + 35) * 0.8));
        now += (want - now) * (1 - Math.exp(-BLOCK / (want > now ? 0.03 : 0.5)));
        gains.push(10 ** (-now / 20));
      }
      rest = rest.subarray(at);
    }
  };
  let reading;
  const { ok } = await ffmpeg(['-i', video, '-map', '0:a:0', '-af', 'aresample=async=1:first_pts=0', '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { output: (s) => { reading = measure(s); } });
  await reading;
  if (!ok) throw new AppError('No pudimos leer el audio del video.');
  return gains;
}
/** Aplica esos cambios a la música (estéreo, 48 kHz, 16 bits), sin saltos entre un instante y el siguiente. */
function follow(gains) {
  const per = 48_000 * BLOCK;
  let frame = 0;
  let rest = Buffer.alloc(0);
  return new Transform({ transform(chunk, _, next) {
    const data = Buffer.concat([rest, chunk]);
    const end = data.length - (data.length % 4);
    for (let i = 0; i < end; i += 4, frame++) {
      const x = frame / per; const k = Math.floor(x);
      const a = gains[k] ?? 1; const g = a + ((gains[k + 1] ?? 1) - a) * (x - k);
      data.writeInt16LE(Math.round(data.readInt16LE(i) * g), i);
      data.writeInt16LE(Math.round(data.readInt16LE(i + 2) * g), i + 2);
    }
    rest = data.subarray(end);
    next(null, data.subarray(0, end));
  } });
}

export async function checkMusic(file) {
  if (!(await probe(file)).audio) throw new AppError('Ese archivo no tiene música que podamos leer. Prueba con un MP3, M4A o WAV.');
}

/** Limpia lo que llega de la página: { mute, music, musicName, volume, start, duck }. */
export function readSound(s = {}) {
  const music = s?.music ? String(s.music) : null;
  if (music && !/^[0-9a-f-]{36}$/.test(music)) throw new AppError('Elige la música otra vez.');
  const range = (v, max, other) => { const n = Number(v ?? other); return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : other; };
  return { mute: !!s?.mute, music, musicName: music ? String(s.musicName ?? 'música').slice(0, 200) : null, volume: range(s?.volume, 100, 25), start: range(s?.start, 36_000, 0), duck: s?.duck !== false };
}

/** Qué hay que hacerle al video para un destino; nada si va tal como lo subieron. */
export function planFor(sound, choice) {
  if (choice === 'original') return null;
  if (choice === 'mute') return { mute: true, music: null };
  return sound?.mute || sound?.music ? sound : null;
}

export function validate(fileName) {
  if (!isReady()) return NO_TOOL;
  if (!FORMATS[path.extname(fileName).toLowerCase()]) return 'Para cambiar el sonido, usa un video MP4 o MOV.';
}

/** Crea en `dir` una copia del video con el sonido pedido. `music` es el archivo de la canción, si el plan la usa. */
export async function render({ video, fileName, plan, music, dir }) {
  const problem = validate(fileName);
  if (problem) throw new AppError(problem);
  const [format, codec, mime] = FORMATS[path.extname(fileName).toLowerCase()];
  const out = path.join(dir, randomUUID());
  const info = await probe(video);
  if (!info.video) throw new AppError('No pudimos leer el video para cambiarle el sonido.');
  const track = `${out}.flac`; // la música ya recortada, repetida y con su volumen
  const args = ['-y', '-i', video];
  if (plan.music) {
    const about = await stat(music ?? '').then(() => probe(music), () => { throw new AppError('No encontramos la música. Elígela otra vez.'); });
    if (about.duration && plan.start >= about.duration) throw new AppError('La canción es más corta que el segundo en que pediste empezarla.');
    if (!info.duration) throw new AppError('No pudimos leer la duración del video. Conviértelo a MP4 y vuelve a intentar.');
    const { log } = await ffmpeg(['-i', music, '-map', '0:a:0', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']);
    const loud = Number(log.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)?.[1] ?? LEVEL);
    const gain = Math.max(-30, Math.min(20, LEVEL - loud));
    const d = info.duration;
    const shape = 'aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo';
    const talk = info.audio && !plan.mute;
    const gains = talk && plan.duck ? await ducking(video) : null;
    // Se prepara aparte: repetirla mientras se copia la imagen puede dejar a ffmpeg esperando para siempre.
    const loops = about.duration ? Math.ceil((d + plan.start) / about.duration) : 0;
    const prepare = ['-y', '-stream_loop', String(loops), '-i', music, '-map', '0:a:0', '-af', `${shape},atrim=start=${plan.start},asetpts=PTS-STARTPTS,volume=${gain.toFixed(2)}dB,volume=${(plan.volume / 100).toFixed(3)},atrim=end=${d},afade=t=in:d=0.3${d > 4 ? `,afade=t=out:st=${(d - 1.5).toFixed(3)}:d=1.5` : ''}`];
    let made;
    if (gains) {
      const raw = ['-ar', '48000', '-ac', '2', '-f', 's16le'];
      const changed = follow(gains);
      const [a, b] = await Promise.all([ffmpeg([...prepare, ...raw, '-'], { output: (s) => { pipeline(s, changed).catch(() => {}); } }), ffmpeg(['-y', ...raw, '-i', '-', '-f', 'flac', track], { input: changed })]);
      made = { ok: a.ok && b.ok };
    } else made = await ffmpeg([...prepare, '-f', 'flac', track]);
    if (!made.ok) { await rm(track, { force: true }); throw new AppError('No pudimos preparar la música. Prueba con un MP3.'); }
    // El silencio de base dura lo mismo que el video, por si su audio es más corto. No usar apad ni sidechaincompress:
    // en esta versión de ffmpeg pueden quedarse esperando para siempre al llegar al final.
    const mix = talk ? `anullsrc=r=48000:cl=stereo,atrim=end=${d}[base];[0:a:0]${shape},aresample=async=1:first_pts=0[own];[base][own][1:a:0]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95:level=false[a]` : '[1:a:0]alimiter=limit=0.95:level=false[a]';
    args.push('-i', track, '-filter_complex', mix, '-map', '0:v:0', '-map', '[a]', '-c:v', 'copy', '-c:a', codec, '-b:a', '192k');
  } else args.push('-map', '0:v:0', '-c:v', 'copy', '-an');
  const done = await ffmpeg([...args, ...(['mp4', 'mov'].includes(format) ? ['-movflags', '+faststart'] : []), '-f', format, out]).catch((e) => ({ error: e }));
  await rm(track, { force: true });
  if (!done.ok) {
    await rm(out, { force: true });
    if (done.error) throw done.error;
    console.error(done.log.split('\n').slice(-6).join('\n'));
    throw new AppError('No pudimos cambiar el sonido de este video. Prueba con un MP4.');
  }
  return { filePath: out, size: (await stat(out)).size, mime };
}
