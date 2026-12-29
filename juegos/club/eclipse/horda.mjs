import { salidaSello, baldosa } from './mundo.mjs';
import { rotarPatrulla } from './rangos.mjs';
// Índice transitorio. Las celdas son de 32 unidades, la isla mide menos de 512 celdas.
const clave = (x, y) => Math.floor(x / 32) + 512 * Math.floor(y / 32);
export class Rejilla {
  celdas = new Map();
  libres = [];
  iniciar(lista) {
    for (const grupo of this.celdas.values()) {
      grupo.length = 0;
      this.libres.push(grupo);
    }
    this.celdas.clear();
    for (const e of lista) this.insertar(e, clave(e.x, e.y));
  }
  insertar(e, k) {
    let grupo = this.celdas.get(k);
    if (!grupo) this.celdas.set(k, (grupo = this.libres.pop() || []));
    e.celda = k;
    e.indice = grupo.length;
    grupo.push(e);
  }
  mover(e) {
    const k = clave(e.x, e.y);
    if (k === e.celda) return;
    if (e.celda !== undefined) {
      const grupo = this.celdas.get(e.celda);
      const ultimo = grupo.pop();
      if (ultimo !== e) {
        ultimo.indice = e.indice;
        grupo[e.indice] = ultimo;
      }
    }
    this.insertar(e, k);
  }
  // Recorrer anillos de celdas desde el origen permite parar en cuanto
  // la distancia mínima del siguiente supera a la del mejor candidato.
  primero(p, radio, omitidos) {
    let mejor = radio * radio,
      blanco;
    const cx = Math.floor(p.x / 32),
      cy = Math.floor(p.y / 32);
    for (let n = 0; n * 32 < radio + 32; n++) {
      for (let y = cy - n; y <= cy + n; y++) {
        const salto = y === cy - n || y === cy + n ? 1 : 2 * n;
        for (let x = cx - n; x <= cx + n; x += salto) {
          const grupo = this.celdas.get(x + 512 * y);
          if (!grupo) continue;
          for (const e of grupo) {
            if (e.hp <= 0) continue;
            const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2;
            if (d < mejor && !omitidos?.has(e)) {
              mejor = d;
              blanco = e;
            }
          }
        }
      }
      if (mejor <= (n * 32) ** 2) break;
    }
    return blanco;
  }
  buscar(p, r, impacto) {
    const alcance = r + (impacto ? 14 : 0);
    const finX = Math.floor((p.x + alcance) / 32),
      finY = Math.floor((p.y + alcance) / 32);
    const encontrados = [];
    for (let y = Math.floor((p.y - alcance) / 32); y <= finY; y++)
      for (let x = Math.floor((p.x - alcance) / 32); x <= finX; x++) {
        const grupo = this.celdas.get(x + 512 * y);
        if (!grupo) continue;
        for (const e of grupo) {
          const d = impacto ? Math.max(3, r + (e.radio ?? 7) - 7) : r;
          if (e.hp > 0 && (p.x - e.x) ** 2 + (p.y - e.y) ** 2 < d * d) encontrados.push(e);
        }
      }
    return encontrados;
  }
}

// Doce segundos de avance, cuatro de retirada y cuatro para recoger el botín.
// El hueco de la formación gira, pero los enemigos terrestres siguen buscando puentes.
export function oleada(j, aparece, cantidad, densidad = 1) {
  const { t, azar, m } = j;
  if (t < (j.version >= 8 ? 600 : 1800)) return;
  const fase = t % 600;
  const avance = j.version >= 5 && t >= 18000;
  const libre = j.version >= 6;
  if (fase >= 360 || (!libre && !avance && fase % 3)) return;
  const asedio = t % 18000 >= 16200;
  let lote;
  if (libre) {
    // Los refuerzos dependen del reloj y del combo, nunca de los supervivientes.
    const minutos = Math.floor(t / 1800);
    const base =
      j.version >= 8 && minutos < 4
        ? (16 + Math.floor((t - 600) / 600) * 7) / 360
        : minutos < 4
          ? (12 + Math.floor((t - 1800) / 600) * 8) / 360
          : ((j.version >= 8 ? 100 : 90) + Math.floor((t - 7200) / 600) * 54) / 360;
    const intensidad = asedio ? Math.max(8, base * 1.35) : base;
    const racha = avance ? 1 + Math.min(2, j.racha / 1200) : 1;
    const ritmo = intensidad * densidad * racha * (1 + 0.2 * j.mod[12]);
    // Acumula fracciones entre pasos, incluso si la racha cambia a media oleada.
    // La raíz suaviza el crecimiento después del primer asedio sin
    // imponer un máximo al tamaño de las tandas ni a la población.
    const caudal = j.version >= 8 ? ritmo / Math.sqrt(1 + ritmo / 19) : (48 * ritmo) / (48 + ritmo);
    j.refuerzos = (j.refuerzos || 0) + caudal;
    lote = Math.floor(j.refuerzos);
    j.refuerzos -= lote;
  } else {
    // Cadencia original de las repeticiones guardadas hasta la versión 5.
    const limite =
      t < 7200
        ? 12 + Math.floor((t - 1800) / 600) * 8
        : asedio
          ? 2250
          : Math.min(1550, 90 + Math.floor((t - 7200) / 600) * 54);
    const ritmo = avance ? (1 + j.mod[12] * 0.2) * (1 + Math.min(2, j.racha / 1200)) : 1;
    const base = Math.ceil(limite / 85);
    const cuota = avance ? Math.min(40, (base * ritmo) / 3) : base;
    lote = Math.min(limite - cantidad, Math.floor((fase + 1) * cuota) - Math.floor(fase * cuota));
  }
  const forma = (Math.floor(t / 600) + m) % 3;
  if (!fase) {
    j.frente = azar() * Math.PI * 2;
    j.formacion = ['Pinza', 'Espiral', 'Cerco'][forma];
  }
  let flanco = 0;
  if (forma === 0 && lote === 1) {
    if (libre) j.ladoPinza = 1 - (j.ladoPinza || 0);
    flanco = libre ? j.ladoPinza : avance ? fase : fase / 3;
  }
  for (let i = 0; i < lote; i++) {
    const giro =
      forma === 0
        ? ((i + flanco) % 2) * Math.PI + azar() * 1.35
        : forma === 1
          ? fase * 0.023 + azar() * 1.1
          : azar() * 5.3;
    const especie = j.version >= 8 ? rotarPatrulla(j, true) : azar() < 0.25 ? 1 : 0;
    aparece(
      especie === 1 ? 1 : 0,
      (j.frente || 0) + giro,
      (t < 7200 ? 175 : 244) + azar() * (t < 7200 ? 66 : 138),
      especie,
      true,
    );
  }
}

// Solo cuenta una amenaza que alcanzaría el punto de partida en los próximos
// cuatro pasos. Esquivar por rutina, o con invulnerabilidad, no da el premio.
export function trayectoria(p, j, edad, a = p.a, x = p.x, y = p.y) {
  if (p.forma === 'curva') return a + p.giro;
  if (p.forma === 'onda') return p.origen + Math.sin(edad * 0.21) * p.giro * 9;
  if (p.forma === 'retorno' && edad === p.cambio) return a + Math.PI;
  if (p.forma === 'busca' && edad < p.cambio) {
    const giro = Math.atan2(j.y - y, j.x - x) - a;
    return a + Math.max(-0.041, Math.min(0.041, Math.atan2(Math.sin(giro), Math.cos(giro))));
  }
  return a;
}
export const esquirla = { v: 2.65, r: 6 };
export const abanico = (p, i) => p.a + (i - (p.fragmentos - 1) / 2) * p.apertura;
export function alLimite(j, pasos = 4, inicio = j.t) {
  for (const p of j.tiros) {
    if (p.tipo !== 'mal' || p.d <= 0) continue;
    const dx = j.x - p.x,
      dy = j.y - p.y;
    if (j.version >= 8) {
      // Comprobar el disco tras cada avance, incluso en trayectorias curvas.
      if (p.forma !== 'divide' && dx * dx + dy * dy > (pasos * p.v + p.r) ** 2) continue;
      let { x, y, a } = p;
      for (let k = 1; k <= Math.min(pasos, p.d); k++) {
        const edad = 95 - p.d + k;
        if (p.forma === 'divide' && edad === p.cambio) {
          // El bucle del motor avanza los fragmentos en ese mismo paso.
          for (let i = 0; i < p.fragmentos; i++) {
            const dx = Math.cos(abanico(p, i)) * esquirla.v;
            const dy = Math.sin(abanico(p, i)) * esquirla.v;
            for (let n = 1; n <= pasos + 1 - k; n++)
              if ((j.x - x - n * dx) ** 2 + (j.y - y - n * dy) ** 2 < esquirla.r ** 2) return true;
          }
          break;
        }
        if (p.forma) a = trayectoria(p, j, edad, a, x, y);
        x += p.v * Math.cos(a);
        y += p.v * Math.sin(a);
        if ((j.x - x) ** 2 + (j.y - y) ** 2 < p.r * p.r) return true;
      }
    } else {
      const cos = Math.cos(p.a),
        sin = Math.sin(p.a);
      const avance = dx * cos + dy * sin;
      if (avance >= 0 && avance <= p.v * Math.min(4, p.d) && Math.abs(dx * sin - dy * cos) < p.r) return true;
    }
  }
  const sello = j.selloTiempo;
  if (
    sello &&
    sello.fin >= inicio &&
    sello.fin < inicio + pasos &&
    (j.x - sello.x) ** 2 + (j.y - sello.y) ** 2 < sello.r ** 2
  )
    return true;
  for (const z of j.zonas) {
    if (z.fin < inicio || z.fin >= inicio + pasos) continue;
    const dx = j.x - z.x,
      dy = j.y - z.y;
    if (z.tipo === 'riesgo' && dx * dx + dy * dy < z.r * z.r) return true;
    if (
      z.tipo === 'corte' &&
      Math.abs(dx * Math.sin(z.a) - dy * Math.cos(z.a)) < 14 &&
      Math.abs(dx * Math.cos(z.a) + dy * Math.sin(z.a)) < 205
    )
      return true;
  }
  return false;
}

// En el próximo paso la recarga baja antes de leer la evasión. La
// invulnerabilidad se descuenta después, por lo que aún impide la perfecta.
export function ventanaEvasion(j) {
  if (j.inv > 0 || j.recarga > 1 || j.fin || !alLimite(j, 12, j.t + 1)) return 0;
  return alLimite(j, 4, j.t + 1) ? 2 : 1;
}

// Salvas de flanco. La Luna gira entre ataques, Jade cambia de orilla
// y Ceniza deja caer dos frentes diagonales. El pasillo viaja con la fila.
export function flanco(j, disparar) {
  // Antes del asedio, una salva por ronda en la pausa entre guardianes
  // y minijefes. La trayectoria queda fijada al avisar, sin seguir al héroe.
  const temprana = j.t < 10800;
  if (temprana && (j.version < 11 || j.t < 900)) return;
  const fase = j.t % 600;
  const turno = Math.floor(j.t / (temprana ? 900 : 600));
  const segunda = fase === 134 && j.t >= 18000;
  if (temprana ? j.t % 900 === 120 : fase === 48 || segunda) {
    let a = [
      ((turno % 8) * Math.PI) / 4 + (segunda ? Math.PI / 2 : 0),
      (turno % 2 ? Math.PI : 0) + (segunda ? Math.PI : 0),
      ((segunda ? 3 : 1) * Math.PI) / 4,
    ][j.m];
    const hueco = (turno + Number(segunda)) % 2 ? 3 : -3;
    if (temprana) {
      // Conserva el patrón de la isla cuando se puede llegar al carril.
      // En un puente o junto a la costa, gira la fila hacia una ruta viable.
      const centro = { x: j.x, y: j.y, r: 35 };
      const lado = (Math.sign(hueco) * Math.PI) / 2;
      const directa = salidaSello(j, centro, a + lado);
      if (!directa || directa.length > 10) {
        const ruta = salidaSello(j, centro);
        if (!ruta || ruta.length > 10) return;
        const salida = ruta.at(-1);
        a = Math.atan2(salida.y - j.y, salida.x - j.x) - lado;
      }
    }
    const aviso = temprana ? Math.max(24, 39 - 3 * turno) : 24;
    j.flanco = { x: j.x, y: j.y, inicio: j.t, fin: j.t + aviso, a, hueco };
  }
  const fila = j.flanco;
  if (!fila || fila.fin !== j.t) return;
  const dx = Math.cos(fila.a),
    dy = Math.sin(fila.a);
  for (let k = -12; k <= 12; k++) {
    if (Math.abs(k - fila.hueco) <= 1) continue;
    const origen = { x: fila.x - dx * 140 - dy * k * 15, y: fila.y - dy * 140 + dx * k * 15 };
    const p = disparar('mal', origen, fila.a, 3.5, 84, 23, 8);
    p.salva = true;
  }
  j.flanco = null;
}

// Un enemigo de mando puede cortar una trayectoria sostenida. Se mide el
// desplazamiento real, incluida la deriva junto a una pared. La marca queda
// fija desde el aviso y esperar en el origen siempre evita ese ataque.
export function interceptar(j, antes) {
  const dx = j.x - antes.x, dy = j.y - antes.y;
  const paso = Math.hypot(dx, dy);
  const rumbo = j.marcha;
  if (j.rodar || j.nube > j.t || paso < 0.5 || paso > 7) {
    j.marcha = null;
    return;
  }
  if (!rumbo || dx * rumbo.x + dy * rumbo.y < paso * Math.hypot(rumbo.x, rumbo.y) * 0.93) {
    j.marcha = { x: dx, y: dy, pasos: 1 };
    return;
  }
  rumbo.x += (dx - rumbo.x) * 0.2;
  rumbo.y += (dy - rumbo.y) * 0.2;
  rumbo.pasos++;
  if (j.t < 360 || rumbo.pasos < 21 || j.t < j.proximoCorte || j.flanco || j.selloTiempo) return;
  const mando = j.enemigos.find((e) =>
    (e.tipo === 3 || e.mini) && e.hp > 0 && !(e.hielo > j.t) &&
    (e.x - j.x) ** 2 + (e.y - j.y) ** 2 < 185 ** 2);
  if (!mando && j.t < 900) return;
  const jefe = mando?.tipo === 3;
  const aviso = jefe ? 26 : 30;
  const radio = jefe ? 27 : mando ? 23 : 19;
  const x = j.x + aviso * rumbo.x, y = j.y + aviso * rumbo.y;
  if (Math.hypot(x - j.x, y - j.y) < radio + 7 || !baldosa(x, y, j.terreno)) return;
  j.zonas.push({
    tipo: 'riesgo', x, y, r: radio, inicio: j.t, fin: j.t + aviso,
    extra: jefe ? 14 : mando ? 8 : 2, intercepcion: true,
  });
  j.proximoCorte = j.t + (jefe ? 89 : mando ? 117 : 153);
}
