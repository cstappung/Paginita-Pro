// EVENTOS_MAPA Y ENEMIGOS PROPIOS DE CADA MAPA.
//
// RESUMEN: cada minuto y medio el mapa hace algo que SOLO pasa ahí y que cambia cómo te mueves
// durante 20 segundos; si sobrevives, premio. Además cada mapa tiene 2 enemigos que no salen en otro.
//   · Santuario lunar: ECLIPSE (solo se está a salvo en la luz) y LLUVIA DE ESTRELLAS.
//   · Jardín de jade: MURALLA DE BAMBÚ que se cierra (busca el hueco) y TORMENTA de rayos.
//   · Mar de ceniza: RÍO DE LAVA que cruza la pantalla (pasa por el hueco) y ERUPCIÓN.
// POR QUÉ ASÍ: rompe la rutina justo cuando empieza a sentirse repetida, y cada mapa pide otra destreza.
'use strict';
const DURA_MAPA = 20;
const EVENTOS_MAPA = [
  [ { n: 'Eclipse', pista: 'La oscuridad muerde: quédate en la luz que se mueve',
      empieza: (v) => { v.x = j.x; v.y = j.y; v.a = Math.random() * 6.283; v.reloj = 4; },
      paso(v, dt) {
        v.a += (Math.random() - 0.5) * dt * 2;                  // la luz pasea, nunca muy lejos de ti
        v.x += Math.cos(v.a) * 30 * dt; v.y += Math.sin(v.a) * 30 * dt;
        if (Math.hypot(v.x - j.x, v.y - j.y) > 220) v.a = Math.atan2(j.y - v.y, j.x - v.x);
        if ((v.reloj -= dt) <= 0) { v.reloj = 1; if (Math.hypot(v.x - j.x, v.y - j.y) > 130 && v.t < DURA_MAPA - 4) { j.asesino = 'el eclipse'; dañar(golpeEnemigo(3)); } }
      },
      cielo(v, cx, cy, ancho, alto) {                           // todo oscuro menos el círculo de luz
        const d = g.createRadialGradient(v.x, v.y, 120, v.x, v.y, 210);
        d.addColorStop(0, '#05021000'); d.addColorStop(1, '#050210d8');
        g.fillStyle = d; g.fillRect(cx - ancho / 2, cy - alto / 2, ancho, alto);
        aro(v.x, v.y, 130, '#dfe9ffcc', 3); circulo(j.x, j.y - 4, 2.5, '#fff');
        if (Math.hypot(v.x - j.x, v.y - j.y) > 130) {           // fuera de la luz: flecha hacia ella
          g.save(); g.translate(j.x, j.y); g.rotate(Math.atan2(v.y - j.y, v.x - j.x));
          g.fillStyle = '#fff2a8'; g.beginPath(); g.moveTo(54, 0); g.lineTo(34, -11); g.lineTo(34, 11); g.fill(); g.restore();
        }
      } },
    { n: 'Lluvia de estrellas', pista: 'Esquiva los avisos: también aplastan a la horda',
      empieza: (v) => { v.reloj = 0.5; },
      paso(v, dt) {
        if ((v.reloj -= dt) > 0) return;
        v.reloj = 0.45;
        const x = j.x + (Math.random() - 0.5) * 460, y = j.y + (Math.random() - 0.5) * 340;
        estrellazo(x, y, '#dff0ff');
      } } ],
  [ { n: 'Muralla de bambú', pista: 'Se cierra sobre ti: sal por el hueco',
      empieza: (v) => { v.x = j.x; v.y = j.y; v.hueco = Math.random() * 6.283; v.ronda = 0; },
      paso(v) {
        const k = ((DURA_MAPA - v.t) % 6.6) / 6.6, ronda = Math.floor((DURA_MAPA - v.t) / 6.6);
        if (ronda !== v.ronda) { v.ronda = ronda; v.x = j.x; v.y = j.y; v.hueco = Math.random() * 6.283; v.pego = false; }
        v.r = 250 - 235 * k;
        const d = Math.hypot(j.x - v.x, j.y - v.y), a = Math.atan2(j.y - v.y, j.x - v.x);
        const enHueco = Math.abs(Math.atan2(Math.sin(a - v.hueco), Math.cos(a - v.hueco))) < 0.6;
        if (!v.pego && Math.abs(d - v.r) < 12 && !enHueco) { v.pego = true; j.asesino = 'la muralla de bambú'; dañar(golpeEnemigo(24)); }
      },
      pinta(v) {
        for (let i = 0; i < 44; i++) {
          const a = (i / 44) * 6.283;
          if (Math.abs(Math.atan2(Math.sin(a - v.hueco), Math.cos(a - v.hueco))) < 0.6) continue;
          const x = v.x + Math.cos(a) * v.r, y = v.y + Math.sin(a) * v.r;
          g.drawImage(IMG.adornos, 5 * 160, 0, 160, 160, x - 17, y - 28, 34, 38);
        }
        g.strokeStyle = '#b7ff9a'; g.lineWidth = 3; g.setLineDash([8, 8]);
        g.beginPath(); g.arc(v.x, v.y, v.r, v.hueco - 0.55, v.hueco + 0.55); g.stroke(); g.setLineDash([]);
      } },
    { n: 'Tormenta de jade', pista: 'Los rayos avisan antes de caer: úsalos contra la horda',
      empieza: (v) => { v.reloj = 0.5; },
      paso(v, dt) {
        if ((v.reloj -= dt) > 0) return;
        v.reloj = 0.6;
        const o = j.enemigos[Math.floor(Math.random() * j.enemigos.length)];
        estrellazo(j.x + (Math.random() - 0.5) * 120, j.y + (Math.random() - 0.5) * 120, '#9dffc8');
        if (o) estrellazo(o.x, o.y, '#9dffc8');
      },
      cielo(v, cx, cy, ancho, alto) {                           // lluvia cruzada
        g.strokeStyle = '#bfe9ff55'; g.lineWidth = 1.5; g.beginPath();
        for (let i = 0; i < 90; i++) {
          const x = cx - ancho / 2 + ((azarFijo(i, 7, 1) * ancho + j.t * 90) % ancho), y = cy - alto / 2 + ((azarFijo(i, 7, 2) * alto + j.t * 520) % alto);
          g.moveTo(x, y); g.lineTo(x - 4, y - 18);
        }
        g.stroke();
      } } ],
  [ { n: 'Río de lava', pista: 'Cruza por el hueco antes de que te alcance',
      empieza: (v) => { v.ronda = -1; },
      paso(v) {
        const paso_ = (DURA_MAPA - v.t) / 5, ronda = Math.floor(paso_);
        if (ronda !== v.ronda) { v.ronda = ronda; v.dir = ronda % 2 ? -1 : 1; v.x0 = j.x - v.dir * 330; v.hy = j.y + (Math.random() - 0.5) * 190; v.pego = false; }
        v.x = v.x0 + v.dir * 660 * (paso_ - ronda);
        if (!v.pego && Math.abs(j.x - v.x) < 22 && Math.abs(j.y - v.hy) > 48) { v.pego = true; j.asesino = 'el río de lava'; dañar(golpeEnemigo(14)); }
        for (const e of cercanos(v.x, j.y, 26)) if (!e.jefe && Math.abs(e.y - v.hy) > 48 && !e.quemado) { e.quemado = true; herir(e, e.max * 0.5, 0, 'geiser'); }
      },
      pinta(v) {
        for (let y = j.y - 400; y < j.y + 400; y += 26) {
          if (Math.abs(y - v.hy) < 52) continue;
          brillo(v.x, y, 30, '#ff7a2e', 0.8); circulo(v.x + Math.sin(y * 0.07 + j.t * 6) * 5, y, 15, '#e4461f'); circulo(v.x, y + 6, 8, '#ffd24a');
        }
        g.strokeStyle = '#ffe9a0'; g.lineWidth = 2; g.setLineDash([6, 6]); g.strokeRect(v.x - 20, v.hy - 48, 40, 96); g.setLineDash([]);
      } },
    { n: 'Erupción', pista: 'El suelo revienta donde estabas: no pares',
      empieza: (v) => { v.reloj = 0.3; },
      paso(v, dt) {
        if ((v.reloj -= dt) > 0) return;
        v.reloj = 0.85;
        estrellazo(j.x, j.y, '#ffb347');
        estrellazo(j.x + (Math.random() - 0.5) * 300, j.y + (Math.random() - 0.5) * 240, '#ffb347');
      } } ],
];
// Un impacto avisado: primero el círculo; al caer daña a la horda (y a ti si sigues dentro).
function estrellazo(x, y, color) {
  j.avisos.push({ x, y, r: 40, t: 0.9, total: 0.9, daño: 9 });
  j.luego.push({ t: 0.9, f: () => {
    for (const e of cercanos(x, y, 46)) herir(e, e.jefe ? 40 : 40 * aguante(), 120, 'geiser');
    j.fx.push({ caida: true, x, y, t: 0.18 }); j.fx.push({ estallido: 44, x, y, t: 0.25, color });
  } });
}
function eventoPaso(dt) {
  if (!j.evento_) {
    if (j.t >= j.proxEvento_ && !j.enemigos.some((e) => e.titan)) {
      const def = EVENTOS_MAPA[j.mundo][j.numEvento++ % 2];
      j.evento_ = { def, t: DURA_MAPA };
      def.empieza(j.evento_);
      anunciar(def.n, def.pista, 2.8, true); suena('alarma');
    }
    return;
  }
  const v = j.evento_;
  v.t -= dt; v.def.paso(v, dt);
  if (v.t <= 0) {                                               // sobrevivido: lluvia de gemas y algo de vida
    j.evento_ = null; j.proxEvento_ = j.t + 70;
    for (const q of j.gemas) q.atraida = true;
    j.vida = Math.min(vidaMax(), j.vida + vidaMax() * 0.2);
    j.carga = Math.min(100, j.carga + 40);
    anunciar('¡Sobreviviste!', '+20% de vida, especial cargado y todas las gemas', 2); suena('legendaria');
  }
}
const eventoSuelo = () => { if (j.evento_?.def.pinta) j.evento_.def.pinta(j.evento_); };
const eventoCielo = (cx, cy, ancho, alto) => { if (j.evento_?.def.cielo) j.evento_.def.cielo(j.evento_, cx, cy, ancho, alto); };
const eventoNuevo = () => ({ evento_: null, numEvento: 0, proxEvento_: 85 });

// ---------- Enemigos que solo existen en un mapa ----------
// fila = dibujo en la hoja de ese mapa; base = de quién hereda vida y fuerza.
Object.assign(CLASES, {
  polilla:    { mapa: 0, fila: 14, desde: 50,  base: 1, color: '#d6b8ff', n: 'Polilla lunar', pista: 'Te rodea y cae en picada' },
  espectro:   { mapa: 0, fila: 32, desde: 100, base: 2, color: '#cfe6ff', n: 'Espectro', pista: 'De lejos es humo: solo se le pega de cerca o en la luz' },
  avispa:     { mapa: 1, fila: 5,  desde: 50,  base: 1, color: '#ffe15a', n: 'Avispa', pista: 'Zigzaguea y es muy rápida' },
  hongo:      { mapa: 1, fila: 8,  desde: 100, base: 2, color: '#c58bff', n: 'Hongo', pista: 'Al morir deja esporas: no las pises' },
  tortuga:    { mapa: 2, fila: 6,  desde: 100, base: 4, color: '#ffb07a', n: 'Tortuga de magma', pista: 'Su caparazón aguanta: pega fuerte o apártate' },
  escorpion:  { mapa: 2, fila: 9,  desde: 50,  base: 3, color: '#ff7b4a', n: 'Escorpión', pista: 'Deja fuego por donde pasa' },
});
// Cómo se mueve cada uno; devuelve el multiplicador de velocidad (o null si no es de aquí).
function conductaMapa(e, dt) {
  const dx = j.x - e.x, dy = j.y - e.y, d = Math.hypot(dx, dy) || 1;
  if (e.clase === 'polilla') {
    if (e.reloj <= 0) { e.reloj = 3; e.picada = 0.7; }
    if ((e.picada -= dt) > 0) return 3;
    if (d < 170) { e.x += (-dy / d) * 90 * dt; e.y += (dx / d) * 90 * dt; return 0; } // da vueltas
    return 1.2;
  }
  if (e.clase === 'espectro') { e.humo = d > 120 && !j.luces.some((l) => Math.hypot(e.x - l.x, e.y - l.y) < l.r); return 1.1; }
  if (e.clase === 'avispa') { const z = Math.sin(j.t * 9 + e.nacido * 7) * 130 * dt; e.x += (-dy / d) * z; e.y += (dx / d) * z; return 1.7; }
  if (e.clase === 'tortuga') return 0.7;
  if (e.clase === 'escorpion') {
    if (e.reloj <= 0) { e.reloj = 0.7; j.brasas.push({ x: e.x, y: e.y, t: 2.5 }); }
    return 1.15;
  }
  return null;
}
function alMorirMapa(e) { if (e.clase === 'hongo') j.brasas.push({ x: e.x, y: e.y, t: 3.5, r: 30, espora: true }); }
// Charcos de fuego o esporas que dejan los enemigos: te queman si los pisas.
function brasasPaso(dt) {
  for (const b of j.brasas) {
    b.t -= dt;
    if (j.inv <= 0 && Math.hypot(j.x - b.x, j.y - b.y) < (b.r || 12)) { j.asesino = b.espora ? 'unas esporas' : 'un rastro de fuego'; dañar(golpeEnemigo(7)); }
  }
  j.brasas = j.brasas.filter((b) => b.t > 0);
}
const brasasSuelo = () => { for (const b of j.brasas) { const r = b.r || 12, c = b.espora ? '#b46bff' : '#ff7a2e'; g.globalAlpha = Math.min(1, b.t); circulo(b.x, b.y, r, c + '55'); aro(b.x, b.y, r, c, 1.5); circulo(b.x + Math.sin(j.t * 7 + b.x) * r * 0.4, b.y - 3, 3, '#ffe9a0'); g.globalAlpha = 1; } };
