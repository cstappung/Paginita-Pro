// INTERFAZ: teclado, dedo, botones, pantalla de elegir y el bucle que lo mueve todo.
'use strict';
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return; // escribiendo tu nombre
  const k = e.key.toLowerCase(); teclas.add(k);
  if (k === ' ') { e.preventDefault(); especial(); }
  if (k === 'escape' || k === 'p') pausar();
  if (j?.modo === 'fin' && k === 'enter') { e.preventDefault(); nueva(j.h); } // revancha al instante
  if (j?.modo === 'elegir' && '1234'.includes(k)) caja.querySelectorAll('.carta')[k - 1]?.click();
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => { teclas.clear(); if (j?.modo === 'juego') pausar(); }); // cambiar de pestaña pausa
addEventListener('pointermove', (e) => {
  if (palanca && e.pointerId === palanca.id) {                // joystick: distancia desde donde tocaste
    palanca.dx = Math.max(-1, Math.min(1, (e.clientX - palanca.x) / 40));
    palanca.dy = Math.max(-1, Math.min(1, (e.clientY - palanca.y) / 40));
  }
});
lienzo.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') palanca = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
});
for (const fin of ['pointerup', 'pointercancel']) addEventListener(fin, (e) => { if (palanca?.id === e.pointerId) palanca = null; });
// El navegador solo deja sonar después de un toque: ahí arranca la música del menú.
let sonando = false;
for (const toque of ['pointerdown', 'keydown']) addEventListener(toque, () => {
  FX.preparar();                                              // carga las grabaciones
  if (sonando || !window.SON) return;
  sonando = true;
  if (!j || j.modo === 'menu') window.SON.menuMusical(); else MUSICA.sigue();
  mezcla();
});
$('#volumen').oninput = (e) => { volumen = e.target.value / 100; mezcla(); };
$('#musica').oninput = (e) => { musicaVol = e.target.value / 100; mezcla(); };
$('#mudo').onclick = (e) => { mudo = !mudo; e.target.textContent = mudo ? '🔇' : '🔊'; mezcla(); };
$('#pausa').onclick = (e) => { pausar(); e.target.blur(); };
// El poder responde al TOCAR, no al "clic": con un dedo moviendo, el navegador no genera clic para el segundo.
$('#especial').onpointerdown = (e) => { e.preventDefault(); especial(); };
$('#especial').onclick = (e) => { if (!e.detail) especial(); e.target.blur(); }; // teclado (Enter sobre el botón)

// ---------- Pantalla para escoger mapa y héroe ----------
function elegirHeroe(h = j?.h ?? 0) {
  const veniaDeJugar = j && j.modo !== 'menu';
  if (j) j.modo = 'menu';
  if (veniaDeJugar) { MUSICA.parar(); window.SON?.menuMusical(); mezcla(); }
  panel.style.backgroundImage = `url("${RUTAS['fondo' + mundo]}")`; // paisaje del mapa elegido
  mostrar('PRO HordaBonk', (conDedo ? 'Arrastra el dedo para moverte' : 'Muévete con WASD o las flechas') + ': tus armas disparan solas. La horda no se acaba. Tu puntaje son las bajas: ¿cuántas aguantas?', []);
  const fila = (clase, botones) => { const d = document.createElement('div'); d.className = clase; d.append(...botones); caja.append(d); };
  setTimeout(() => j?.modo === 'menu' && caja.append(Object.assign(document.createElement('div'), { className: 'credito', textContent: 'Algunos sonidos: elevenlabs.io · Freesound (CC0)' })));
  const boton = (texto, elegido, alClic) => {
    const b = document.createElement('button'); b.textContent = texto; b.onclick = alClic;
    if (elegido) b.className = 'elegido';
    return b;
  };
  fila('fila', MUNDOS.map((m, i) => {
    const marca = leerMarca(i), b = boton(m.n, i === mundo, () => { mundo = i; elegirHeroe(h); });
    b.append(Object.assign(document.createElement('div'), { className: 'marca', textContent: marca.n ? `${medalla(marca.n)}☠ ${marca.n.toLocaleString('es-CL')} · ${HEROES[marca.h].nombre}` : 'sin récord' }));
    return b;
  }));
  caja.append(Object.assign(document.createElement('p'), { className: 'regla', textContent: MAPAS[mundo].regla }));
  fila('rejilla', HEROES.map((x, i) => {
    const b = boton(x.nombre, i === h, () => elegirHeroe(i));
    b.prepend(dibujoIcono('heroe' + i));
    b.firstChild.className = '';
    return b;
  }));
  const x = HEROES[h], ficha = document.createElement('div');
  ficha.className = 'ficha';
  const texto = document.createElement('p');
    texto.textContent = `${ARMAS[x.arma].n}: ${ARMAS[x.arma].t} Especial${conDedo ? '' : ' (Espacio)'}: ${x.especial}. Vida ${x.vida} · Velocidad ${x.vel}.`;
  ficha.append(dibujoIcono(x.arma), texto);
  const jugar = boton('¡Jugar!', false, () => { panel.style.backgroundImage = ''; acostar(); nueva(h); });
  jugar.className = 'carta jugar';
  caja.append(ficha, jugar);
  pintarTabla(mundo);                                         // la clasificación, siempre a la vista
}

// ---------- Celular de pie: recomendar girar ----------
const dePie = matchMedia('(orientation: portrait)');           // ¿la pantalla está vertical?
const conDedo = matchMedia('(pointer: coarse)').matches;       // ¿se usa con el dedo?
let quiereDePie = false;                                       // el jugador dijo "igual juego así"
function revisarGiro() {
  const mostrarAviso = conDedo && dePie.matches && !quiereDePie;
  $('#gira').hidden = !mostrarAviso;
  if (mostrarAviso && j?.modo === 'juego') pausar();           // nadie debe morir mientras gira el teléfono
}
dePie.addEventListener('change', revisarGiro);
$('#depie').onclick = () => { quiereDePie = true; revisarGiro(); };
// En Android, al tocar Jugar se pide pantalla completa y dejarla acostada (si el navegador deja).
async function acostar() {
  if (!conDedo) return;
  try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch { /* iPhone no lo permite: queda el aviso */ }
}

// ---------- Bucle principal ----------
let nitidez = 1;                                               // 1 = toda la resolución de la pantalla
const ajustar = () => {                                         // el lienzo usa los píxeles REALES (celular o 4K)
  const real = Math.min(3, devicePixelRatio || 1), tope = Math.sqrt((3840 * 2160) / (innerWidth * innerHeight));
  const d = Math.min(real, tope) * nitidez;
  lienzo.width = Math.round(innerWidth * d); lienzo.height = Math.round(innerHeight * d);
};
// En pantallas grandes (2K, 4K) los menús y botones crecen en la misma proporción.
const escalar = () => document.documentElement.style.setProperty('--esc', Math.max(1, Math.min(innerWidth / 1280, innerHeight / 720)));
addEventListener('resize', ajustar); ajustar();
addEventListener('resize', escalar); escalar();
let antes = performance.now();
function cuadro(ahora) {                                      // se llama unas 60 veces por segundo
  const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; // tope para evitar saltos
  if (j?.modo === 'cayendo') caer(dt);
  if (j?.modo === 'juego') {
    if (j.congela > 0) j.congela -= dt; else paso(dt);         // la pausita del golpe fuerte
  }
  dibujar();
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);
elegirHeroe();
revisarGiro();

// ---------- Recordar tus ajustes ----------
const guardaAjustes = () => { try { localStorage.setItem('hordabonk-ajustes', JSON.stringify({ volumen, musicaVol, mudo })); } catch { /* sin almacenamiento */ } };
try {
  const a = JSON.parse(localStorage.getItem('hordabonk-ajustes'));
  if (a) {
    ({ volumen, musicaVol, mudo } = a);
    $('#volumen').value = volumen * 100; $('#musica').value = musicaVol * 100;
    $('#mudo').textContent = mudo ? '🔇' : '🔊';
  }
} catch { /* ajustes dañados: se usan los de siempre */ }
addEventListener('input', guardaAjustes); addEventListener('click', guardaAjustes);
// Enter en el menú empieza la partida.
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT' && e.target.type === 'text') return; if (e.key === 'Enter' && j?.modo === 'menu' || e.key === 'Enter' && !j) { e.preventDefault(); caja.querySelector('.jugar, button.carta:last-of-type')?.click(); } });
