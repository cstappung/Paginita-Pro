// ARSENAL: las armas, fusiones y habilidades que SOLO tiene cada héroe, sacadas de su historia.
//
// RESUMEN: cada héroe tiene su arma de siempre + 3 armas propias + 1 fusión + 3 habilidades.
// Nada de esto lo comparte con otro héroe.
//
// CÓMO FUNCIONA: además de balas y zonas, existen las "cosas": objetos con paso(dt) (qué hacen
// en cada instante) y pinta() (cómo se ven). Una torreta, una nube o una ambulancia son "cosas".
// POR QUÉ ASÍ: para inventar un comportamiento nuevo solo se escribe su paso y su dibujo,
// sin tocar el motor.
'use strict';

// ---------- Herramientas ----------
// Nivel de una habilidad del héroe actual, buscada por su clave.
const pas = (clave) => { const i = HEROES[j.h].hab.findIndex((h) => h[4] === clave); return i < 0 ? 0 : j.hab[i] || 0; };
// Crea una cosa y recuerda qué arma la hizo, para el resumen de daño.
const cosa = (datos) => { const c = { fuente, t: 1, e: 0, ...datos }; j.cosas.push(c); return c; };
// Ángulo desde el héroe hasta el enemigo más cercano (o hacia donde mira).
const haciaEnemigo = (x = j.x, y = j.y) => { const o = masCercano(x, y); return o ? Math.atan2(o.y - y, o.x - x) : Math.atan2(j.vy, j.vx); };
// Un enemigo al azar dentro de r.
const alAzar = (r) => { const v = cercanos(j.x, j.y, r); return v[Math.floor(Math.random() * v.length)]; };
// El enemigo con más compañeros cerca: el centro del montón.
function monton(r = 360) {
  const v = cercanos(j.x, j.y, r);
  let mejor = null, cuantos = -1;
  for (let i = 0; i < Math.min(12, v.length); i++) {
    const e = v[Math.floor(Math.random() * v.length)], n = cercanos(e.x, e.y, 60).length;
    if (n > cuantos) { cuantos = n; mejor = e; }
  }
  return mejor;
}
// Daña todo lo que toque una línea (para rayos de luz).
function linea(x, y, ang, largo, ancho, daño) {
  const cx = Math.cos(ang), cy = Math.sin(ang);
  for (const e of cercanos(x + cx * largo / 2, y + cy * largo / 2, largo / 2 + ancho)) {
    const dx = e.x - x, dy = e.y - y, a = dx * cx + dy * cy;
    if (a > 0 && a < largo && Math.abs(dx * cy - dy * cx) < ancho + e.r * 0.7) herir(e, daño, 40);
  }
}
const explota = (x, y, r, daño, color, empuje = 160) => {
  for (const e of cercanos(x, y, r)) herir(e, daño, empuje);
  if (color) j.fx.push({ estallido: r, x, y, t: 0.28, color });
};
// Dibuja el ícono de un arma girado y con brillo: así cada ataque se ve como su objeto.
function obra(id, x, y, lado, giro = 0, color = null) {
  if (color) brillo(x, y, lado * 0.8, color, 0.55);
  g.save(); g.translate(x, y); g.rotate(giro); icono(id, 0, 0, lado); g.restore();
}
const rayoLuz = (x, y, ang, largo, ancho, color, alfa) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = alfa;
  g.fillStyle = color; g.fillRect(0, -ancho, largo, ancho * 2);
  g.fillStyle = '#ffffff'; g.fillRect(0, -ancho * 0.35, largo, ancho * 0.7);
  g.restore();
};

// ---------- TESLA: bobina, motor de inducción y su paloma ----------
Object.assign(DISPARO, {
  bobina(n) {                                                   // planta una bobina que electrocuta sola
    cosa({ suelo: true, x: j.x, y: j.y, t: 5 + n * 0.5, reloj: 0,
      paso(dt) {
        if ((this.reloj -= dt) > 0) return;
        this.reloj = 0.5; this.blancos = cercanos(this.x, this.y, (85 + 9 * n) * area()).slice(0, 2 + Math.floor(n / 2));
        for (const e of this.blancos) herir(e, 12 + 6 * n, 20);
      },
      pinta() {
        obra('bobina', this.x, this.y, 34, 0, '#49eaff');
        if (this.reloj > 0.35) for (const e of this.blancos || []) rayoQuebrado(this.x, this.y - 12, e.x, e.y, '#7ff4ff', 2, 5);
      } });
    return 3.4;
  },
  motor(n) {                                                    // campo magnético: junta a todos y los sacude
    const r = (95 + 10 * n) * area();
    cosa({ suelo: true, t: 0.7,
      paso(dt) {
        for (const e of cercanos(j.x, j.y, r * 1.4)) if (!e.jefe) {
          const d = Math.hypot(e.x - j.x, e.y - j.y) || 1;
          if (d > 60) { e.x += ((j.x - e.x) / d) * 130 * dt; e.y += ((j.y - e.y) / d) * 130 * dt; }
        }
        if (this.t <= 0) explota(j.x, j.y, r * 0.85, 34 + 16 * n, '#ffb347', 220);
      },
      pinta() {
        obra('motor', j.x, j.y - 40, 30, j.t * 10, '#ffb347');
        for (let i = 0; i < 3; i++) aro(j.x, j.y, r * ((this.t * 2 + i / 3) % 1) + 8, '#ffb34788', 2);
      } });
    return 3;
  },
  paloma(n, a) {                                                // su paloma blanca: vuela sola y picotea con chispas
    if (!a.ave || a.ave.t <= 0) {
      a.ave = cosa({ x: j.x, y: j.y - 30, t: 1e9, reloj: 0,
        paso(dt) {
          const o = masCercano(this.x, this.y), m = a.nivel;
          const cerca = o && Math.hypot(o.x - j.x, o.y - j.y) < 230;
          const dx = (cerca ? o.x : j.x + 24) - this.x, dy = (cerca ? o.y - 10 : j.y - 34) - this.y, d = Math.hypot(dx, dy) || 1;
          const v = Math.min(d, (220 + 25 * m) * dt);
          this.x += (dx / d) * v; this.y += (dy / d) * v; this.izq = dx < 0;
          if ((this.reloj -= dt) <= 0) {
            this.reloj = 0.45;
            for (const e of cercanos(this.x, this.y, 26 + 3 * m)) herir(e, 11 + 5 * m, 50);
          }
        },
        pinta() {
          g.save(); g.translate(this.x, this.y + Math.sin(j.t * 16) * 3); g.scale(this.izq ? -1 : 1, 1);
          brillo(0, 0, 22, '#dff8ff', 0.5); icono('paloma', 0, 0, 30); g.restore();
        } });
    }
    return 1;
  },
  torre(n) {                                                    // FUSIÓN: Wardenclyffe descarga sobre toda la pantalla
    cosa({ suelo: true, x: j.x, y: j.y, t: 6, reloj: 0,
      paso(dt) {
        if ((this.reloj -= dt) > 0) return;
        this.reloj = 0.45; this.blancos = cercanos(this.x, this.y, 300).sort(() => Math.random() - 0.5).slice(0, 7);
        for (const e of this.blancos) explota(e.x, e.y, 34, 70, '#49eaff', 40);
        for (const e of cercanos(this.x, this.y, 110)) herir(e, 40, 120);
      },
      pinta() {
        obra('torre', this.x, this.y - 20, 74, 0, '#49eaff');
        if (this.reloj > 0.28) for (const e of this.blancos || []) rayoQuebrado(this.x, this.y - 52, e.x, e.y, '#bff9ff', 3, 9);
      } });
    return 6;
  },

  // ---------- EINSTEIN: efecto fotoeléctrico, relatividad y E=mc² ----------
  foton(n) {                                                    // rayo de luz instantáneo que atraviesa todo
    const a = haciaEnemigo(), rayos = n >= 4 ? [a, a + Math.PI] : [a];
    for (const ang of rayos) {
      linea(j.x, j.y, ang, 420, 14 + 2 * n, 48 + 21 * n);
      cosa({ t: 0.22, paso() {}, pinta() { rayoLuz(j.x, j.y, ang, 420, 6 + n, '#ffe27a', this.t / 0.22); } });
    }
    obra('foton', j.x, j.y - 34, 22);
    return 1.6;
  },
  reloj(n) {                                                    // burbuja de tiempo: dentro todo va lentísimo
    const r = (75 + 9 * n) * area();
    cosa({ suelo: true, x: j.x, y: j.y, t: 3.5, reloj: 0,
      paso(dt) {
        const dentro = cercanos(this.x, this.y, r);
        for (const e of dentro) e.lento = Math.max(e.lento || 0, 0.15);
        if ((this.reloj -= dt) <= 0) { this.reloj = 0.5; for (const e of dentro) herir(e, 12 + 7 * n, 0); }
      },
      pinta() {
        circulo(this.x, this.y, r, '#cb97ff1c'); aro(this.x, this.y, r, '#e3c6ff99', 2);
        for (let i = 0; i < 12; i++) { const an = i * 0.5236; g.fillStyle = '#e3c6ff99'; g.fillRect(this.x + Math.cos(an) * r * 0.86 - 2, this.y + Math.sin(an) * r * 0.86 - 2, 4, 4); }
        obra('reloj', this.x, this.y, 34, Math.sin(j.t * 2) * 0.2);
      } });
    return 5.5;
  },
  masa(n) {                                                     // E=mc²: una bolita lenta que libera energía enorme
    const a = haciaEnemigo();
    cosa({ x: j.x, y: j.y, t: 1.5,
      paso(dt) {
        this.x += Math.cos(a) * 130 * dt; this.y += Math.sin(a) * 130 * dt;
        if (this.t <= 0 || cercanos(this.x, this.y, 12).length) {
          this.t = 0; explota(this.x, this.y, (70 + 10 * n) * area(), 70 + 34 * n, '#fff2a8', 260); j.sacude = Math.max(j.sacude, 0.15);
        }
      },
      pinta() { obra('masa', this.x, this.y, 26 + Math.sin(j.t * 18) * 3, j.t * 4, '#fff2a8'); } });
    return 2.6;
  },
  supernova() {                                                 // FUSIÓN: una estrella que gira disparando luz y revienta
    cosa({ x: j.x, y: j.y - 10, t: 3, reloj: 0, ang: 0,
      paso(dt) {
        this.ang += dt * 2.2; this.x = j.x; this.y = j.y;
        if ((this.reloj -= dt) <= 0) { this.reloj = 0.2; for (let i = 0; i < 4; i++) linea(this.x, this.y, this.ang + i * 1.571, 300, 10, 45); }
        if (this.t <= 0) explota(this.x, this.y, 220 * area(), 320, '#fff2a8', 300);
      },
      pinta() {
        for (let i = 0; i < 4; i++) rayoLuz(this.x, this.y, this.ang + i * 1.571, 300, 6, '#ffe27a', 0.7);
        obra('supernova', this.x, this.y - 44, 40, this.ang, '#fff2a8');
      } });
    return 6;
  },

  // ---------- MOZART: diapasón, arpa y las campanitas de La flauta mágica ----------
  diapason(n) {                                                 // "crescendo": un anillo de sonido que crece y empuja
    const max = (130 + 16 * n) * area();
    cosa({ suelo: true, x: j.x, y: j.y, t: 0.9, dado: new Set(),
      paso() {
        this.r = max * (1 - this.t / 0.9);
        for (const e of cercanos(this.x, this.y, this.r)) if (!this.dado.has(e)) { this.dado.add(e); herir(e, 10 + 6 * n, 190); }
      },
      pinta() {
        aro(this.x, this.y, this.r || 1, `rgba(255,136,191,${Math.max(0, this.t)})`, 7);
        aro(this.x, this.y, (this.r || 1) * 0.82, `rgba(255,220,240,${Math.max(0, this.t) * 0.6})`, 2);
        obra('diapason', j.x, j.y - 38, 24);
      } });
    return 2.4;
  },
  arpa(n) {                                                     // acorde que sale, se curva y VUELVE
    const base = haciaEnemigo();
    for (let i = 0; i < 1 + Math.floor(n / 2); i++)
      bala(j.x, j.y, base + (i - Math.floor(n / 2) / 2) * 0.7, 300, { tipo: 'obra', img: 'arpa', vuelve: true, daño: 20 + 9 * n, t: 1.7, grande: 13 * area() });
    return 2;
  },
  campanas(n) {                                                 // campanitas que caen y dejan a todos bailando quietos
    for (let i = 0; i < 2 + Math.floor(n / 2); i++) {
      const o = alAzar(300);
      if (!o) break;
      cosa({ x: o.x, y: o.y, t: 0.5 + i * 0.12,
        paso() {
          if (this.t > 0) return;
          const r = (42 + 4 * n) * area();
          for (const e of cercanos(this.x, this.y, r)) { herir(e, 18 + 8 * n, 0); if (!e.jefe) e.quieto = 0.9 + n * 0.15; }
          j.fx.push({ anillo: r, x: this.x, y: this.y, t: 0.25 }); j.fx.push({ estallido: r, x: this.x, y: this.y, t: 0.2, color: '#ffe27a' });
        },
        pinta() { aro(this.x, this.y, 16, '#ffe27a88', 2); obra('campanas', this.x, this.y - this.t * 260, 30, Math.sin(j.t * 25) * 0.4, '#ffe27a'); } });
    }
    return 2.2;
  },
  lacrimosa() {                                                 // FUSIÓN: lluvia de campanas y anillos a la vez
    DISPARO.diapason(6); DISPARO.campanas(8); DISPARO.campanas(8);
    return 1.5;
  },

  // ---------- SUN WUKONG: la nube voladora, sus pelos-clones y el Pilar Ruyi ----------
  nube(n) {                                                     // la nube Kinto-un da vueltas arrasando
    const ini = haciaEnemigo();
    cosa({ x: j.x, y: j.y, t: 2.2, ang: ini, dado: new Map(),
      paso(dt) {
        this.ang += dt * 4.4;
        const r = 40 + (2.2 - this.t) * (55 + 8 * n);
        this.x = j.x + Math.cos(this.ang) * r; this.y = j.y + Math.sin(this.ang) * r;
        for (const e of cercanos(this.x, this.y, (22 + 2 * n) * area())) if (!(this.dado.get(e) > j.t)) { this.dado.set(e, j.t + 0.5); herir(e, 14 + 7 * n, 170); }
      },
      pinta() {
        for (let i = 4; i > 0; i--) circulo(this.x - Math.cos(this.ang + 1.57) * i * 9, this.y - Math.sin(this.ang + 1.57) * i * 9, 11 - i * 2, '#ffffff55');
        obra('nube', this.x, this.y, 46 * area(), Math.sin(j.t * 12) * 0.25, '#fff2c0');
      } });
    return 2.8;
  },
  pelos(n) {                                                    // se arranca pelos: monitos que corren y revientan
    for (let i = 0; i < 1 + Math.floor((n + 1) / 2); i++) {
      cosa({ x: j.x, y: j.y, t: 3, ang: Math.random() * 6.28,
        paso(dt) {
          const o = masCercano(this.x, this.y);
          if (o) this.ang = Math.atan2(o.y - this.y, o.x - this.x);
          this.x += Math.cos(this.ang) * 150 * dt; this.y += Math.sin(this.ang) * 150 * dt;
          if (this.t <= 0 || cercanos(this.x, this.y, 10).length) { this.t = 0; explota(this.x, this.y, (38 + 4 * n) * area(), 18 + 9 * n, '#ffc54e'); }
        },
        pinta() {
          const y = this.y - Math.abs(Math.sin(j.t * 14 + this.ang * 5)) * 7;
          brillo(this.x, y, 18, '#ffc54e', 0.5);
          g.drawImage(IMG.retratos, j.h * 128, 0, 128, 128, this.x - 13, y - 15, 26, 26);
        } });
    }
    return 2;
  },
  pilar(n) {                                                    // el Ruyi Jingu Bang crece en el cielo y aplasta
    const o = monton();
    if (!o) return 0.5;
    const r = (62 + 8 * n) * area();
    cosa({ x: o.x, y: o.y, t: 0.75,
      paso() { if (this.t <= 0) { explota(this.x, this.y, r, 60 + 28 * n, '#ffc54e', 260); j.sacude = Math.max(j.sacude, 0.2); } },
      pinta() {
        circulo(this.x, this.y, r * (1 - this.t / 0.75), '#ffc54e33'); aro(this.x, this.y, r, '#ffe27a', 2);
        const alto = this.y - this.t * this.t * 600;
        g.fillStyle = '#7a1c12'; g.fillRect(this.x - 11, alto - 190, 22, 190);
        g.fillStyle = '#d83a2a'; g.fillRect(this.x - 8, alto - 188, 16, 186);
        g.fillStyle = '#ffd24a'; g.fillRect(this.x - 13, alto - 190, 26, 18); g.fillRect(this.x - 13, alto - 20, 26, 20);
      } });
    return 3.2;
  },
  transformaciones() {                                          // FUSIÓN: las 72 transformaciones
    DISPARO.pelos(9); DISPARO.pilar(6); DISPARO.pilar(6);
    return 2;
  },

  // ---------- MARIE CURIE: matraz de polonio, rayos X y su ambulancia radiológica ----------
  probeta(n) {                                                  // lanza un matraz en arco; se rompe y deja charco
    const o = alAzar(260) || { x: j.x + j.vx * 120, y: j.y + j.vy * 120 };
    const x0 = j.x, y0 = j.y, x1 = o.x, y1 = o.y;
    cosa({ t: 0.6, x: x0, y: y0,
      paso() {
        const k = 1 - Math.max(0, this.t) / 0.6;
        this.x = x0 + (x1 - x0) * k; this.y = y0 + (y1 - y0) * k - Math.sin(k * 3.1416) * 70;
        if (this.t <= 0) { explota(x1, y1, 34 * area(), 20 + 8 * n, '#9dff4a'); zona(x1, y1, (34 + 5 * n) * area(), 2.5 + n * 0.2, 6 + 3 * n, { color: '#9dff4a' }); }
      },
      pinta() { obra('probeta', this.x, this.y, 28, j.t * 12, '#9dff4a'); } });
    return 1.7;
  },
  rayosx(n) {                                                   // haz que gira como un faro y revela (daña) todo
    const largo = (150 + 15 * n) * area(), ini = haciaEnemigo();
    cosa({ suelo: true, t: 2, ang: ini, reloj: 0,
      paso(dt) {
        this.ang += dt * 3.4;
        if ((this.reloj -= dt) <= 0) { this.reloj = 0.12; linea(j.x, j.y, this.ang, largo, 20, 8 + 4 * n); }
      },
      pinta() {
        g.save(); g.translate(j.x, j.y); g.rotate(this.ang);
        const d = g.createLinearGradient(0, 0, largo, 0); d.addColorStop(0, '#d8fff0cc'); d.addColorStop(1, '#8affd000');
        g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.lineTo(largo, -26); g.lineTo(largo, 26); g.fill(); g.restore();
        obra('rayosx', j.x + Math.cos(this.ang) * 26, j.y + Math.sin(this.ang) * 26, 22, this.ang);
      } });
    return 3.8;
  },
  petite(n) {                                                   // su "Petite Curie": el camión de rayos X que cruza arrollando
    const dir = (this.lado = -(this.lado || -1));
    cosa({ x: j.x - dir * 420, y: j.y + (Math.random() - 0.5) * 60, t: 2, dado: new Set(),
      paso(dt) {
        this.x += dir * 430 * dt;
        for (const e of cercanos(this.x, this.y, (30 + 2 * n) * area())) if (!this.dado.has(e)) { this.dado.add(e); herir(e, 40 + 18 * n, 320); }
        if (Math.random() < dt * 14) zona(this.x - dir * 30, this.y + 10, 20 * area(), 1.4, 3 + n, { color: '#9dff4a' });
      },
      pinta() {
        const x = this.x, y = this.y + Math.sin(j.t * 40) * 1.5;
        g.save(); g.translate(x, y); g.scale(dir, 1);
        g.fillStyle = '#0007'; g.beginPath(); g.ellipse(0, 20, 40, 7, 0, 0, 6.284); g.fill();
        g.fillStyle = '#d9d2bd'; g.strokeStyle = '#3c3526'; g.lineWidth = 2.5;
        g.fillRect(-36, -20, 48, 32); g.strokeRect(-36, -20, 48, 32);
        g.fillRect(12, -8, 24, 20); g.strokeRect(12, -8, 24, 20);
        g.fillStyle = '#8fd8ff'; g.fillRect(17, -5, 12, 8);
        g.fillStyle = '#d8324a'; g.fillRect(-17, -15, 7, 21); g.fillRect(-24, -8, 21, 7);
        for (const rx of [-23, 23]) { circulo(rx, 14, 9, '#221c14'); circulo(rx, 14, 4, '#c9a14a'); }
        g.restore();
      } });
    return 4.2;
  },
  meltdown() {                                                  // FUSIÓN: lluvia de matraces y dos faros cruzados
    for (let i = 0; i < 4; i++) DISPARO.probeta(8);
    DISPARO.rayosx(9);
    return 2.4;
  },

  // ---------- JUANA DE ARCO: estandarte, la espada de Santa Catalina y las voces ----------
  estandarte(n) {                                               // clava su bandera: terreno sagrado que te cura
    const r = (70 + 8 * n) * area();
    cosa({ suelo: true, x: j.x, y: j.y, t: 5, reloj: 0,
      paso(dt) {
        if ((this.reloj -= dt) > 0) return;
        this.reloj = 0.5;
        for (const e of cercanos(this.x, this.y, r)) herir(e, 6 + 4 * n, 60);
        if (Math.hypot(j.x - this.x, j.y - this.y) < r) j.vida = Math.min(vidaMax(), j.vida + 0.3 + n * 0.15);
      },
      pinta() {
        circulo(this.x, this.y, r, '#ffd06a1f'); aro(this.x, this.y, r, '#ffe27aaa', 2);
        obra('estandarte', this.x, this.y - 26 + Math.sin(j.t * 4) * 2, 58, 0, '#ffd06a');
      } });
    return 6;
  },
  espadas(n) {                                                  // espadas que giran y salen disparadas
    const k = 2 + Math.floor(n / 2);
    cosa({ t: 1.4, ang: 0,
      paso(dt) {
        this.ang += dt * 5;
        for (let i = 0; i < k; i++) {
          const a = this.ang + (i * 6.283) / k, x = j.x + Math.cos(a) * 44, y = j.y + Math.sin(a) * 44;
          for (const e of cercanos(x, y, 10)) if (!(e.golpes.esp > j.t)) { e.golpes.esp = j.t + 0.4; herir(e, 7 + 3 * n, 80); }
          if (this.t <= 0) { fuente = this.fuente; bala(x, y, a, 380, { tipo: 'obra', img: 'espadas', punta: true, daño: 16 + 7 * n, t: 0.8, grande: 11 * area() }); }
        }
      },
      pinta() {
        for (let i = 0; i < k; i++) { const a = this.ang + (i * 6.283) / k; obra('espadas', j.x + Math.cos(a) * 44, j.y + Math.sin(a) * 44, 28, a + 1.571, '#dfe8ff'); }
      } });
    return 2.4;
  },
  voces(n) {                                                    // columnas de luz del cielo sobre los que la rodean
    for (let i = 0; i < 2 + Math.floor(n / 2); i++) {
      const o = alAzar(280);
      if (!o) break;
      cosa({ x: o.x, y: o.y, t: 0.45 + i * 0.1, pego: false,
        paso() { if (this.t < 0.2 && !this.pego) { this.pego = true; explota(this.x, this.y, (34 + 4 * n) * area(), 30 + 13 * n, '#fff2c0', 80); } },
        pinta() {
          const cae = this.t < 0.2, w = cae ? 20 * (this.t / 0.2) + 4 : 3;
          const d = g.createLinearGradient(0, this.y - 230, 0, this.y); d.addColorStop(0, '#fff2c000'); d.addColorStop(1, '#fff2c0ee');
          g.fillStyle = d; g.fillRect(this.x - w, this.y - 230, w * 2, 230);
          if (cae) obra('voces', this.x, this.y - 30, 30, 0, '#fff2c0');
        } });
    }
    return 2;
  },
  orleans() {                                                   // FUSIÓN: el milagro de Orleans
    DISPARO.estandarte(8); DISPARO.voces(10); DISPARO.voces(10);
    return 2.6;
  },

  // ---------- CLEOPATRA: escarabajos, el espejo del sol y la tormenta de arena ----------
  escarabajo(n) {                                               // escarabajos que cazan, mordisquean y siguen
    for (let i = 0; i < 2 + Math.floor(n / 2); i++) {
      cosa({ x: j.x + (Math.random() - 0.5) * 30, y: j.y + (Math.random() - 0.5) * 30, t: 3.2, ang: Math.random() * 6.28, reloj: 0,
        paso(dt) {
          const o = masCercano(this.x, this.y);
          if (o) this.ang = Math.atan2(o.y - this.y, o.x - this.x) + Math.sin(j.t * 9 + this.x) * 0.6;
          this.x += Math.cos(this.ang) * 125 * dt; this.y += Math.sin(this.ang) * 125 * dt;
          if ((this.reloj -= dt) <= 0) { this.reloj = 0.4; for (const e of cercanos(this.x, this.y, 8)) herir(e, 13 + 7 * n, 0); }
        },
        pinta() { obra('escarabajo', this.x, this.y, 20, this.ang + 1.571, '#4af3b2'); } });
    }
    return 2.6;
  },
  espejo(n) {                                                   // refleja a Ra: un rayo de sol que barre de lado a lado
    const centro = haciaEnemigo(), largo = (230 + 14 * n) * area();
    cosa({ t: 1, reloj: 0, ang: centro,
      paso(dt) {
        this.ang = centro + Math.cos((1 - this.t) * 3.1416) * -1.1;
        if ((this.reloj -= dt) <= 0) { this.reloj = 0.09; linea(j.x, j.y, this.ang, largo, 10, 9 + 5 * n); }
      },
      pinta() { rayoLuz(j.x, j.y, this.ang, largo, 5 + n * 0.6, '#ffb347', 0.85); obra('espejo', j.x - j.lado * 20, j.y - 24, 26); } });
    return 2.8;
  },
  arena(n) {                                                    // torbellino del desierto que viaja empujando
    const a = haciaEnemigo(), r = (46 + 6 * n) * area();
    cosa({ suelo: true, x: j.x, y: j.y, t: 3, reloj: 0,
      paso(dt) {
        this.x += Math.cos(a) * 85 * dt; this.y += Math.sin(a) * 85 * dt;
        const dentro = cercanos(this.x, this.y, r);
        for (const e of dentro) { e.lento = Math.max(e.lento || 0, 0.2); if (!e.jefe) { e.x += Math.cos(a) * 60 * dt; e.y += Math.sin(a) * 60 * dt; } }
        if ((this.reloj -= dt) <= 0) { this.reloj = 0.35; for (const e of dentro) herir(e, 6 + 3 * n, 0); }
      },
      pinta() {
        circulo(this.x, this.y, r, '#e0b35a26');
        for (let i = 0; i < 26; i++) { const an = j.t * 7 + i * 2.4, d = r * ((i % 7 + 1) / 7); circulo(this.x + Math.cos(an) * d, this.y + Math.sin(an) * d * 0.75, 2.5, i % 2 ? '#f3d58a' : '#c99a47'); }
        obra('arena', this.x, this.y - 6, 30);
      } });
    return 4;
  },
  plaga() {                                                     // FUSIÓN: la plaga de Egipto
    DISPARO.escarabajo(12); DISPARO.arena(7); fuente = 'plaga'; DISPARO.espejo(7);
    return 2.6;
  },

  // ---------- TOMOE GOZEN: naginata, abanico de guerra y lluvia de flechas ----------
  naginata(n) {                                                 // tajo en círculo completo, a lo samurái
    const r = (74 + 9 * n) * area();
    explota(j.x, j.y, r, 22 + 10 * n, null, 210);        // el dibujo del tajo va aparte
    cosa({ t: 0.25, paso() {},
      pinta() {
        const an = (1 - this.t / 0.25) * 6.283;
        g.strokeStyle = `rgba(200,215,255,${this.t * 4})`; g.lineWidth = 12; g.beginPath(); g.arc(j.x, j.y, r - 8, an - 2.4, an); g.stroke();
        obra('naginata', j.x + Math.cos(an) * (r - 14), j.y + Math.sin(an) * (r - 14), 40, an + 0.8, '#c8d7ff');
      } });
    return 1.5;
  },
  tessen(n) {                                                   // abanico de hierro: va y vuelve cortando
    const base = haciaEnemigo();
    for (let i = 0; i < 1 + Math.floor(n / 3); i++)
      bala(j.x, j.y, base + i * 3.1416, 360, { tipo: 'obra', img: 'tessen', vuelve: true, gira: 16, daño: 26 + 12 * n, t: 1.7, grande: 15 * area() });
    return 2.1;
  },
  lluvia(n) {                                                   // sus arqueros: flechas que llueven sobre el montón
    const o = monton(420);
    if (!o) return 0.5;
    const r = (60 + 7 * n) * area();
    cosa({ suelo: true, x: o.x, y: o.y, t: 1.6, reloj: 0.3,
      paso(dt) { if ((this.reloj -= dt) <= 0) { this.reloj = 0.25; for (const e of cercanos(this.x, this.y, r)) herir(e, 9 + 5 * n, 10); } },
      pinta() {
        aro(this.x, this.y, r, '#92abff99', 2);
        for (let i = 0; i < 9; i++) {
          const k = (j.t * 2.6 + i * 0.37) % 1, x = this.x + Math.cos(i * 2.4) * r * ((i % 5) / 5 + 0.15), y = this.y + Math.sin(i * 2.4) * r * ((i % 5) / 5 + 0.15);
          obra('lluvia', x + (1 - k) * 30, y - (1 - k) * 110, 20, 2.4);
        }
      } });
    return 3;
  },
  danza() {                                                     // FUSIÓN: la danza de la luna
    DISPARO.naginata(8); DISPARO.tessen(12); DISPARO.lluvia(7);
    return 1.7;
  },
});

// ---------- Fichas de cada arma: nombre, texto, dueño y fusión ----------
const propias = (heroe, lista) => { for (const [id, n, t, fusion] of lista) ARMAS[id] = { n, t, de: heroe, ...(fusion ? { fusion } : {}) }; };
propias(0, [['bobina', 'Bobina Tesla', 'Dejas una bobina que electrocuta sola a su alrededor.'], ['motor', 'Motor de inducción', 'Un campo magnético los junta y los sacude.'], ['paloma', 'La paloma blanca', 'Tu paloma vuela sola y los picotea con chispas.'], ['torre', 'TORRE WARDENCLYFFE', 'Una torre que descarga rayos sobre toda la pantalla.', ['bobina', 'motor']]]);
propias(1, [['foton', 'Efecto fotoeléctrico', 'Un rayo de luz que atraviesa todo al instante.'], ['reloj', 'Dilatación del tiempo', 'Una burbuja donde la horda va en cámara lenta.'], ['masa', 'E = mc²', 'Una partícula lenta que estalla con energía enorme.'], ['supernova', 'SUPERNOVA', 'Una estrella que barre con luz y explota.', ['foton', 'masa']]]);
propias(2, [['diapason', 'Crescendo', 'Un anillo de sonido que crece y empuja.'], ['arpa', 'Arpa', 'Acordes que salen y vuelven a ti.'], ['campanas', 'Campanitas mágicas', 'Caen campanas y dejan quietos a los que tocan.'], ['lacrimosa', 'LACRIMOSA', 'Lluvia de campanas y ondas a la vez.', ['diapason', 'campanas']]]);
propias(3, [['nube', 'Nube voladora', 'Tu nube da vueltas arrollando enemigos.'], ['pelos', 'Pelos clones', 'Monitos que corren hacia ellos y revientan.'], ['pilar', 'Pilar Ruyi', 'El bastón crece y aplasta el montón más grande.'], ['transformaciones', 'LAS 72 TRANSFORMACIONES', 'Un ejército de monos y pilares.', ['pelos', 'pilar']]]);
propias(4, [['probeta', 'Matraz de polonio', 'Lanzas un matraz que deja un charco radiactivo.'], ['rayosx', 'Rayos X', 'Un haz que gira como un faro.'], ['petite', 'Petite Curie', 'Tu camión de rayos X cruza arrollando todo.'], ['meltdown', 'FUSIÓN NUCLEAR', 'Lluvia de matraces y haces sin parar.', ['probeta', 'rayosx']]]);
propias(5, [['estandarte', 'Estandarte', 'Clavas tu bandera: daña a la horda y te cura.'], ['espadas', 'Espada de Santa Catalina', 'Espadas que giran y luego salen disparadas.'], ['voces', 'Las voces', 'Columnas de luz caen del cielo.'], ['orleans', 'MILAGRO DE ORLEANS', 'Estandarte gigante y un cielo lleno de luz.', ['estandarte', 'voces']]]);
propias(6, [['escarabajo', 'Escarabajos sagrados', 'Escarabajos que cazan y mordisquean.'], ['espejo', 'Espejo de Ra', 'Un rayo de sol que barre de lado a lado.'], ['arena', 'Tormenta de arena', 'Un torbellino que viaja, frena y empuja.'], ['plaga', 'PLAGA DE EGIPTO', 'Escarabajos, arena y sol a la vez.', ['escarabajo', 'arena']]]);
propias(7, [['naginata', 'Naginata', 'Un tajo en círculo completo.'], ['tessen', 'Abanico de guerra', 'Vuela, corta y vuelve a tu mano.'], ['lluvia', 'Lluvia de flechas', 'Flechas que caen sobre el montón.'], ['danza', 'DANZA DE LA LUNA', 'Naginata, abanicos y flechas en un solo baile.', ['naginata', 'tessen']]]);
HEROES.forEach((h, i) => { ARMAS[h.arma].de = i; });           // el arma de siempre también tiene dueño

// ---------- Habilidades: [nombre, texto, estadística, cuánto, clave] ----------
const HABILIDADES = [
  [['Corriente alterna', 'Cada 4 s, +20% de daño por nivel durante 2 s', null, 0, 'alterna'], ['Jaula de Faraday', 'Un escudo que frena un golpe y se recarga', null, 0, 'faraday'], ['Sobrecarga', 'Al matar, a veces salta un rayo a los vecinos', null, 0, 'sobrecarga']],
  [['Relatividad', 'Lo que está cerca de ti va 12% más lento por nivel', null, 0, 'relatividad'], ['Masa crítica', '+25% de daño a los grandes por nivel', null, 0, 'masa'], ['Experimento mental', 'Cada tanto, el tiempo se detiene para la horda', null, 0, 'mental']],
  [['Allegro', '+10% de cadencia por nivel', 'cadencia', 0.1, 'allegro'], ['Ovación', 'Cada 120 bajas te cura y suena un acorde que empuja', null, 0, 'ovacion'], ['Fortissimo', 'Los golpes críticos hacen una onda de sonido', 'critico', 0.04, 'forte']],
  [['Durazno inmortal', '+0,6 de vida por segundo por nivel', 'regen', 0.6, 'durazno'], ['Cuerpo de piedra', 'Recibes 9% menos de daño por nivel', null, 0, 'piedra'], ['Borrado del libro', 'Si mueres, revives (una vez por nivel, máximo 2)', null, 0, 'inmortal']],
  [['Vida media', '+12% de tamaño de áreas por nivel', 'area', 0.12, 'vidamedia'], ['Contaminación', 'Los que mueren dejan a veces un charco', null, 0, 'contagio'], ['Radiografía', 'Los casi muertos caen al instante', null, 0, 'radiografia']],
  [['Fe', 'Con menos de media vida, +30% de daño por nivel', null, 0, 'fe'], ['Armadura', 'Recibes 6% menos de daño por nivel', null, 0, 'armadura'], ['Contraataque', 'Cada golpe que recibes suelta luz sagrada', null, 0, 'contra']],
  [['Tributo', '+15% de experiencia y más alcance de gemas', 'xp', 0.15, 'tributo'], ['Veneno real', 'El veneno pega 40% más por nivel y se contagia', null, 0, 'veneno'], ['Encanto', 'A veces un golpe deja al enemigo embelesado', null, 0, 'encanto']],
  [['Ojo de halcón', '+20% de daño a los lejanos por nivel', null, 0, 'halcon'], ['Paso de luna', 'Sin recibir golpes 4 s, corres 12% más', null, 0, 'paso'], ['Bushido', 'Bajas sin recibir golpes: hasta +40% de daño', null, 0, 'bushido']],
];
HABILIDADES.forEach((lista, i) => { HEROES[i].hab = lista; });

// Multiplicador de daño que dan las habilidades sobre un enemigo concreto.
function pasivaDaño(e) {
  let k = 1;
  if (pas('alterna') && j.t % 4 < 2) k += 0.2 * pas('alterna');
  if (pas('masa') && (e.r >= 14 || e.jefe || e.elite)) k += 0.25 * pas('masa');
  if (pas('fe') && j.vida < vidaMax() / 2) k += 0.3 * pas('fe');
  if (pas('halcon') && Math.hypot(e.x - j.x, e.y - j.y) > 140) k += 0.2 * pas('halcon');
  if (pas('bushido')) k += Math.min(0.4, Math.floor((j.sinGolpe || 0) / 60) * 0.05) * pas('bushido');
  if (pas('radiografia') && !e.jefe && e.vida < e.max * 0.09 * pas('radiografia')) k += 100;
  return k;
}
// Lo que pasa justo después de pegar.
function pasivaGolpe(e, critico) {
  if (pas('encanto') && !e.jefe && Math.random() < 0.025 * pas('encanto')) e.quieto = 1.4;
  if (critico && pas('forte') && !j.enOnda) { j.enOnda = true; explota(e.x, e.y, 34, 10 * pas('forte'), '#ff88bf', 60); j.enOnda = false; }
}
function pasivaMorir(e) {
  j.sinGolpe = (j.sinGolpe || 0) + 1;
  if (pas('sobrecarga') && Math.random() < 0.04 * pas('sobrecarga'))
    for (const o of cercanos(e.x, e.y, 90).slice(0, 3)) { j.fx.push({ caida: true, x: o.x, y: o.y, t: 0.15 }); herir(o, 30, 30, 'rayo'); }
  if (pas('contagio') && Math.random() < 0.06 * pas('contagio')) { const f = fuente; fuente = 'radio'; zona(e.x, e.y, 24, 2, 8, { color: '#c7fa63' }); fuente = f; }
  if (pas('ovacion') && j.bajas % 120 === 0) { j.vida = Math.min(vidaMax(), j.vida + 5 * pas('ovacion')); explota(j.x, j.y, 150, 25 * pas('ovacion'), '#ff88bf', 260); }
  if (pas('veneno') && e.veneno > 0) for (const o of cercanos(e.x, e.y, 45).slice(0, 2)) { o.veneno = 3; o.dosis = e.dosis; o.venenoDe = e.venenoDe; }
}
// Te pegan: devuelve cuánto daño entra de verdad.
function pasivaGolpeado(n) {
  j.sinGolpe = 0; j.tocado = j.t;
  if (pas('faraday') && !(j.faraday > j.t)) { j.faraday = j.t + 16 - 3 * pas('faraday'); j.fx.push({ anillo: 40, t: 0.3 }); return 0; }
  if (pas('contra')) explota(j.x, j.y, 100, 30 * pas('contra'), '#fff2c0', 110);
  return n * (1 - 0.09 * pas('piedra')) * (1 - 0.06 * pas('armadura'));
}
// Habilidades que actúan con el tiempo.
function pasivasPaso(dt) {
  if (pas('relatividad')) for (const e of cercanos(j.x, j.y, 120)) e.frenado = 0.12 * pas('relatividad');
  if (pas('mental') && (j.relojMental = (j.relojMental ?? 20) - dt) <= 0) {
    j.relojMental = 30 - 5 * pas('mental');
    for (const e of cercanos(j.x, j.y, 500)) if (!e.jefe) e.quieto = 2;
    j.fx.push({ destello: true, t: 0.25 });
  }
}
// ¿Quedan vidas extra? Se usa al llegar a 0.
function revivir() {
  if ((j.revividas || 0) >= Math.min(2, pas('inmortal'))) return false;
  j.revividas = (j.revividas || 0) + 1;
  j.vida = vidaMax() * 0.4; j.inv = 3;
  explota(j.x, j.y, 260, 300, '#ffc54e', 350);
  anunciar('¡Borrado del libro!', 'La muerte no te encuentra', 2, true);
  return true;
}
// Mueve las cosas y borra las que terminaron.
function moverCosas(dt) {
  for (const c of j.cosas.slice()) { c.t -= dt; fuente = c.fuente; c.paso(dt); }
  j.cosas = j.cosas.filter((c) => c.t > 0);
}
const dibujarCosas = (suelo) => { for (const c of j.cosas) if (!!c.suelo === suelo) { g.save(); c.pinta(); g.restore(); } };
