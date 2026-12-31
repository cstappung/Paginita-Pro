import { icono } from './iconos.mjs';
import { costeGiro, usos, paradas, finGiro, girando } from './fortuna.mjs';
import { sonido, recuperarSalida } from './sonido.mjs';

const simbolos = ['doblon', 'cuarzo', 'elixir', 'sol', 'siete'];
const nombres = ['oro', 'cristal', 'poción', 'sol', 'siete'];
const reposo = [1, 4, 0];

function pintar(c, signos, t, breve, anterior = reposo) {
  const g = c.getContext('2d');
  g.setTransform(c.width / 180, 0, 0, c.height / 86, 0, 0);
  g.imageSmoothingEnabled = true;
  const r = (x, y, w, h, k) => {
    g.fillStyle = k;
    g.fillRect(x, y, w, h);
  };
  g.clearRect(0, 0, 180, 86);
  const pleno = signos.every((s) => s === 4) && t >= finGiro;
  const oro = pleno ? '#fff185' : '#ffb940';
  const fase = breve ? 0 : Math.floor(t / 3);
  // Bastidor de esmalte, bombillas, brazo y línea de pago.
  r(9, 8, 149, 76, '#481332');
  r(11, 3, 145, 78, oro);
  r(8, 6, 151, 71, oro);
  r(11, 8, 145, 66, '#a52150');
  r(15, 12, 137, 57, '#49103c');
  r(17, 14, 133, 53, '#190d2a');
  for (let i = 0; i < 18; i++)
    for (const y of [5, 75]) {
      r(14 + i * 8, y, 4, 4, (i + fase) % 3 === 0 ? '#fffde7' : '#db6430');
      r(15 + i * 8, y, 2, 2, '#fff7a5');
    }
  const mango = 13 + (breve || t >= 14 ? 0 : Math.round(42 * Math.sin((t * Math.PI) / 14)));
  r(159, 44, 13, 9, '#be592e');
  r(166, Math.min(48, mango), 5, Math.abs(mango - 48) + 3, '#adb3d5');
  r(167, Math.min(48, mango), 2, Math.abs(mango - 48) + 3, '#fff2e6');
  r(161, mango - 5, 15, 12, '#b02658');
  r(163, mango - 7, 11, 13, '#ff5079');
  r(164, mango - 5, 5, 3, '#fff4d7');
  for (let i = 0; i < 3; i++) {
    const x = 19 + i * 43;
    const p = Math.min(1, t / paradas[i]);
    const viaje = (10 + ((anterior[i] - signos[i] + 5) % 5) + 5 * i) * (1 - p) ** 2;
    const fila = Math.floor(viaje);
    const avance = Math.round((viaje - fila) * 40);
    r(x, 16, 41, 49, p === 1 ? '#fff3c9' : '#dbb7b8');
    g.save();
    g.beginPath();
    g.rect(x, 16, 41, 49);
    g.clip();
    for (let k = -1; k <= 2; k++) {
      const id = (signos[i] + fila + k + 5) % 5;
      if (breve && p < 1) {
        if (k === 0) r(x + 16, 39, 9, 3, '#753454');
      } else g.drawImage(icono(simbolos[id]), x + 1, 21 + k * 40 - avance, 39, 39);
    }
    g.restore();
    for (let a = 0; a < 4; a++) {
      r(x, 16 + a * 2, 41, 2, '#64375535');
      r(x, 63 - a * 2, 41, 2, '#64375535');
    }
  }
  for (let i = 0; i < 7; i++) {
    r(10 + i, 34 + i, 2, 13 - 2 * i, '#ffec6c');
    r(155 - i, 34 + i, 2, 13 - 2 * i, '#ffec6c');
  }
  if (pleno && !breve)
    for (let i = 0; i < 23; i++) {
      const x = (i * 37 + 7) % 159,
        y = Math.round((i * 13 + t * 2) % 82);
      if (x > 16 && x < 151 && y > 12 && y < 69) continue;
      r(x - 2, y, 6, 2, '#fffbd2');
      r(x, y - 2, 2, 6, '#fffbd2');
    }
}

function acento(f, t, previo, breve) {
  if (t < finGiro && Math.floor(t / 4) !== Math.floor(previo / 4) && !breve)
    sonido('trinquete', Math.floor(t / 4));
  for (const [i, fin] of paradas.entries())
    if (t >= fin && previo < fin && !breve) sonido('parada' + i, i, (i - 1) * 0.52);
  if (t >= finGiro && previo < finGiro)
    sonido(f.pleno ? 'pleno' : f.trio ? 'legendaria' : f.oro ? 'oro' : 'vacio');
}

// El reloj del combate se detiene en el puesto. Solo se graba pulsar o salir.
export function mostrarMaquina(modal, j, entrada, salir, breve) {
  const p = j.maquina;
  modal.className = 'tragaperras';
  modal.innerHTML = `<h2>Fortuna <b>777</b></h2>
    <div class="saldo"></div>
    <button class="palanca" aria-label="Tirar de la palanca"><canvas width="1080" height="516"></canvas></button>
    <output aria-live="polite">Prueba tu suerte</output>
    <p>Pareja +4 · Trío +35 · 777 +77 oro<br>Daño 7 s · Trío +50% · 777 ×2</p>
    <div class="mandos"><button class="primario tirar">Girar · ${costeGiro} oro</button><button class="retirar">Salir</button></div>`;
  const saldo = modal.querySelector('.saldo'),
    palanca = modal.querySelector('.palanca'),
    c = modal.querySelector('canvas'),
    texto = modal.querySelector('output'),
    tirar = modal.querySelector('.tirar'),
    retirar = modal.querySelector('.retirar');
  let anterior = reposo;
  function actualizar() {
    const quedan = usos - (p.usos || 0);
    saldo.textContent =
      j.oro + ' oro · ' + quedan + (quedan === 1 ? ' giro disponible' : ' giros disponibles');
    tirar.disabled = palanca.disabled = !quedan || j.oro < costeGiro;
    retirar.disabled = false;
    if (tirar.disabled) tirar.textContent = quedan ? 'Falta oro' : 'Agotada';
  }
  tirar.onclick = palanca.onclick = () => {
    if (tirar.disabled) return;
    recuperarSalida();
    retirar.disabled = tirar.disabled = palanca.disabled = true;
    entrada(1);
    const f = j.fortuna;
    saldo.textContent = j.oro - f.oro + ' oro · −' + costeGiro + ' oro';
    texto.textContent = 'Girando…';
    texto.className = '';
    sonido('palanca');
    let previo = -1;
    const inicio = performance.now();
    function cuadro(ahora) {
      if (!modal.open || j.maquina !== p || j.fortuna !== f) return;
      const t = Math.max(0, (ahora - inicio) * 0.03 * (breve ? 3 : 1));
      pintar(c, f.signos, t, breve, anterior);
      acento(f, t, previo, breve);
      if (t >= finGiro && previo < finGiro) {
        texto.textContent = (f.pleno ? '¡777! ' : '') + f.premio;
        texto.className = f.oro ? 'ganado' : '';
        palanca.setAttribute(
          'aria-label',
          f.signos.map((i) => nombres[i]).join(', ') + '. Tirar de la palanca',
        );
        anterior = f.signos;
        actualizar();
      }
      previo = t;
      if (t < finGiro || (f.pleno && !breve && t < 75)) requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
  };
  retirar.onclick = salir;
  pintar(c, anterior, finGiro, true);
  actualizar();
  modal.showModal();
  modal.scrollTop = 0;
}

export function mostrarPortatil(panel, j, breve) {
  if (!girando(j)) {
    if (!panel.hidden) panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const f = j.fortuna,
    t = j.t - f.inicio;
  pintar(panel.firstElementChild, f.signos, t, breve);
  acento(f, t, t - 1, breve);
  panel.lastElementChild.textContent = f.premio || 'Fortuna';
}
