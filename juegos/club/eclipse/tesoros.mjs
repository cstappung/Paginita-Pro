import { icono } from './iconos.mjs';
import { disponible, precio, sacrificio, radioForja } from './botin.mjs';
import { agua, trazar } from './mundo.mjs';

// Si hay agua entre el héroe y el botín, el sendero indica el desvío al puente.
// No se escribe en el estado del combate ni se ejecuta una búsqueda por fotograma.
const desvios = new WeakMap();
function sendero(j, guia) {
  if (j.destino) return j.destino.ruta(j);
  if (!guia) return [];
  const dx = guia.x - j.x,
    dy = guia.y - j.y;
  const pasos = Math.ceil(Math.hypot(dx, dy) / 4);
  for (let i = 1; i < pasos; i++) {
    if (!agua(j.x + (dx * i) / pasos, j.y + (dy * i) / pasos, j.m)) continue;
    let cache = desvios.get(j);
    if (cache?.guia !== guia) {
      cache = { guia, destino: trazar(j.m, guia) };
      desvios.set(j, cache);
    }
    return cache.destino.ruta(j);
  }
  return [];
}
export function tesoros(g, j, w, h) {
  const cerrado = j.descanso > j.t;
  let guia,
    mejor = Infinity,
    rotulo,
    prioridad = Infinity;
  for (const p of j.lugares) {
    const caja = p.tipo === 'caja';
    const forja = p.tipo === 'forja';
    const reto = p.tipo === 'desafio';
    if (!caja && !forja && !reto && p.tipo !== 'maquina' && p.tipo !== 'mercader' && cerrado) continue;
    const dx = p.x - j.x,
      dy = p.y - j.y;
    const puede = disponible(j, p);
    const gratis = p.tipo === 'regalo' || p.tipo === 'jefe' || p.tipo === 'mini';
    const dist = dx * dx + dy * dy;
    const coste = gratis ? -1 : dist;
    if (!caja && puede && !p.omitido && coste < mejor) {
      guia = p;
      mejor = coste;
    }
    if (Math.abs(dx) > w / 2 + 20 || Math.abs(dy) > h / 2 + 36) continue;
    const x = Math.round(p.x),
      y = Math.round(p.y);
    const color =
      p.tipo === 'maquina'
        ? '#72ffb2'
        : p.tipo === 'mercader'
          ? '#ff98f3'
          : reto
            ? '#ff867a'
            : forja
              ? '#63f5f7'
              : p.tipo === 'altar'
                ? '#ff7991'
                : p.tipo === 'arca'
                  ? '#d7abff'
                  : '#ffda65';
    g.fillStyle = '#0c082690';
    g.fillRect(x - 9, y + 5, 19, 4);
    if (caja) {
      g.drawImage(icono('caja'), x - 11, y - 11, 22, 22);
      continue;
    }
    const salto = Math.round(2 * Math.sin(j.t * 0.11 + p.x));
    if (forja) {
      g.beginPath();
      g.arc(x, y, radioForja, 0, 6.284);
      g.fillStyle = '#45eff416';
      g.fill();
      g.strokeStyle = '#64ecf47e';
      g.lineWidth = 1;
      g.stroke();
      g.beginPath();
      g.arc(x, y, radioForja, -Math.PI / 2, -Math.PI / 2 + (6.284 * (p.progreso || 0)) / 90);
      g.strokeStyle = color;
      g.lineWidth = 3;
      g.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + j.t * 0.03;
        g.fillStyle = color;
        g.fillRect(x + Math.cos(a) * radioForja - 1, y + Math.sin(a) * radioForja - 1, 3, 3);
      }
    }
    if (puede) {
      g.fillStyle = color + '30';
      g.fillRect(x - 11, y - 15, 22, 22);
      for (let i = 0; i < 6; i++) {
        g.fillStyle = color;
        g.fillRect(x + (i % 2 ? 12 : -12) + (i % 3), y + 6 - ((j.t + i * 5) % 30), 1, 2);
      }
    }
    if (p.tipo === 'mercader') {
      g.drawImage(icono('mercader' + j.m), x - 18, y - 23, 36, 36);
      if (puede) g.drawImage(icono('doblon'), x + 7, y - 24 + salto, 13, 13);
    } else g.drawImage(icono(p.tipo), x - 15, y - 17 + salto, 30, 30);
    if ((!gratis && !forja && dist > 125 ** 2) || (forja && j.monolito === p)) continue;
    if (coste >= prioridad || dist < 32 ** 2 || p.omitido) continue;
    prioridad = coste;
    rotulo = () => {
      if (gratis) {
        g.drawImage(icono(p.tipo), x - 15, y - 17 + salto, 30, 30);
        g.fillStyle = '#fff8af';
        for (const lado of [-1, 1]) {
          g.fillRect(x + lado * 16 - 1, y - 9 + salto, 2, 10);
          g.fillRect(x + lado * 16 - 3, y - 5 + salto, 6, 2);
        }
      }
      const texto =
        p.tipo === 'mercader'
          ? puede
            ? 'TIENDA'
            : 'VENDIDO'
          : p.tipo === 'maquina'
            ? '777'
            : reto
              ? 'DUELO'
              : forja
                ? 'FORJA'
                : gratis
                  ? 'GRATIS'
                  : p.tipo === 'altar'
                    ? '-' + sacrificio(j) + ' PV'
                    : p.tipo === 'idolo'
                      ? 'ÍDOLO'
                      : precio(j, p.tipo) === 0
                        ? 'LLAVE'
                        : precio(j, p.tipo) + ' ORO';
      g.font = '10px Negra';
      g.textAlign = 'center';
      const ancho = Math.ceil(g.measureText(texto).width / 2) + 3;
      g.fillStyle = '#100b26ed';
      g.fillRect(x - ancho, y - 28 + salto, ancho * 2, 12);
      g.fillStyle = puede ? color : '#ccc0cf';
      g.fillText(texto, x, y - 19 + salto);
      g.textAlign = 'start';
    };
  }
  const ruta = sendero(j, guia);
  if (ruta.length) {
    const fase = Math.floor(j.t / 5) % 3;
    for (let i = 3; i < ruta.length; i += 2) {
      const { x, y } = ruta[i];
      if (Math.abs(x - j.x) > w / 2 || Math.abs(y - j.y) > h / 2) break;
      g.fillStyle = '#201632c0';
      g.fillRect(x - 2, y - 2, 5, 5);
      g.fillStyle = ((i - 3) / 2) % 3 === fase ? '#fffad1' : '#ffd65d';
      g.fillRect(x - 1, y - 1, 3, 3);
    }
    return rotulo;
  }
  if (!guia || j.destino) return rotulo;
  const dx = guia.x - j.x,
    dy = guia.y - j.y;
  if (Math.abs(dx) < w * 0.45 && Math.abs(dy) < h * 0.4) return rotulo;
  const k = Math.min((w * 0.44) / Math.abs(dx), (h * 0.39) / Math.abs(dy));
  g.save();
  g.translate(Math.round(j.x + dx * k), Math.round(j.y + dy * k));
  g.rotate(Math.atan2(dy, dx));
  g.fillStyle = '#ffe480';
  g.beginPath();
  g.moveTo(14, 0);
  g.lineTo(7, -5);
  g.lineTo(7, 5);
  g.fill();
  g.rotate(-Math.atan2(dy, dx));
  g.drawImage(icono(guia.tipo), -9, -10, 18, 18);
  g.restore();
  return rotulo;
}
