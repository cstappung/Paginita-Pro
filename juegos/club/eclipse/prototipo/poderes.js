// PODERES: las armas propias de cada héroe y los 8 especiales.
// CÓMO FUNCIONA: casi todo es una "bala" (se mueve) o una "zona" (círculo en el
// suelo que hace daño cada cierto tiempo). Con esas dos piezas salen todos.
// POR QUÉ: menos código distinto = menos errores y es fácil inventar armas.
'use strict';

// Crea una zona. daño = cuánto quita; cada = cada cuántos segundos golpea.
function zona(x, y, r, t, daño, extra) {
  j.zonas.push({ fuente, x, y, r, t, daño, cada: 0.4, reloj: 0, color: '#6ee7ff', ...extra });
}
// Actualiza las zonas: atraen, golpean, explotan y desaparecen.
function moverZonas(dt) {
  for (const z of j.zonas) {
    z.t -= dt; z.reloj -= dt;
    fuente = z.fuente;                                          // el daño cuenta para su arma
    if (z.sigue) { z.x = j.x; z.y = j.y; }                      // zonas pegadas a ti
    if (z.tira) for (const e of cercanos(z.x, z.y, z.r * 2.2))  // atraer hacia el centro
      if (!e.jefe) { e.x += (z.x - e.x) * dt * z.tira; e.y += (z.y - e.y) * dt * z.tira; }
    if (z.mina) {                                               // una mina espera a que la pisen
      if (cercanos(z.x, z.y, 12).length) {
        z.t = 0;
        for (const e of cercanos(z.x, z.y, z.r)) herir(e, z.daño);
        j.fx.push({ estallido: z.r, x: z.x, y: z.y, t: 0.25, color: z.color });
        if (z.fuego) zona(z.x, z.y, z.r * 0.8, 2, z.daño / 4, { color: '#ff9b4a' });
      }
      continue;
    }
    if (z.reloj <= 0 && z.daño) {                               // toca golpear
      for (const e of cercanos(z.x, z.y, z.r)) herir(e, z.daño, 20);
      z.reloj = z.cada;
    }
    if (z.t <= 0 && z.final)                                    // explosión al terminar
      { for (const e of cercanos(z.x, z.y, z.r * 1.6)) herir(e, z.final, 220); j.fx.push({ estallido: z.r * 1.6, x: z.x, y: z.y, t: 0.35, color: z.color }); }
  }
  j.zonas = j.zonas.filter((z) => z.t > 0);
}

// Cada función dispara el arma de nivel n y devuelve cuántos segundos esperar.
const DISPARO = {
  rayo(n) {                                                     // Tesla
    const base = Math.atan2(j.vy, j.vx), tiros = 1 + Math.floor((n - 1) / 3);
    for (let i = 0; i < tiros; i++)
      bala(j.x, j.y, base + (i - (tiros - 1) / 2) * 0.22, 430, { tipo: 'rayo', daño: 10 + 4 * n, saltos: 1 + Math.floor(n / 2) });
    return 0.65;
  },
  gravedad(n) {                                                 // Einstein: pozo que junta enemigos LEJOS de él
    const o = masCercano(j.x, j.y);
    if (o) {                                                    // nunca a menos de 130: si no, se los trae encima
      const a = Math.atan2(o.y - j.y, o.x - j.x), d = Math.max(130, Math.hypot(o.x - j.x, o.y - j.y));
      zona(j.x + Math.cos(a) * d, j.y + Math.sin(a) * d, (60 + 7 * n) * area(), 1.8, 10 + 5 * n, { tira: 2.5, color: '#cb97ff' });
    }
    zona(j.x, j.y, (38 + 6 * n) * area(), 0.5, 8 + 4 * n, { color: '#cb97ff' }); // onda que lo protege de cerca
    return 1;
  },
  arpegio(n, a) {                                               // Mozart: abanico de notas
    a.acorde = (a.acorde || 0) + 1;
    const base = Math.atan2(j.vy, j.vx), notas = 2 + Math.floor(n / 2);
    for (const giro of a.acorde % 4 === 0 ? [0, Math.PI] : [0])
      for (let i = 0; i < notas; i++)
        bala(j.x, j.y, base + giro + (i - (notas - 1) / 2) * 0.28, 300, { tipo: 'nota', daño: 7 + 3 * n, t: 0.9 });
    return 0.6;
  },
  baston(n) {                                                   // Wukong: barrido en arco
    // Barre hacia el enemigo más cercano: si barriera hacia donde caminas, al huir no pegaría nunca.
    const o = masCercano(j.x, j.y);
    const base = o ? Math.atan2(o.y - j.y, o.x - j.x) : Math.atan2(j.vy, j.vx), r = (95 + 8 * n) * area();
    for (const e of cercanos(j.x, j.y, r)) {
      const dif = Math.atan2(Math.sin(Math.atan2(e.y - j.y, e.x - j.x) - base), Math.cos(Math.atan2(e.y - j.y, e.x - j.x) - base));
      if (Math.abs(dif) < 1.5 || n >= 7) herir(e, 16 + 6 * n, 150); // a nivel 7 gira completo
    }
    j.fx.push({ arco: r, ang: n >= 7 ? Math.PI : 1.5, base, t: 0.18, color: '#ffc54e' });
    return 0.75;
  },
  radio(n) {                                                    // Curie: charco donde estás
    zona(j.x, j.y, (28 + 4 * n) * area(), 2.5 + n * 0.25, 5 + 2 * n, { color: '#c7fa63' });
    const o = masCercano(j.x, j.y);                             // y uno sobre el enemigo cercano
    if (o) zona(o.x, o.y, (22 + 3 * n) * area(), 2, 5 + 2 * n, { color: '#c7fa63' });
    return 0.9;
  },
  lanza(n) {                                                    // Juana: lanza que atraviesa
    const base = Math.atan2(j.vy, j.vx);
    for (let i = 0; i < 1 + Math.floor(n / 4); i++)
      bala(j.x, j.y, base + i * Math.PI, 460, { tipo: 'lanza', daño: 22 + 8 * n, t: 0.55, grande: 12 * area() });
    return 0.9;
  },
  aspides(n) {                                                  // Cleopatra: serpientes
    for (let i = 0; i < 2 + Math.floor(n / 2); i++)
      bala(j.x, j.y, (() => { const o = masCercano(j.x, j.y); return (o ? Math.atan2(o.y - j.y, o.x - j.x) : 0) + (i - n / 4) * 0.7; })(), 260, { tipo: 'aspid', daño: 20 + 8 * n, t: 2.5, veneno: 14 + 7 * n });
    return 0.9;
  },
  arco(n) {                                                     // Tomoe: flechas perforantes
    const o = masCercano(j.x, j.y), base = o ? Math.atan2(o.y - j.y, o.x - j.x) : Math.atan2(j.vy, j.vx);
    const flechas = 1 + Math.floor(n / 3);
    for (let i = 0; i < flechas; i++)
      bala(j.x, j.y, base + (i - (flechas - 1) / 2) * 0.16, 520, { tipo: 'flecha', daño: 14 + 5 * n, t: 0.9, lejos: true });
    return 0.8;
  },
  minas(n) {
    zona(j.x, j.y, (42 + 4 * n) * area(), 12, 25 + 10 * n, { mina: true, color: '#ff9b4a' });
    return Math.max(0.6, 2 - n * 0.18);
  },
  volcan() {                                                    // fusión: discos + fuego
    for (let i = 0; i < 4; i++) bala(j.x, j.y, i * 1.571 + j.t, 330, { tipo: 'disco', daño: 60, t: 1.7, grande: 22 * area() });
    zona(j.x, j.y, 55 * area(), 12, 110, { mina: true, fuego: true, color: '#ff9b4a' });
    return 1.3;
  },
  enjambre() {                                                  // fusión: chispas + rayos del cielo
    for (let i = 0; i < 6; i++) bala(j.x, j.y, i * 1.047, 260, { tipo: 'chispa', daño: 30, t: 2 });
    const vivos = cercanos(j.x, j.y, 340);
    for (let i = 0; i < Math.min(5, vivos.length); i++) {
      const e = vivos[Math.floor(Math.random() * vivos.length)];
      j.fx.push({ caida: true, x: e.x, y: e.y, t: 0.18 });
      for (const o of cercanos(e.x, e.y, 38 * area())) herir(o, 60);
    }
    return 1.1;
  },
};

// Los especiales, en el mismo orden que HEROES.
const ESPECIAL = [
  () => { for (let i = 0; i < 3; i++) zona(j.x + 90 * Math.cos(i * 2.094), j.y + 90 * Math.sin(i * 2.094), 75, 6, 40); },
  () => zona(j.x + j.vx * 110, j.y + j.vy * 110, 90, 3, 10, { tira: 5, final: 400, color: '#cb97ff' }),
  () => { for (let i = 0; i < 8; i++) j.luego.push({ t: i * 0.3, f: () => { for (const e of cercanos(j.x, j.y, 100 + i * 25)) herir(e, 60, 160); j.fx.push({ estallido: 100 + i * 25, x: j.x, y: j.y, t: 0.25, color: '#ff88bf' }); } }); },
  () => { j.clones = 8; },
  () => { for (const e of cercanos(j.x, j.y, 320)) { e.veneno = 5; e.dosis = 60; } zona(j.x, j.y, 170, 4, 30, { color: '#c7fa63', final: 200 }); },
  () => { j.inv = 5; j.vida = Math.min(vidaMax(), j.vida + 40); for (const e of cercanos(j.x, j.y, 400)) if (Math.abs(e.x - j.x) < 45 || Math.abs(e.y - j.y) < 45) herir(e, 400, 200); j.fx.push({ cruz: true, t: 0.5 }); },
  () => { for (const e of cercanos(j.x, j.y, 450)) { e.veneno = 4; e.dosis = 90; } },
  () => { for (let i = 0; i < 8; i++) bala(j.x, j.y, i * 0.785, 340, { tipo: 'disco', daño: 150, t: 2.2, grande: 20 }); },
];
