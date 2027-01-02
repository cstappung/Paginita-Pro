// TABLA DE POSICIONES (como en Megabonk): las 10 mejores partidas de cada mapa, siempre a la vista.
//
// RESUMEN: al terminar una partida se anota (nombre, héroe, bajas, tiempo) en la tabla del mapa.
// La tabla se ve al lado del menú, al morir (con tu fila marcada) y, en chiquito, mientras juegas.
//
// POR QUÉ ASÍ: ver a quién tienes justo arriba da ganas de otra partida. Hoy se guarda en ESTE
// navegador; cuando el juego entre a Paginita, las mismas filas saldrán de la base de datos
// para competir entre personas. No hay rivales inventados: los puestos vacíos se ven vacíos.
'use strict';
const PUESTOS = 10;
const cajaTabla = document.getElementById('tabla');
// Tu nombre en la tabla (se recuerda).
const miNombre = () => { try { return localStorage.getItem('hordabonk-nombre') || 'Tú'; } catch { return 'Tú'; } };
// Lee la tabla de un mapa, de mayor a menor.
function leerTabla(m) {
  try {
    const t = JSON.parse(localStorage.getItem('hordabonk-tabla-' + m));
    if (Array.isArray(t)) return t;
  } catch { return []; }
  const vieja = leerMarca(m);                                   // el récord de antes entra como primera fila
  return vieja.n ? [{ n: vieja.n, h: vieja.h, nombre: miNombre(), s: 0 }] : [];
}
// Anota una partida y devuelve en qué puesto quedó (0 = no entró).
function anotar(m, fila) {
  const t = [...leerTabla(m), fila].sort((a, b) => b.n - a.n).slice(0, PUESTOS);
  try { localStorage.setItem('hordabonk-tabla-' + m, JSON.stringify(t)); } catch { /* sin almacenamiento */ }
  return t.indexOf(fila) + 1;
}
const mmss = (s) => s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '—';
// Dibuja la tabla del mapa m. "marcada" es el puesto que se resalta (el de la partida recién jugada).
function pintarTabla(m, marcada = 0) {
  const filas = leerTabla(m);
  const nuevo = (tipo, clase, texto) => { const e = document.createElement(tipo); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; return e; };
  cajaTabla.replaceChildren(nuevo('h3', '', `🏆 ${MUNDOS[m].n}`));
  const nombre = nuevo('input', 'nombre');                      // escribe tu nombre para la tabla
  nombre.maxLength = 14; nombre.value = miNombre(); nombre.setAttribute('aria-label', 'Tu nombre');
  nombre.onchange = () => { try { localStorage.setItem('hordabonk-nombre', nombre.value.trim() || 'Tú'); } catch { /* sin almacenamiento */ } };
  const etiqueta = nuevo('label', 'quien', 'Tu nombre: ');
  etiqueta.append(nombre);
  cajaTabla.append(etiqueta);
  const lista = nuevo('ol');
  for (let i = 0; i < PUESTOS; i++) {
    const f = filas[i], li = nuevo('li', (i < 3 ? 'podio p' + (i + 1) : '') + (i + 1 === marcada ? ' mia' : '') + (f ? '' : ' vacia'));
    li.append(nuevo('i', '', String(i + 1)));
    if (f) {
      const cara = dibujoIcono('heroe' + f.h); cara.className = 'cara';
      const quien = nuevo('span', '', f.nombre); quien.setAttribute('translate', 'no');
      li.append(cara, quien, nuevo('small', '', mmss(f.s)), nuevo('b', '', `☠ ${f.n.toLocaleString('es-CL')}`));
    } else li.append(nuevo('span', '', '—'));
    lista.append(li);
  }
  cajaTabla.append(lista);
  cajaTabla.hidden = false;
}
// La mini tabla del marcador: el de arriba, tú (en vivo) y el de abajo.
function vecinosEnVivo() {
  const t = j.tabla, puesto = t.filter((f) => f.n >= j.bajas).length + 1, filas = [];
  if (puesto > 1) filas.push({ puesto: puesto - 1, ...t[puesto - 2] });
  filas.push({ puesto, n: j.bajas, h: j.h, nombre: miNombre(), yo: true });
  if (t[puesto - 1]) filas.push({ puesto: puesto + 1, ...t[puesto - 1] });
  return filas;
}
