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
  if (t < 1800) return;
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
      minutos < 4
        ? (12 + Math.floor((t - 1800) / 600) * 8) / 360
        : (90 + Math.floor((t - 7200) / 600) * 54) / 360;
    const intensidad = asedio ? Math.max(8, base * 1.35) : base;
    const racha = avance ? 1 + Math.min(2, j.racha / 1200) : 1;
    const ritmo = intensidad * densidad * racha * (1 + 0.2 * j.mod[12]);
    // Acumula fracciones entre pasos, incluso si la racha cambia a media oleada.
    j.refuerzos = (j.refuerzos || 0) + (48 * ritmo) / (48 + ritmo);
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
    if (libre) j.flanco = 1 - (j.flanco || 0);
    flanco = libre ? j.flanco : avance ? fase : fase / 3;
  }
  for (let i = 0; i < lote; i++) {
    const giro =
      forma === 0
        ? ((i + flanco) % 2) * Math.PI + azar() * 1.35
        : forma === 1
          ? fase * 0.023 + azar() * 1.1
          : azar() * 5.3;
    const especie = azar() < 0.25 ? 1 : 0;
    aparece(
      especie,
      (j.frente || 0) + giro,
      (t < 7200 ? 175 : 244) + azar() * (t < 7200 ? 66 : 138),
      especie,
      true,
    );
  }
}

// Solo cuenta una amenaza que alcanzaría el punto de partida en los próximos
// cuatro pasos. Esquivar por rutina, o con invulnerabilidad, no da el premio.
export function alLimite(j) {
  for (const p of j.tiros) {
    if (p.tipo !== 'mal' || p.d <= 0) continue;
    const dx = j.x - p.x,
      dy = j.y - p.y;
    const cos = Math.cos(p.a),
      sin = Math.sin(p.a);
    const avance = dx * cos + dy * sin;
    if (avance >= 0 && avance <= p.v * Math.min(4, p.d) && Math.abs(dx * sin - dy * cos) < p.r) return true;
  }
  for (const z of j.zonas) {
    if (z.fin < j.t || z.fin > j.t + 3) continue;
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
