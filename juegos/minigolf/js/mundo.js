/* ============================================================
   PRO GOLFITO — el paisaje (Canvas 2D)

   Qué hace: dibuja un hoyo visto desde arriba, un poco inclinado, de modo que
   las barandas, las rampas y los edificios tengan costado y sombra.

   Cómo se mantiene liviano:
     · lo que no se mueve (pista, barandas, árboles) se pinta UNA vez en un
       lienzo guardado (`fijo`) y en cada cuadro solo se copia;
     · el fondo es una baldosa que se repite;
     · en cada cuadro se dibujan solo las piezas vivas, las bolas y la bandera.

   Unidades: todo se dibuja en unidades del mundo (1 = un paso de pista); el
   lienzo ya viene escalado. `proy` pasa del mundo a la hoja: la altura `z`
   sube el dibujo. En pantallas anchas la pista se acuesta (`giro`).
   ============================================================ */
(function (raiz, fabrica) {
  raiz.MinigolfMundo = fabrica(raiz.MinigolfMotor);
})(self, function (M) {
  "use strict";
  const DEDO = matchMedia("(pointer: coarse)").matches; // celular o tableta: menos memoria para imágenes
  const C = 0.42; // cuánto sube en la hoja cada unidad de altura
  const TAU = Math.PI * 2,
    ANCHO = 0.17; // vuelta entera y grosor de una baranda

  /* ---------- pinceles cortos ---------- */
  const el = (c, x, y, rx, ry, f, a) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry == null ? rx : ry, a || 0, 0, TAU);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
  };
  const pol = (c, P, f) => {
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
  };
  const lin = (c, P, col, w) => {
    c.beginPath();
    P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const caj = (c, x, y, w, h, r, f) => {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, h, r);
    else c.rect(x, y, w, h);
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mez = (a, b, t) => {
    a = hex(a);
    b = hex(b);
    return (
      "#" +
      a
        .map((v, i) =>
          Math.round(v + (b[i] - v) * t)
            .toString(16)
            .padStart(2, "0")
        )
        .join("")
    );
  };
  const osc = (c, t) => mez(c, "#000000", t),
    cla = (c, t) => mez(c, "#ffffff", t); // oscurecer y aclarar
  const lienzo = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const brillo = (c, x, y, r, col, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.globalAlpha = a == null ? 1 : a;
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  };

  /* ---------- la paleta de cada mundo ---------- */
  const TEMA = {
    jardin: {
      fondo: "#8ed05c",
      pista: "#3f9f45",
      pista2: "#4db052",
      riel: "#f3e3c3",
      riel2: "#e9cf9c",
      lado: "#9a6a3c",
      halo: "#6fb544",
      sombra: "#1c4a1c",
      bandera: "#ff4d4d",
      deco: ["arbol", "arbol", "arbusto", "flores", "flores", "hongo", "roca", "oveja", "valla", "arbusto"],
      llano: ["laguna", "huerto"],
      paseo: ["#c9a468", "#dfc08a"],
      motivo: "flor",
      franja: "#7fd071",
      hito: "granero"
    },
    pirata: {
      fondo: "#1fa9c4",
      pista: "#3fa65a",
      pista2: "#4db567",
      madera: "#c98f52",
      madera2: "#d69d60",
      riel: "#8b5a2f",
      riel2: "#a56d3b",
      lado: "#6a4322",
      halo: "#8fe3e0",
      sombra: "#063c52",
      bandera: "#22222c",
      deco: ["islote", "roca", "islote", "barril", "boya", "aleta", "islote"],
      llano: ["coral", "remolino", "coral"],
      motivo: "ancla",
      franja: "#f0cf94",
      hito: "barco"
    },
    volcan: {
      fondo: "#43303a",
      pista: "#cf9a52",
      pista2: "#dba963",
      riel: "#8d7f86",
      riel2: "#a3959b",
      lado: "#5a4550",
      halo: "#2e1f28",
      sombra: "#140a10",
      bandera: "#ffb703",
      deco: ["helecho", "palma", "roca", "huevos", "helecho", "roca", "cristal", "palma"],
      llano: ["pozaLava", "esqueleto"],
      paseo: ["#2b1d25", "#5b4450"],
      motivo: "huella",
      franja: "#f1cf95",
      hito: "volcan"
    },
    nieve: {
      fondo: "#eaf4fc",
      pista: "#55a3cf",
      pista2: "#64b1db",
      riel: "#ffffff",
      riel2: "#ef4b5a",
      lado: "#9cc3dd",
      halo: "#cfe5f4",
      sombra: "#4a7ba0",
      bandera: "#ef4b5a",
      deco: ["pino", "pino", "pino", "monticulo", "roca", "munecon", "pino", "monticulo"],
      llano: ["lagoHielo", "iglu"],
      paseo: ["#c9e0f0", "#f8fcff"],
      motivo: "copo",
      franja: "#bfe6fa",
      hito: "cabana",
      raya: true
    },
    feria: {
      fondo: "#1f1740",
      pista: "#4a35a8",
      pista2: "#5640bd",
      riel: "#2b1d5e",
      riel2: "#2b1d5e",
      neon: "#ff5fc4",
      neon2: "#5fe6ff",
      lado: "#1a1040",
      halo: "#33256b",
      sombra: "#06030f",
      bandera: "#ffe14d",
      deco: ["farol", "puesto", "globos", "carpa", "farol", "globos", "puesto"],
      llano: ["plaza"],
      paseo: ["#2b2158", "#41317f"],
      motivo: "estrella",
      franja: "#ff8ad0",
      hito: "rueda"
    },
    espacio: {
      fondo: "#0c0b22",
      pista: "#303a78",
      pista2: "#36418a",
      metal: "#303a78",
      metal2: "#38448f",
      riel: "#1d2350",
      riel2: "#1d2350",
      neon: "#6be9ff",
      neon2: "#a58bff",
      lado: "#171b40",
      halo: "#1b1d4a",
      sombra: "#000000",
      bandera: "#6be9ff",
      deco: ["asteroideD", "satelite", "asteroideD", "cristal", "antena", "asteroideD"],
      llano: ["luna", "nave"],
      motivo: "orbita",
      franja: "#6be9ff",
      hito: "saturno"
    }
  };

  /* ---------- la baldosa del fondo ----------
     8×8 unidades que se repiten sin que se note la unión: cada mancha se
     pinta también en los bordes vecinos. */
  function baldosa(id, capa) {
    const N = 640,
      U = 8,
      cv = lienzo(N, N),
      c = cv.getContext("2d"),
      T = TEMA[id],
      r = M.rng(id.length * 977 + capa * 31 + id.charCodeAt(0));
    c.scale(N / U, N / U);
    const rep = f => {
      const x = r() * U,
        y = r() * U,
        s = [r(), r(), r(), r()];
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          c.save();
          c.translate(x + i * U, y + j * U);
          f(s);
          c.restore();
        }
    };
    if (!capa) {
      c.fillStyle = T.fondo;
      c.fillRect(0, 0, U, U);
    }
    c.lineCap = "round";
    c.lineJoin = "round";
    if (id === "jardin" && !capa) {
      for (let i = 0; i < 26; i++)
        rep(s => {
          c.globalAlpha = 0.16;
          el(c, 0, 0, 0.5 + s[0], 0.3 + s[1] * 0.6, s[2] < 0.5 ? "#a9e070" : "#6fb544", s[3] * 3);
        });
      c.globalAlpha = 1;
      for (let i = 0; i < 90; i++)
        rep(s => {
          const k = 0.05 + s[0] * 0.05;
          lin(
            c,
            [
              [-k, 0],
              [-k * 1.4, -k * 2]
            ],
            "#66ab3e",
            0.025
          );
          lin(
            c,
            [
              [0, 0],
              [0, -k * 2.6]
            ],
            "#74bb48",
            0.025
          );
          lin(
            c,
            [
              [k, 0],
              [k * 1.4, -k * 2]
            ],
            "#66ab3e",
            0.025
          );
        });
      for (let i = 0; i < 22; i++)
        rep(s => {
          const col = ["#fff", "#ffe066", "#ff9ec7", "#c3a6ff"][Math.floor(s[0] * 4)];
          for (let a = 0; a < 5; a++) el(c, Math.cos((a * TAU) / 5) * 0.05, Math.sin((a * TAU) / 5) * 0.05, 0.035, 0.035, col);
          el(c, 0, 0, 0.03, 0.03, "#ffb703");
        });
    } else if (id === "pirata") {
      if (!capa)
        for (let i = 0; i < 24; i++)
          rep(s => {
            c.globalAlpha = 0.14;
            el(c, 0, 0, 0.6 + s[0], 0.25 + s[1] * 0.4, s[2] < 0.55 ? "#37c4d8" : "#1690ad");
          });
      else
        for (let i = 0; i < 26; i++)
          rep(s => {
            const w = 0.2 + s[0] * 0.35;
            c.globalAlpha = 0.5;
            c.beginPath();
            c.moveTo(-w, 0);
            c.quadraticCurveTo(-w / 2, -0.09, 0, 0);
            c.quadraticCurveTo(w / 2, -0.09, w, 0);
            c.strokeStyle = "#c9f6f6";
            c.lineWidth = 0.035;
            c.stroke();
          });
    } else if (id === "volcan") {
      const grieta = (s, col, w) => {
        let x = 0,
          y = 0;
        const P = [[0, 0]];
        for (let i = 0; i < 6; i++) {
          x += 0.12 + ((s[i % 4] * 7 * (i + 1)) % 1) * 0.34;
          y += (((s[(i + 1) % 4] * 13 * (i + 2)) % 1) - 0.5) * 0.5;
          P.push([x, y]);
        }
        lin(c, P, col, w);
      };
      if (!capa) {
        for (let i = 0; i < 34; i++)
          rep(s => {
            c.globalAlpha = 0.35;
            const n = 6,
              P = [];
            for (let a = 0; a < n; a++) {
              const q = 0.25 + ((s[a % 4] * (a + 3) * 5) % 1) * 0.5;
              P.push([Math.cos((a / n) * TAU) * q, Math.sin((a / n) * TAU) * q * 0.7]);
            }
            pol(c, P, s[0] < 0.5 ? "#523b46" : "#38262f");
          });
      } else
        for (let i = 0; i < 12; i++)
          rep(s => {
            c.save();
            c.rotate(s[2] * 6);
            c.globalAlpha = 0.3;
            grieta(s, "#ff5a1f", 0.16);
            c.globalAlpha = 1;
            grieta(s, "#ff7b2b", 0.07);
            grieta(s, "#ffd166", 0.025);
            c.restore();
          });
    } else if (id === "nieve" && !capa) {
      for (let i = 0; i < 26; i++)
        rep(s => {
          c.globalAlpha = 0.5;
          el(c, 0, 0, 0.5 + s[0] * 0.9, 0.16 + s[1] * 0.25, s[2] < 0.5 ? "#ffffff" : "#d9eaf6");
        });
      c.globalAlpha = 0.9;
      for (let i = 0; i < 40; i++) rep(() => el(c, 0, 0, 0.018, 0.018, "#bcd9ec"));
    } else if (id === "feria" && !capa) {
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          c.globalAlpha = 0.5;
          caj(c, i + 0.03, j + 0.03, 0.94, 0.94, 0.12, (i + j) % 2 ? "#251c4c" : "#2a2056");
        }
      c.globalAlpha = 1;
      for (let i = 0; i < 40; i++)
        rep(s => {
          c.rotate(s[0] * 3);
          c.fillStyle = ["#ff5fc4", "#5fe6ff", "#ffe14d", "#8dff9a"][Math.floor(s[1] * 4)];
          c.globalAlpha = 0.6;
          c.fillRect(-0.04, -0.02, 0.09, 0.035);
        });
    } else if (id === "espacio") {
      if (!capa)
        for (let i = 0; i < 12; i++)
          rep(s => brillo(c, 0, 0, 0.9 + s[0] * 1.3, ["#5b2fb0", "#1f4fb0", "#a0307c"][Math.floor(s[1] * 3)], 0.14));
      for (let i = 0; i < (capa ? 26 : 70); i++)
        rep(s => {
          const q = capa ? 0.02 + s[0] * 0.03 : 0.01 + s[0] * 0.016;
          if (capa) brillo(c, 0, 0, q * 5, "#bfe3ff", 0.4);
          el(c, 0, 0, q, q, s[1] < 0.7 ? "#fff" : "#ffd9a0");
        });
    }
    c.globalAlpha = 1;
    return cv;
  }
  const baldosas = {};
  const pideBaldosa = (id, capa) => baldosas[id + capa] || (baldosas[id + capa] = baldosa(id, capa));

  /* ---------- decoración ----------
     Cada una se dibuja parada en (0, 0), con `s` de alto aproximado. Junto a
     cada nombre: [medio ancho, alto], para no tapar la pista. */
  const sombraS = (c, w) => {
    c.globalAlpha = 0.2;
    el(c, w * 0.25, 0.02, w, w * 0.38, "#000");
    c.globalAlpha = 1;
  };
  const DECO = {
    arbol: [
      0.75,
      1.9,
      (c, r) => {
        sombraS(c, 0.7);
        caj(c, -0.09, -0.6, 0.18, 0.62, 0.05, "#8a5a33");
        const v = r() < 0.25 ? "#e98a3a" : r() < 0.5 ? "#3f9a3f" : "#4fae45";
        el(c, 0, -1.05, 0.68, 0.6, osc(v, 0.2));
        el(c, -0.05, -1.13, 0.6, 0.52, v);
        el(c, -0.2, -1.3, 0.3, 0.24, cla(v, 0.2));
        for (let i = 0; i < 4; i++) el(c, -0.35 + r() * 0.75, -1.35 + r() * 0.5, 0.045, 0.045, cla(v, 0.4));
      }
    ],
    arbusto: [
      0.45,
      0.5,
      c => {
        sombraS(c, 0.42);
        el(c, -0.2, -0.16, 0.24, 0.2, "#3c8f3c");
        el(c, 0.2, -0.16, 0.24, 0.2, "#3c8f3c");
        el(c, 0, -0.26, 0.28, 0.24, "#4fae45");
        el(c, -0.08, -0.34, 0.12, 0.09, "#7fd06a");
      }
    ],
    flores: [
      0.35,
      0.4,
      (c, r) => {
        for (let i = 0; i < 6; i++) {
          const x = (r() - 0.5) * 0.6,
            y = -r() * 0.12,
            h = 0.16 + r() * 0.14,
            k = ["#ff6b8b", "#ffd93d", "#fff", "#a78bfa"][Math.floor(r() * 4)];
          lin(
            c,
            [
              [x, y],
              [x, y - h]
            ],
            "#3c8f3c",
            0.03
          );
          for (let a = 0; a < 5; a++) el(c, x + Math.cos(a * 1.257) * 0.055, y - h + Math.sin(a * 1.257) * 0.055, 0.042, 0.042, k);
          el(c, x, y - h, 0.035, 0.035, "#ff9f1c");
        }
      }
    ],
    hongo: [
      0.25,
      0.45,
      c => {
        sombraS(c, 0.2);
        caj(c, -0.07, -0.22, 0.14, 0.24, 0.05, "#fff3dc");
        c.beginPath();
        c.ellipse(0, -0.2, 0.23, 0.22, 0, Math.PI, TAU);
        c.fillStyle = "#e63946";
        c.fill();
        el(c, -0.08, -0.3, 0.045, 0.04, "#fff");
        el(c, 0.08, -0.27, 0.035, 0.03, "#fff");
      }
    ],
    roca: [
      0.45,
      0.45,
      (c, r, id) => {
        sombraS(c, 0.42);
        const k = id === "volcan" ? "#6d5a65" : id === "nieve" ? "#9fb4c6" : "#9aa3a8";
        pol(
          c,
          [
            [-0.4, 0.02],
            [-0.34, -0.22],
            [-0.1, -0.38],
            [0.18, -0.34],
            [0.38, -0.14],
            [0.4, 0.04]
          ],
          k
        );
        pol(
          c,
          [
            [-0.34, -0.22],
            [-0.1, -0.38],
            [0.18, -0.34],
            [0.02, -0.18]
          ],
          cla(k, id === "nieve" ? 0.8 : 0.28)
        );
        pol(
          c,
          [
            [0.02, -0.18],
            [0.18, -0.34],
            [0.38, -0.14],
            [0.4, 0.04],
            [0.1, 0.04]
          ],
          osc(k, 0.16)
        );
      }
    ],
    oveja: [
      0.4,
      0.5,
      c => {
        sombraS(c, 0.34);
        for (const x of [-0.16, 0.12]) caj(c, x, -0.12, 0.06, 0.14, 0.02, "#3b3030");
        for (const [x, y, q] of [
          [-0.18, -0.24, 0.15],
          [0.02, -0.3, 0.18],
          [0.18, -0.22, 0.14],
          [0, -0.17, 0.16]
        ])
          el(c, x, y, q, q, "#fffdf5");
        el(c, 0.31, -0.28, 0.1, 0.085, "#3b3030");
        el(c, 0.33, -0.3, 0.02, 0.02, "#fff");
      }
    ],
    valla: [
      0.7,
      0.5,
      c => {
        for (const y of [-0.16, -0.32]) caj(c, -0.68, y, 1.36, 0.07, 0.02, "#e8d3ab");
        for (let i = 0; i < 4; i++) {
          caj(c, -0.62 + i * 0.4, -0.45, 0.1, 0.48, 0.03, "#fff3d6");
        }
      }
    ],
    granero: [
      1.5,
      2.4,
      c => {
        sombraS(c, 1.4);
        pol(
          c,
          [
            [-1.2, 0],
            [-1.2, -1.1],
            [-0.8, -1.65],
            [0, -1.95],
            [0.8, -1.65],
            [1.2, -1.1],
            [1.2, 0]
          ],
          "#c8403a"
        );
        lin(
          c,
          [
            [-1.32, -1.05],
            [-0.84, -1.7],
            [0, -2.04],
            [0.84, -1.7],
            [1.32, -1.05]
          ],
          "#7c2a2a",
          0.16
        );
        caj(c, -0.42, -0.86, 0.84, 0.86, 0.03, "#8f2c2a");
        c.strokeStyle = "#fff";
        c.lineWidth = 0.06;
        c.strokeRect(-0.42, -0.86, 0.84, 0.86);
        lin(
          c,
          [
            [-0.42, -0.86],
            [0.42, 0]
          ],
          "#fff",
          0.06
        );
        lin(
          c,
          [
            [0.42, -0.86],
            [-0.42, 0]
          ],
          "#fff",
          0.06
        );
        el(c, 0, -1.32, 0.18, 0.18, "#ffe9a8");
      }
    ],
    palma: [
      0.8,
      1.9,
      (c, r) => {
        sombraS(c, 0.5);
        c.beginPath();
        c.moveTo(-0.08, 0);
        c.quadraticCurveTo(0.1, -0.8, 0.22, -1.4);
        c.strokeStyle = "#a9713d";
        c.lineWidth = 0.15;
        c.stroke();
        for (let a = 0; a < 7; a++) {
          const t = (a / 7) * TAU + r() * 0.3,
            x = 0.22 + Math.cos(t) * 0.72,
            y = -1.4 + Math.sin(t) * 0.42 + 0.12;
          c.beginPath();
          c.moveTo(0.22, -1.42);
          c.quadraticCurveTo(0.22 + Math.cos(t) * 0.4, -1.66 + Math.sin(t) * 0.2, x, y);
          c.strokeStyle = a % 2 ? "#3fa34d" : "#2f8f46";
          c.lineWidth = 0.15;
          c.stroke();
        }
        el(c, 0.16, -1.36, 0.07, 0.07, "#7a4a22");
        el(c, 0.3, -1.34, 0.07, 0.07, "#7a4a22");
      }
    ],
    islote: [
      1.0,
      2,
      (c, r, id) => {
        c.globalAlpha = 0.5;
        el(c, 0, 0.02, 1.0, 0.44, "#7fe0dc");
        c.globalAlpha = 1;
        el(c, 0, 0, 0.8, 0.32, "#f2d492");
        el(c, -0.08, -0.05, 0.6, 0.22, "#fbe5b2");
        DECO.palma[2](c, r, id);
      }
    ],
    boya: [
      0.3,
      0.6,
      c => {
        c.globalAlpha = 0.5;
        el(c, 0, 0.02, 0.32, 0.12, "#bff5f3");
        c.globalAlpha = 1;
        pol(
          c,
          [
            [-0.2, 0],
            [-0.1, -0.42],
            [0.1, -0.42],
            [0.2, 0]
          ],
          "#ff5a5a"
        );
        c.fillStyle = "#fff";
        c.fillRect(-0.16, -0.22, 0.32, 0.09);
        el(c, 0, -0.48, 0.07, 0.07, "#ffe14d");
      }
    ],
    aleta: [
      0.35,
      0.4,
      c => {
        c.globalAlpha = 0.5;
        el(c, 0, 0.02, 0.4, 0.1, "#bff5f3");
        c.globalAlpha = 1;
        c.beginPath();
        c.moveTo(-0.2, 0);
        c.quadraticCurveTo(-0.1, -0.34, 0.16, -0.36);
        c.quadraticCurveTo(0.06, -0.14, 0.18, 0);
        c.fillStyle = "#5b7689";
        c.fill();
      }
    ],
    barril: [
      0.3,
      0.5,
      c => {
        c.globalAlpha = 0.5;
        el(c, 0, 0.02, 0.34, 0.12, "#bff5f3");
        c.globalAlpha = 1;
        PIEL.barril(c, 0.24, 0);
      }
    ],
    barco: [
      2.0,
      2.8,
      c => {
        c.globalAlpha = 0.45;
        el(c, 0, 0.06, 1.9, 0.4, "#bff5f3");
        c.globalAlpha = 1;
        pol(
          c,
          [
            [-1.7, -0.75],
            [-1.35, 0.02],
            [1.2, 0.02],
            [1.75, -0.6],
            [1.2, -0.5],
            [-1.2, -0.5],
            [-1.25, -0.75]
          ],
          "#7b4a26"
        );
        lin(
          c,
          [
            [-1.45, -0.3],
            [1.45, -0.3]
          ],
          "#f2c14e",
          0.07
        );
        for (let i = 0; i < 4; i++) el(c, -0.9 + i * 0.6, -0.16, 0.08, 0.08, "#2b1a10");
        for (const [x, h, w] of [
          [-0.6, 2.1, 0.62],
          [0.55, 2.4, 0.72]
        ]) {
          lin(
            c,
            [
              [x, -0.5],
              [x, -h]
            ],
            "#5a3820",
            0.09
          );
          c.beginPath();
          c.moveTo(x - w, -h + 0.18);
          c.lineTo(x + w, -h + 0.18);
          c.quadraticCurveTo(x + w * 1.25, -h * 0.62, x + w * 0.92, -0.78);
          c.lineTo(x - w * 0.92, -0.78);
          c.quadraticCurveTo(x - w * 0.6, -h * 0.62, x - w, -h + 0.18);
          c.fillStyle = "#fbf4e4";
          c.fill();
        }
        el(c, 0.6, -1.5, 0.22, 0.2, "#22222c");
        el(c, 0.52, -1.52, 0.05, 0.06, "#fbf4e4");
        el(c, 0.68, -1.52, 0.05, 0.06, "#fbf4e4");
        pol(
          c,
          [
            [0.55, -2.6],
            [1.0, -2.5],
            [0.55, -2.36]
          ],
          "#22222c"
        );
      }
    ],
    helecho: [
      0.45,
      0.5,
      (c, r) => {
        for (let a = 0; a < 7; a++) {
          const t = -Math.PI * (0.08 + a * 0.14),
            x = Math.cos(t) * 0.45,
            y = Math.sin(t) * 0.4;
          c.beginPath();
          c.moveTo(0, 0);
          c.quadraticCurveTo(x * 0.5, y * 1.3, x, y * 0.8);
          c.strokeStyle = a % 2 ? "#4f9a4a" : "#6cbb55";
          c.lineWidth = 0.08;
          c.stroke();
        }
      }
    ],
    huevos: [
      0.45,
      0.45,
      c => {
        el(c, 0, -0.02, 0.44, 0.16, "#7a5b3a");
        for (const [x, k] of [
          [-0.18, "#f6e7c4"],
          [0.16, "#cfe8c0"],
          [0, "#f3d2c0"]
        ]) {
          el(c, x, -0.18, 0.12, 0.17, k);
          el(c, x - 0.03, -0.22, 0.025, 0.03, "#0002");
          el(c, x + 0.04, -0.14, 0.03, 0.03, "#0002");
        }
      }
    ],
    cristal: [
      0.35,
      0.7,
      (c, r, id) => {
        const k = id === "espacio" ? "#7ff0ff" : "#ff8a3d";
        brillo(c, 0, -0.25, 0.6, k, 0.35);
        for (const [x, h, w] of [
          [-0.18, 0.4, 0.1],
          [0.16, 0.45, 0.1],
          [0, 0.65, 0.13]
        ]) {
          pol(
            c,
            [
              [x - w, 0],
              [x - w, -h * 0.7],
              [x, -h],
              [x + w, -h * 0.7],
              [x + w, 0]
            ],
            k
          );
          pol(
            c,
            [
              [x - w, 0],
              [x - w, -h * 0.7],
              [x, -h],
              [x, 0]
            ],
            cla(k, 0.45)
          );
        }
      }
    ],
    volcan: [
      2.4,
      2.8,
      c => {
        brillo(c, 0, -2.2, 1.5, "#ff7b2b", 0.5);
        pol(
          c,
          [
            [-2.2, 0.1],
            [-1.3, -1.1],
            [-0.55, -2.1],
            [0.55, -2.1],
            [1.2, -1.2],
            [2.2, 0.1]
          ],
          "#8a6672"
        );
        pol(
          c,
          [
            [0.2, -2.1],
            [0.55, -2.1],
            [1.2, -1.2],
            [2.2, 0.1],
            [0.8, 0.1]
          ],
          "#6a4c59"
        );
        el(c, 0, -2.1, 0.55, 0.15, "#ffb347");
        c.lineCap = "round";
        lin(
          c,
          [
            [-0.2, -2.05],
            [-0.35, -1.5],
            [-0.15, -1.1],
            [-0.5, -0.4]
          ],
          "#ff5a1f",
          0.22
        );
        lin(
          c,
          [
            [-0.2, -2.05],
            [-0.35, -1.5],
            [-0.15, -1.1],
            [-0.5, -0.4]
          ],
          "#ffc04d",
          0.09
        );
        lin(
          c,
          [
            [0.25, -2.05],
            [0.4, -1.4],
            [0.3, -1]
          ],
          "#ff5a1f",
          0.16
        );
      }
    ],
    pino: [
      0.6,
      1.8,
      (c, r) => {
        c.globalAlpha = 0.25;
        el(c, 0.14, 0.02, 0.55, 0.18, "#4a7ba0");
        c.globalAlpha = 1;
        caj(c, -0.07, -0.25, 0.14, 0.27, 0.03, "#7a5236");
        const k = r() < 0.5 ? "#2f7d63" : "#3a8f6b";
        for (const [y, w, h] of [
          [-0.18, 0.55, 0.62],
          [-0.6, 0.44, 0.56],
          [-1, 0.32, 0.5]
        ]) {
          pol(
            c,
            [
              [-w, y],
              [0, y - h],
              [w, y]
            ],
            k
          );
          pol(
            c,
            [
              [-w * 0.55, y - h * 0.45],
              [0, y - h],
              [w * 0.55, y - h * 0.45],
              [w * 0.25, y - h * 0.36],
              [0, y - h * 0.5],
              [-w * 0.3, y - h * 0.34]
            ],
            "#fff"
          );
        }
      }
    ],
    monticulo: [
      0.7,
      0.4,
      c => {
        el(c, 0.06, 0.02, 0.7, 0.2, "#c4dcec");
        c.beginPath();
        c.ellipse(0, 0, 0.66, 0.36, 0, Math.PI, TAU);
        c.fillStyle = "#fff";
        c.fill();
      }
    ],
    munecon: [
      0.35,
      0.95,
      c => {
        el(c, 0.1, 0.02, 0.32, 0.11, "#c4dcec");
        el(c, 0, -0.22, 0.28, 0.26, "#fff");
        el(c, 0, -0.58, 0.2, 0.19, "#fff");
        caj(c, -0.17, -0.78, 0.34, 0.05, 0.02, "#2f3b52");
        caj(c, -0.11, -0.98, 0.22, 0.22, 0.03, "#2f3b52");
        lin(
          c,
          [
            [-0.18, -0.43],
            [0.18, -0.43]
          ],
          "#ef4b5a",
          0.08
        );
        el(c, -0.07, -0.62, 0.025, 0.025, "#222");
        el(c, 0.07, -0.62, 0.025, 0.025, "#222");
        pol(
          c,
          [
            [0, -0.58],
            [0.16, -0.54],
            [0, -0.53]
          ],
          "#ff8c2b"
        );
      }
    ],
    cabana: [
      1.4,
      2.2,
      c => {
        c.globalAlpha = 0.25;
        el(c, 0.2, 0.04, 1.4, 0.35, "#4a7ba0");
        c.globalAlpha = 1;
        for (let i = 0; i < 5; i++) caj(c, -0.95, -0.2 - i * 0.18, 1.9, 0.19, 0.06, i % 2 ? "#8f5b34" : "#a0683d");
        pol(
          c,
          [
            [-1.25, -0.95],
            [0, -1.95],
            [1.25, -0.95]
          ],
          "#6e4226"
        );
        pol(
          c,
          [
            [-1.32, -0.92],
            [0, -2.02],
            [1.32, -0.92],
            [0.95, -1.0],
            [0.4, -1.2],
            [0, -1.5],
            [-0.5, -1.15],
            [-0.9, -1.02]
          ],
          "#fff"
        );
        caj(c, -0.24, -0.62, 0.48, 0.64, 0.05, "#5b3620");
        for (const x of [-0.66, 0.66]) {
          brillo(c, x, -0.55, 0.5, "#ffd166", 0.4);
          caj(c, x - 0.16, -0.7, 0.32, 0.3, 0.03, "#ffd977");
          lin(
            c,
            [
              [x, -0.7],
              [x, -0.4]
            ],
            "#6e4226",
            0.04
          );
        }
        caj(c, 0.6, -1.95, 0.24, 0.55, 0.02, "#8d8f98");
      }
    ],
    farol: [
      0.3,
      1.5,
      c => {
        brillo(c, 0, -1.3, 1.1, "#ffe08a", 0.35);
        lin(
          c,
          [
            [0, 0],
            [0, -1.15]
          ],
          "#5b4b9a",
          0.07
        );
        el(c, 0, 0, 0.14, 0.06, "#5b4b9a");
        el(c, 0, -1.28, 0.16, 0.18, "#fff1b8");
        caj(c, -0.13, -1.5, 0.26, 0.07, 0.02, "#5b4b9a");
      }
    ],
    globos: [
      0.4,
      1.4,
      c => {
        for (const [x, y, k] of [
          [-0.18, -0.95, "#ff5fc4"],
          [0.18, -1.0, "#5fe6ff"],
          [0, -1.2, "#ffe14d"]
        ]) {
          lin(
            c,
            [
              [0, 0],
              [x, y + 0.2]
            ],
            "#ffffff66",
            0.015
          );
          el(c, x, y, 0.17, 0.2, k);
          el(c, x - 0.05, y - 0.07, 0.04, 0.06, "#ffffff99");
        }
      }
    ],
    puesto: [
      0.8,
      1.5,
      (c, r) => {
        const k = r() < 0.5 ? "#ff5f6d" : "#36c9c6";
        brillo(c, 0, -0.5, 1, "#ffd166", 0.25);
        caj(c, -0.65, -0.5, 1.3, 0.5, 0.04, "#7a4fd0");
        c.fillStyle = "#ffdf8a";
        c.fillRect(-0.6, -0.85, 1.2, 0.36);
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          const x = -0.75 + i * 0.25;
          c.moveTo(x + 0.03, -1.2);
          c.lineTo(x + 0.22, -1.2);
          c.lineTo(x + 0.25, -0.86);
          c.arc(x + 0.125, -0.86, 0.125, 0, Math.PI);
          c.closePath();
          c.fillStyle = i % 2 ? "#fff" : k;
          c.fill();
        }
      }
    ],
    carpa: [
      1.3,
      2.2,
      c => {
        brillo(c, 0, -0.7, 1.7, "#ff9ad5", 0.25);
        const n = 6;
        for (let i = 0; i < n; i++) {
          const a = -1.1 + (i * 2.2) / n,
            b = a + 2.2 / n;
          pol(
            c,
            [
              [a, 0],
              [a, -0.75],
              [b, -0.75],
              [b, 0]
            ],
            i % 2 ? "#fff" : "#ff4f81"
          );
          pol(
            c,
            [
              [a * 1.12, -0.75],
              [0, -1.75],
              [b * 1.12, -0.75]
            ],
            i % 2 ? "#ffe9f3" : "#e63b6f"
          );
        }
        pol(
          c,
          [
            [-0.2, 0],
            [0, -0.6],
            [0.2, 0]
          ],
          "#3a1840"
        );
        lin(
          c,
          [
            [0, -1.75],
            [0, -2.1]
          ],
          "#fff",
          0.04
        );
        pol(
          c,
          [
            [0, -2.1],
            [0.32, -2],
            [0, -1.9]
          ],
          "#ffe14d"
        );
      }
    ],
    asteroideD: [
      0.5,
      0.6,
      (c, r) => {
        const k = r() < 0.5 ? "#6d6790" : "#7c6a86";
        el(c, 0, -0.25, 0.4, 0.33, k);
        el(c, -0.08, -0.32, 0.28, 0.2, cla(k, 0.16));
        el(c, 0.14, -0.18, 0.09, 0.07, osc(k, 0.3));
        el(c, -0.14, -0.3, 0.06, 0.05, osc(k, 0.3));
      }
    ],
    satelite: [
      0.7,
      0.8,
      c => {
        c.save();
        c.translate(0, -0.4);
        c.rotate(-0.35);
        for (const s of [-1, 1]) {
          c.fillStyle = "#3d6be0";
          c.fillRect(s < 0 ? -0.66 : 0.2, -0.13, 0.46, 0.26);
          c.strokeStyle = "#9fc0ff";
          c.lineWidth = 0.02;
          for (let i = 0; i < 4; i++) {
            const x = (s < 0 ? -0.66 : 0.2) + i * 0.153;
            c.strokeRect(x, -0.13, 0.0, 0.26);
          }
        }
        caj(c, -0.18, -0.16, 0.36, 0.32, 0.05, "#d9dcec");
        el(c, 0, 0, 0.08, 0.08, "#ffcf5c");
        c.restore();
      }
    ],
    antena: [
      0.4,
      0.9,
      c => {
        lin(
          c,
          [
            [-0.2, 0],
            [0, -0.4],
            [0.2, 0]
          ],
          "#9aa3cf",
          0.05
        );
        c.save();
        c.translate(0, -0.5);
        c.rotate(-0.6);
        el(c, 0, 0, 0.3, 0.14, "#cfd6f5");
        el(c, 0, -0.03, 0.22, 0.08, "#8b95c9");
        lin(
          c,
          [
            [0, 0],
            [0, -0.26]
          ],
          "#fff",
          0.03
        );
        el(c, 0, -0.28, 0.04, 0.04, "#ff5f6d");
        c.restore();
      }
    ],
    saturno: [
      2.0,
      2.4,
      c => {
        brillo(c, 0, -1.1, 2, "#ff9f6b", 0.25);
        c.save();
        c.translate(0, -1.1);
        c.rotate(-0.3);
        c.beginPath();
        c.ellipse(0, 0, 1.75, 0.42, 0, Math.PI, TAU);
        c.strokeStyle = "#e9c6ff";
        c.lineWidth = 0.16;
        c.stroke();
        el(c, 0, 0, 0.95, 0.95, "#f29f67");
        c.save();
        c.beginPath();
        c.arc(0, 0, 0.95, 0, TAU);
        c.clip();
        for (const [y, k] of [
          [-0.6, "#f7b985"],
          [-0.2, "#e98a58"],
          [0.15, "#f7b985"],
          [0.5, "#d97a55"]
        ]) {
          c.fillStyle = k;
          c.fillRect(-1, y, 2, 0.17);
        }
        el(c, 0.55, 0.5, 1, 1, "#4a1f4f55");
        c.restore();
        c.beginPath();
        c.ellipse(0, 0, 1.75, 0.42, 0, 0, Math.PI);
        c.stroke();
        c.restore();
      }
    ],
    /* rincones grandes y planos: van primero y siempre debajo de lo demás */
    laguna: [
      1.7,
      1.7,
      (c, r) => {
        el(c, 0, -0.8, 1.7, 0.92, "#d9c48f");
        el(c, 0, -0.8, 1.52, 0.77, "#2f9fd0");
        el(c, -0.1, -0.86, 1.25, 0.56, "#45b4e0");
        c.globalAlpha = 0.55;
        for (let i = 0; i < 4; i++) el(c, -0.8 + i * 0.5, -0.95 + (i % 2) * 0.28, 0.22, 0.035, "#c9f2ff");
        c.globalAlpha = 1;
        for (const [x, y] of [
          [-0.75, -0.62],
          [0.6, -1.05],
          [0.85, -0.7]
        ]) {
          el(c, x, y, 0.2, 0.12, "#4fae45");
          el(c, x + 0.05, y - 0.03, 0.06, 0.05, "#ff9ec7");
        }
        for (let i = 0; i < 9; i++) {
          const x = -1.55 + i * 0.07,
            h = 0.35 + r() * 0.3;
          lin(
            c,
            [
              [x, -0.55],
              [x - 0.03, -0.55 - h]
            ],
            "#4e8f34",
            0.035
          );
          if (i % 3 === 0) el(c, x - 0.03, -0.58 - h, 0.035, 0.09, "#7a4e2a");
        }
      }
    ],
    huerto: [
      1.3,
      1.6,
      c => {
        for (let f = 0; f < 4; f++) {
          caj(c, -1.2, -1.5 + f * 0.38, 2.4, 0.26, 0.12, "#8a5a34");
          for (let i = 0; i < 8; i++) {
            const x = -1.05 + i * 0.3,
              y = -1.42 + f * 0.38;
            el(c, x, y, 0.1, 0.08, "#4fae45");
            el(c, x + 0.04, y + 0.03, 0.05, 0.05, ["#ff5a4d", "#ffb02e", "#c07bff", "#ff5a4d"][f]);
          }
        }
      }
    ],
    coral: [
      1.6,
      1.5,
      (c, r) => {
        c.globalAlpha = 0.55;
        el(c, 0, -0.7, 1.6, 0.8, "#6fe0da");
        c.globalAlpha = 0.5;
        el(c, 0, -0.7, 1.2, 0.55, "#a7f0e2");
        c.globalAlpha = 0.75;
        for (let i = 0; i < 13; i++) {
          const a = r() * TAU,
            q = Math.sqrt(r()),
            x = Math.cos(a) * q * 1.15,
            y = -0.7 + Math.sin(a) * q * 0.5,
            k = ["#ff8f7a", "#ffc861", "#ff9ec7", "#7ad67f"][i % 4];
          for (let j = 0; j < 4; j++) el(c, x + (r() - 0.5) * 0.22, y + (r() - 0.5) * 0.14, 0.07, 0.055, k);
        }
        c.globalAlpha = 1;
      }
    ],
    remolino: [
      1.3,
      1.3,
      c => {
        c.lineCap = "round";
        for (let i = 0; i < 4; i++) {
          c.globalAlpha = 0.65 - i * 0.1;
          c.beginPath();
          c.ellipse(0, -0.6, 0.3 + i * 0.29, 0.16 + i * 0.15, 0, i * 1.1, i * 1.1 + 4.6);
          c.strokeStyle = i % 2 ? "#c9f6f6" : "#0f7f9b";
          c.lineWidth = 0.09;
          c.stroke();
        }
        c.globalAlpha = 1;
        el(c, 0, -0.6, 0.13, 0.07, "#0b5d74");
      }
    ],
    pozaLava: [
      1.6,
      1.5,
      (c, r) => {
        brillo(c, 0, -0.7, 1.9, "#ff7b2b", 0.45);
        el(c, 0, -0.7, 1.55, 0.8, "#241720");
        el(c, 0, -0.7, 1.35, 0.65, "#d8431a");
        el(c, -0.05, -0.74, 1.05, 0.45, "#ff7a22");
        el(c, -0.1, -0.78, 0.6, 0.22, "#ffc04d");
        for (let i = 0; i < 7; i++) el(c, (r() - 0.5) * 1.9, -0.7 + (r() - 0.5) * 0.7, 0.14, 0.07, "#5b2418");
      }
    ],
    esqueleto: [
      1.7,
      1.3,
      c => {
        const k = "#eadfc4";
        c.globalAlpha = 0.35;
        el(c, 0.06, -0.42, 1.6, 0.42, "#140a10");
        c.globalAlpha = 1;
        c.lineCap = "round";
        lin(
          c,
          [
            [-1.5, -0.3],
            [-0.6, -0.55],
            [0.6, -0.6]
          ],
          k,
          0.1
        );
        for (let i = 0; i < 6; i++) {
          const x = -0.6 + i * 0.2;
          c.beginPath();
          c.moveTo(x, -0.58);
          c.quadraticCurveTo(x + 0.12, -0.95, x + 0.24, -0.98 + i * 0.02);
          c.moveTo(x, -0.55);
          c.quadraticCurveTo(x + 0.1, -0.2, x + 0.22, -0.16);
          c.strokeStyle = k;
          c.lineWidth = 0.065;
          c.stroke();
        }
        el(c, 1.02, -0.68, 0.36, 0.24, k);
        caj(c, 1.1, -0.72, 0.5, 0.22, 0.08, k);
        el(c, 1.0, -0.74, 0.08, 0.08, "#43303a");
        for (let i = 0; i < 4; i++)
          pol(
            c,
            [
              [1.2 + i * 0.1, -0.5],
              [1.26 + i * 0.1, -0.5],
              [1.23 + i * 0.1, -0.41]
            ],
            k
          );
      }
    ],
    lagoHielo: [
      1.7,
      1.6,
      (c, r) => {
        el(c, 0, -0.75, 1.7, 0.85, "#ffffff");
        el(c, 0, -0.75, 1.5, 0.7, "#a5d8f0");
        el(c, -0.1, -0.82, 1.2, 0.48, "#c4e9fa");
        c.lineCap = "round";
        for (let i = 0; i < 6; i++) {
          const x = -1 + r() * 1.8,
            y = -1.05 + r() * 0.55;
          lin(
            c,
            [
              [x, y],
              [x + 0.3, y - 0.08],
              [x + 0.45, y + 0.04]
            ],
            "#fff",
            0.035
          );
        }
        el(c, 0.55, -0.62, 0.17, 0.09, "#2b6f94");
      }
    ],
    iglu: [
      0.9,
      1.1,
      c => {
        c.globalAlpha = 0.25;
        el(c, 0.12, 0, 0.9, 0.22, "#4a7ba0");
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(0, -0.05, 0.75, Math.PI, 0);
        c.closePath();
        c.fillStyle = "#f6fbff";
        c.fill();
        for (let i = 1; i < 4; i++) {
          c.beginPath();
          c.arc(0, -0.05, 0.75 - i * 0.02, Math.PI + 0.1, -0.1);
          const y = -0.05 - i * 0.18,
            w = Math.sqrt(0.5625 - (i * 0.18) ** 2);
          lin(
            c,
            [
              [-w, y],
              [w, y]
            ],
            "#c4dcec",
            0.025
          );
        }
        caj(c, -0.24, -0.4, 0.48, 0.38, 0.18, "#dcecf7");
        caj(c, -0.16, -0.32, 0.32, 0.3, 0.14, "#335d7c");
      }
    ],
    plaza: [
      1.7,
      1.7,
      c => {
        el(c, 0, -0.8, 1.7, 0.95, "#3b2c74");
        for (let i = 0; i < 16; i++) {
          c.beginPath();
          c.moveTo(0, -0.8);
          c.ellipse(0, -0.8, 1.5, 0.82, 0, (i / 16) * TAU, ((i + 1) / 16) * TAU);
          c.closePath();
          c.fillStyle = i % 2 ? "#4a3790" : "#5b45a8";
          c.fill();
        }
        el(c, 0, -0.8, 0.62, 0.34, "#2a1d66");
        brillo(c, 0, -0.85, 0.7, "#5fe6ff", 0.5);
        el(c, 0, -0.82, 0.44, 0.23, "#3fc4f0");
        el(c, 0, -0.98, 0.13, 0.2, "#d9f6ff");
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU;
          el(c, Math.cos(a) * 1.6, -0.8 + Math.sin(a) * 0.88, 0.05, 0.05, i % 2 ? "#ffe14d" : "#ff8ad0");
        }
      }
    ],
    luna: [
      1.4,
      2.4,
      (c, r) => {
        const g = c.createRadialGradient(-0.4, -1.5, 0.1, 0, -1.15, 1.25);
        g.addColorStop(0, "#c5c2e8");
        g.addColorStop(1, "#4b4678");
        brillo(c, 0, -1.15, 1.7, "#8f8ad6", 0.3);
        el(c, 0, -1.15, 1.15, 1.15, g);
        for (let i = 0; i < 8; i++) {
          const a = r() * TAU,
            q = r() * 0.8,
            x = Math.cos(a) * q,
            y = -1.15 + Math.sin(a) * q,
            k = 0.08 + r() * 0.17;
          el(c, x, y, k, k * 0.85, "#6a659c");
          el(c, x + 0.02, y + 0.025, k * 0.82, k * 0.66, "#8d88bf");
        }
      }
    ],
    nave: [
      1.1,
      1.5,
      c => {
        brillo(c, 0, -0.35, 1.1, "#6be9ff", 0.35);
        pol(
          c,
          [
            [-0.45, -0.5],
            [0.45, -0.5],
            [0.8, 0],
            [-0.8, 0]
          ],
          "#6be9ff22"
        );
        el(c, 0, -0.75, 0.42, 0.36, "#bff3ff");
        el(c, 0, -0.62, 0.95, 0.27, "#8f97cf");
        el(c, 0, -0.68, 0.95, 0.24, "#c3c9f2");
        el(c, 0, -0.78, 0.42, 0.13, "#7d86c4");
        for (let i = -2; i < 3; i++) el(c, i * 0.34, -0.6 + Math.abs(i) * -0.025, 0.055, 0.045, i % 2 ? "#ffe14d" : "#ff6bd0");
      }
    ],
    rueda: [1.7, 3.6, () => {}] // la rueda de la fortuna gira: se dibuja viva (ver `pinta`)
  };

  /* ---------- piezas vivas ----------
     f(c, r, t): parada en (0, 0); r = radio de choque; t = segundos. */
  const PIEL = {
    pato: (c, r, t) => {
      const s = r / 0.26;
      c.scale(s, s);
      el(c, 0.02, 0.02, 0.3, 0.12, "#00000033");
      el(c, 0, -0.12, 0.28, 0.17, "#fff");
      el(c, -0.1, -0.13, 0.14, 0.09, "#e8eef2");
      el(c, 0.17, -0.32, 0.13, 0.13, "#2f9e55");
      pol(
        c,
        [
          [0.27, -0.33],
          [0.43, -0.28],
          [0.27, -0.25]
        ],
        "#ffb020"
      );
      el(c, 0.2, -0.35, 0.025, 0.03, "#111");
    },
    patito: (c, r, t) => {
      const s = r / 0.24;
      c.scale(s, s);
      el(c, 0.02, 0.02, 0.28, 0.1, "#00000055");
      el(c, 0, -0.14, 0.26, 0.17, "#ffd93d");
      el(c, 0.1, -0.36, 0.15, 0.15, "#ffe15c");
      pol(
        c,
        [
          [0.22, -0.37],
          [0.38, -0.32],
          [0.22, -0.28]
        ],
        "#ff8c2b"
      );
      el(c, 0.14, -0.39, 0.025, 0.03, "#111");
      el(c, -0.05, -0.15, 0.1, 0.1, "#fff");
      el(c, -0.05, -0.15, 0.065, 0.065, "#ff4d6d");
      el(c, -0.05, -0.15, 0.028, 0.028, "#fff");
    },
    topo: (c, r, t, a) => {
      const s = r / 0.25;
      c.scale(s, s);
      el(c, 0, 0, 0.32, 0.17, "#5b3a1e");
      el(c, 0, -0.01, 0.26, 0.12, "#2b1a0d");
      if (a <= 0.02) return;
      c.save();
      c.beginPath();
      c.rect(-0.5, -1, 1, 1.02);
      c.clip();
      c.translate(0, (1 - a) * 0.55);
      caj(c, -0.2, -0.46, 0.4, 0.6, 0.2, "#8a6244");
      el(c, 0, -0.25, 0.12, 0.09, "#d9b38c");
      el(c, 0, -0.3, 0.05, 0.04, "#ff7b8a");
      el(c, -0.08, -0.36, 0.025, 0.03, "#111");
      el(c, 0.08, -0.36, 0.025, 0.03, "#111");
      c.beginPath();
      c.ellipse(0, -0.4, 0.22, 0.13, 0, Math.PI, TAU);
      c.fillStyle = "#ffcc33";
      c.fill();
      caj(c, -0.26, -0.42, 0.52, 0.04, 0.02, "#e6a91c");
      c.restore();
    },
    barril: (c, r, t) => {
      const s = r / 0.24;
      c.scale(s, s);
      el(c, 0.03, 0.02, 0.28, 0.11, "#00000033");
      caj(c, -0.22, -0.4, 0.44, 0.44, 0.12, "#a4672f");
      el(c, 0, -0.38, 0.2, 0.08, "#c98848");
      for (const y of [-0.3, -0.08]) {
        c.fillStyle = "#4b4f58";
        c.fillRect(-0.225, y, 0.45, 0.05);
      }
      lin(
        c,
        [
          [-0.08, -0.24],
          [-0.08, -0.09]
        ],
        "#7d4a1e",
        0.02
      );
      lin(
        c,
        [
          [0.08, -0.24],
          [0.08, -0.09]
        ],
        "#7d4a1e",
        0.02
      );
    },
    /* La cabeza del kraken: solo se mira, la bola no choca con ella (lo que castiga es el agua). */
    kraken: (c, r, t) => {
      const y = Math.sin(t * 1.3) * 0.05;
      el(c, 0, 0.1, 0.8, 0.3, "#0b2c3c");
      c.save();
      c.beginPath();
      c.rect(-1.2, -2, 2.4, 2.14);
      c.clip();
      el(c, 0, -0.32 + y, 0.6, 0.66, "#7a2f8f");
      el(c, -0.05, -0.37 + y, 0.53, 0.58, "#a146b8");
      el(c, -0.18, -0.66 + y, 0.18, 0.11, "#c983d8");
      for (const q of [-0.21, 0.21]) {
        el(c, q, -0.3 + y, 0.15, 0.17, "#fff6d8");
        el(c, q + Math.sin(t * 0.7) * 0.05, -0.27 + y, 0.065, 0.1, "#1b1020");
      }
      c.strokeStyle = "#4d1c5c";
      c.lineWidth = 0.055;
      c.lineCap = "round";
      c.beginPath(); // cejas enojadas
      c.moveTo(-0.38, -0.56 + y);
      c.lineTo(-0.1, -0.46 + y);
      c.moveTo(0.38, -0.56 + y);
      c.lineTo(0.1, -0.46 + y);
      c.stroke();
      c.restore();
    },
    tentaculo: (c, r, t, a) => {
      el(c, 0, 0, r * 1.15, r * 0.55, "#17485c");
      el(c, 0, -0.01, r * 0.95, r * 0.4, "#0b2c3c");
      if (a <= 0.02) return;
      c.save();
      c.beginPath();
      c.rect(-1, -2, 2, 2.03);
      c.clip();
      const w = Math.sin(t * 2.4) * 0.12,
        h = 1.25 * a;
      c.lineCap = "round";
      for (const [k, q] of [
        ["#7a2f8f", 0],
        ["#b04fc4", 0.07]
      ]) {
        c.beginPath();
        for (let i = 0; i <= 10; i++) {
          const u = i / 10,
            x = Math.sin(u * 3 + t * 2) * 0.12 * u + w * u,
            y = -h * u,
            g = r * 0.78 * (1 - u * 0.72) - q;
          i ? c.lineTo(x - g, y) : c.moveTo(x - g, y);
        }
        for (let i = 10; i >= 0; i--) {
          const u = i / 10,
            x = Math.sin(u * 3 + t * 2) * 0.12 * u + w * u,
            y = -h * u,
            g = r * 0.78 * (1 - u * 0.72) - q;
          c.lineTo(x + g * (q ? 0.35 : 1), y);
        }
        c.closePath();
        c.fillStyle = k;
        c.fill();
      }
      for (let i = 1; i < 7; i++) {
        const u = i / 8,
          x = Math.sin(u * 3 + t * 2) * 0.12 * u + w * u;
        el(c, x + 0.07 * (1 - u), -h * u, 0.05 * (1.2 - u), 0.04 * (1.2 - u), "#f0b6e6");
      }
      c.restore();
    },
    pinguino: (c, r, t) => {
      const s = r / 0.26;
      c.scale(s, s);
      el(c, 0.02, 0.02, 0.26, 0.1, "#2d5a7a55");
      c.rotate(Math.sin(t * 7) * 0.09);
      el(c, -0.09, 0, 0.09, 0.04, "#ff9f1c");
      el(c, 0.09, 0, 0.09, 0.04, "#ff9f1c");
      el(c, 0, -0.27, 0.22, 0.28, "#27344a");
      el(c, 0, -0.22, 0.15, 0.21, "#fff");
      el(c, 0, -0.45, 0.17, 0.15, "#27344a");
      el(c, -0.06, -0.46, 0.045, 0.05, "#fff");
      el(c, 0.06, -0.46, 0.045, 0.05, "#fff");
      el(c, -0.05, -0.46, 0.02, 0.025, "#111");
      el(c, 0.05, -0.46, 0.02, 0.025, "#111");
      pol(
        c,
        [
          [-0.04, -0.41],
          [0.04, -0.41],
          [0, -0.35]
        ],
        "#ff9f1c"
      );
      lin(
        c,
        [
          [-0.15, -0.34],
          [0.15, -0.34]
        ],
        "#ef4b5a",
        0.06
      );
      lin(
        c,
        [
          [0.12, -0.33],
          [0.16, -0.2]
        ],
        "#ef4b5a",
        0.06
      );
    },
    cangrejo: (c, r, t) => {
      const s = r / 0.24;
      c.scale(s, s);
      el(c, 0, 0.03, 0.3, 0.1, "#00000033");
      for (const q of [-1, 1]) {
        for (let i = 0; i < 3; i++)
          lin(
            c,
            [
              [q * 0.16, -0.08],
              [q * (0.3 + Math.sin(t * 14 + i * 2) * 0.03), -0.04 + i * 0.05]
            ],
            "#c8372d",
            0.04
          );
        lin(
          c,
          [
            [q * 0.18, -0.16],
            [q * 0.3, -0.28]
          ],
          "#c8372d",
          0.05
        );
        el(c, q * 0.32, -0.33, 0.09, 0.08, "#ee5a45");
        lin(
          c,
          [
            [q * 0.07, -0.2],
            [q * 0.08, -0.32]
          ],
          "#c8372d",
          0.03
        );
        el(c, q * 0.08, -0.34, 0.045, 0.045, "#fff");
        el(c, q * 0.08, -0.34, 0.02, 0.02, "#111");
      }
      el(c, 0, -0.13, 0.23, 0.14, "#ee5a45");
      el(c, -0.05, -0.17, 0.1, 0.05, "#ff8a75");
    },
    payaso: (c, r, t) => {
      const s = r / 0.3;
      c.scale(s, s);
      el(c, 0, 0.03, 0.3, 0.1, "#00000055");
      el(c, -0.26, -0.32, 0.12, 0.14, "#ff4d6d");
      el(c, 0.26, -0.32, 0.12, 0.14, "#ff4d6d");
      el(c, 0, -0.28, 0.26, 0.29, "#ffe8d2");
      el(c, 0, -0.17, 0.14, 0.08, "#e63946");
      el(c, 0, -0.19, 0.1, 0.03, "#fff");
      el(c, 0, -0.28, 0.07, 0.07, "#ff2d4d");
      el(c, -0.1, -0.37, 0.05, 0.065, "#5fc8ff");
      el(c, 0.1, -0.37, 0.05, 0.065, "#5fc8ff");
      el(c, -0.1, -0.36, 0.022, 0.03, "#111");
      el(c, 0.1, -0.36, 0.022, 0.03, "#111");
      pol(
        c,
        [
          [-0.16, -0.52],
          [0.16, -0.52],
          [0.03, -0.9]
        ],
        "#5fe6ff"
      );
      el(c, 0.03, -0.9, 0.06, 0.06, "#ffe14d");
    },
    caballo: (c, r, t) => {
      const s = r / 0.2;
      c.scale(s, s);
      lin(
        c,
        [
          [0, 0.02],
          [0, -0.95]
        ],
        "#ffe14d",
        0.045
      );
      c.translate(0, -0.08 + Math.sin(t * 3) * 0.05);
      el(c, 0, -0.18, 0.22, 0.12, "#fff");
      pol(
        c,
        [
          [0.1, -0.22],
          [0.2, -0.48],
          [0.36, -0.4],
          [0.33, -0.3],
          [0.22, -0.32],
          [0.2, -0.14]
        ],
        "#fff"
      );
      lin(
        c,
        [
          [0.08, -0.24],
          [0.18, -0.48]
        ],
        "#ff5fc4",
        0.06
      );
      for (const x of [-0.14, -0.06, 0.08, 0.15])
        lin(
          c,
          [
            [x, -0.12],
            [x + 0.03, 0.03]
          ],
          "#e9e4ff",
          0.045
        );
      lin(
        c,
        [
          [-0.2, -0.2],
          [-0.3, -0.06]
        ],
        "#ff5fc4",
        0.06
      );
      caj(c, -0.09, -0.32, 0.17, 0.09, 0.03, "#5fe6ff");
    },
    asteroide: (c, r, t) => {
      c.save();
      c.translate(0, -r * 0.8);
      c.rotate(t * 0.8);
      pol(
        c,
        Array.from({ length: 9 }, (_, i) => {
          const q = r * (0.95 + ((i * 37) % 5) * 0.05);
          return [Math.cos((i / 9) * TAU) * q, Math.sin((i / 9) * TAU) * q];
        }),
        "#8b83b5"
      );
      el(c, -r * 0.2, -r * 0.25, r * 0.5, r * 0.4, "#a59dcc");
      el(c, r * 0.3, r * 0.2, r * 0.22, r * 0.2, "#5f588a");
      el(c, -r * 0.35, r * 0.35, r * 0.15, r * 0.13, "#5f588a");
      c.restore();
    },
    meteoro: (c, r, t) => {
      brillo(c, 0, -r * 0.8, r * 2.6, "#ff7a2a", 0.7);
      c.save();
      c.translate(0, -r * 0.8);
      c.rotate(t * 0.8);
      pol(
        c,
        Array.from({ length: 9 }, (_, i) => {
          const q = r * (0.95 + ((i * 37) % 5) * 0.05);
          return [Math.cos((i / 9) * TAU) * q, Math.sin((i / 9) * TAU) * q];
        }),
        "#6b3a34"
      );
      el(c, -r * 0.2, -r * 0.25, r * 0.5, r * 0.4, "#97513f");
      el(c, r * 0.3, r * 0.2, r * 0.22, r * 0.2, "#ff9a3d");
      el(c, -r * 0.35, r * 0.35, r * 0.15, r * 0.13, "#ff9a3d");
      c.restore();
    }
  };

  /* ============================================================
     Un hoyo listo para dibujar
     ============================================================ */
  function crea(H, giro) {
    const T = TEMA[H.campo],
      r = M.rng(H.idx * 7919 + H.campo.length * 101 + 3),
      V = { H, giro, T };
    /* mundo → hoja */
    const proy = giro ? (x, y, z) => [y, x - (z || 0) * C] : (x, y, z) => [x, -y - (z || 0) * C];
    const vec = giro ? (dx, dy) => [dy, dx] : (dx, dy) => [dx, -dy]; // lo mismo, para direcciones
    V.proy = proy;
    V.vec = vec;
    V.mundo = giro ? (u, v, z) => [v + (z || 0) * C, u] : (u, v, z) => [u, -v - (z || 0) * C]; // y la vuelta
    const alto = (x, y) => M.suelo0(H, x, y);

    /* contorno de la pista en la hoja */
    let bb = [1e9, 1e9, -1e9, -1e9];
    const mete = p => {
      bb = [Math.min(bb[0], p[0]), Math.min(bb[1], p[1]), Math.max(bb[2], p[0]), Math.max(bb[3], p[1])];
    };
    for (const Z of H.zonas)
      for (const p of Z.P) {
        const h = M.relieve(Z, p[0], p[1]).h;
        mete(proy(p[0], p[1], h + 0.3));
        mete(proy(p[0], p[1], Math.min(0, h) - 0.4));
      }
    for (const c of H.cosas) if (c.t === "riel" && c.piel !== "portal") for (const p of c.pts) mete(proy(p[0], p[1], p[2]));
    V.bb = bb;

    /* Polígono de una zona con los bordes partidos, para que siga el relieve. */
    const fino = (P, paso) => {
      const o = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.max(1, Math.ceil(l / paso));
        for (let k = 0; k < n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
      }
      return o;
    };
    const enZona = (Z, P) => fino(P, Z.rel.length ? 0.2 : 9).map(p => proy(p[0], p[1], M.relieve(Z, p[0], p[1]).h));

    /* ---------- la capa fija ---------- */
    /* margen de paisaje: más en el lado que sobra, porque una pista muy larga deja mucho terreno a la vista */
    const an0 = bb[2] - bb[0],
      al0 = bb[3] - bb[1],
      mx = Math.max(5.5, Math.min(11, (al0 * 0.6 - an0) / 2 + 4)),
      my = Math.max(5.5, Math.min(11, (an0 * 0.6 - al0) / 2 + 4));
    let paseo = null;
    /* Lo que cruza todo el paisaje (paseo y ríos) va suelto, bajo la capa fija: así llega hasta el borde de cualquier pantalla. */
    V.pintaBajo = function (c) {
      if (!puestos) reparte();
      c.lineJoin = "round";
      c.lineCap = "round";
      if (T.paseo && paseo) {
        const P = lejos(paseo),
          tr = (w, k, d) => {
            c.beginPath();
            c.moveTo(...P[0]);
            for (let i = 1; i < P.length - 1; i++)
              c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
            c.lineTo(...P[P.length - 1]);
            c.strokeStyle = k;
            c.lineWidth = w;
            c.setLineDash(d || []);
            c.stroke();
            c.setLineDash([]);
          };
        tr(1.02, T.paseo[0]);
        tr(0.8, T.paseo[1]);
        c.lineCap = "butt";
        c.globalAlpha = 0.5;
        tr(0.8, T.paseo[0], [0.05, 0.5]);
        c.globalAlpha = 1;
        c.lineCap = "round";
      }
      for (const R of H.D.rios || []) rio(c, R);
    };
    const lejos = P => {
      const f = (a, b) => {
          const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
          return [a[0] + ((a[0] - b[0]) / l) * 60, a[1] + ((a[1] - b[1]) / l) * 60];
        },
        n = P.length;
      return [f(P[0], P[1]), ...P, f(P[n - 1], P[n - 2])];
    };
    /* La capa quieta (césped, muros, adornos) se pinta una vez por hoyo. `porPartes` cede el
       paso entre pieza y pieza: así el hoyo siguiente se prepara mientras se mira la tarjeta. */
    V.pintaFijo = q => {
      const g = V.porPartes(q);
      let r;
      do r = g.next();
      while (!r.done);
      return r.value;
    };
    V.porPartes = function* (q) {
      // q: píxeles por unidad
      if (!puestos) reparte();
      const x0 = bb[0] - mx,
        y0 = bb[1] - my,
        w = bb[2] - bb[0] + 2 * mx,
        h = bb[3] - bb[1] + 2 * my;
      q = Math.min(q, 130, 4096 / w, 4096 / h, Math.sqrt((DEDO ? 8e6 : 12e6) / (w * h))); // tope de memoria, y de lado: muchos celulares no aceptan imágenes de más de 4.096
      const cv = lienzo(w * q, h * q),
        c = cv.getContext("2d");
      c.scale(q, q);
      c.translate(-x0, -y0);
      c.lineJoin = "round";
      c.lineCap = "round";
      /* halo: la orilla donde se apoya la pista (playa, nieve pisada, brillo) */
      const contornos = H.zonas.map(Z => enZona(Object.assign({}, Z, { rel: [], z: -0.35 }), Z.P));
      for (const [g, a] of [
        [1.7, 0.35],
        [1.05, 0.5]
      ]) {
        c.globalAlpha = a;
        c.strokeStyle = c.fillStyle = T.halo;
        c.lineWidth = g;
        c.beginPath();
        for (const P of contornos) {
          P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.closePath();
        }
        c.stroke();
        c.fill();
      }
      c.globalAlpha = 1;
      if (H.campo === "pirata") {
        c.globalAlpha = 0.9;
        c.strokeStyle = "#f3dba0";
        c.fillStyle = "#f3dba0";
        c.lineWidth = 0.45;
        c.beginPath();
        H.zonas.forEach((Z, i) => {
          if (Z.sup === "madera") return;
          const P = contornos[i];
          P.forEach((p, k) => (k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.closePath();
        });
        c.stroke();
        c.fill();
        c.globalAlpha = 1;
      }
      /* sombra de toda la pista sobre el terreno */
      c.globalAlpha = 0.3;
      for (const P of contornos)
        pol(
          c,
          P.map(p => [p[0] + 0.24, p[1] + 0.22]),
          T.sombra
        );
      c.globalAlpha = 1;
      yield;
      decora(c, true, true);
      yield;
      decora(c, true);
      yield; // lo que queda detrás
      const orden = H.zonas.slice().sort((a, b) => zm(a) - zm(b) || a.puente - b.puente);
      for (const Z of orden) {
        zona(c, Z, q);
        yield;
      }
      for (const B of H.bloques.slice().sort((a, b) => prof(a.P) - prof(b.P)))
        if (B.tipo !== "molino") {
          bloque(c, B);
          yield;
        }
      hoyoTee(c);
      decora(c, false);
      return { cv, x: x0, y: y0, w, h };
    };
    /* Un río: la misma curva repetida, cada vez más angosta y más clara (orilla, borde, corriente, brillo). */
    function rio(c, R) {
      const P = lejos(R.pts.map(p => proy(p[0], p[1], -0.4))),
        tr = (w, col) => {
          c.strokeStyle = col;
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(P[0][0], P[0][1]);
          for (let i = 1; i < P.length - 1; i++)
            c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
          c.lineTo(...P[P.length - 1]);
          c.stroke();
        };
      c.save();
      c.lineCap = "butt";
      c.globalAlpha = 0.18;
      tr(R.w * 1.7, "#ff7a2a");
      c.globalAlpha = 1;
      tr(R.w * 1.12, "#241720");
      tr(R.w, "#d8431a");
      tr(R.w * 0.72, "#ff7a22");
      tr(R.w * 0.34, "#ffb443");
      c.restore();
    }
    const zm = Z => {
      let m = 0;
      for (const p of Z.P) m += M.relieve(Z, p[0], p[1]).h;
      return m / Z.P.length;
    };
    const prof = P => Math.max(...P.map(p => proy(p[0], p[1], 0)[1]));
    const LUZ = giro ? [-0.5, -0.75] : [-0.75, 0.5]; // desde dónde viene la luz, en ejes del mundo

    /* unión a inglete de dos barandas vecinas: dónde queda la esquina de afuera */
    const llave = p => Math.round(p[0] * 1e4) + "," + Math.round(p[1] * 1e4),
      vecinos = {};
    H.bordes.forEach(b => {
      for (const p of [b.a, b.b]) (vecinos[llave(p)] = vecinos[llave(p)] || []).push(b);
    });
    const afuera = (p, b, w) => {
      const o = (vecinos[llave(p)] || []).find(v => v !== b && v.zona === b.zona && v.libre === b.libre);
      let nx = b.nx,
        ny = b.ny,
        q = 1;
      if (o) {
        nx += o.nx;
        ny += o.ny;
        q = Math.max(0.35, 1 + b.nx * o.nx + b.ny * o.ny);
      }
      return [p[0] + (nx * w) / q, p[1] + (ny * w) / q];
    };

    function zona(c, Z, q) {
      const suelo1 = Z.sup === "madera" ? T.madera || "#c98f52" : Z.sup === "hielo" ? "#a9def5" : Z.sup === "metal" ? T.metal : T.pista;
      const suelo2 = Z.sup === "madera" ? T.madera2 || "#d69d60" : Z.sup === "hielo" ? "#bfe8fa" : Z.sup === "metal" ? T.metal2 : T.pista2;
      const hz = (x, y) => M.relieve(Z, x, y).h,
        mios = H.bordes.filter(b => b.zona === Z.i);
      /* costados: solo los que miran hacia quien juega */
      const lados = mios
        .map(b => {
          const n = vec(b.nx, b.ny),
            a = b.libre ? b.a : afuera(b.a, b, ANCHO),
            d = b.libre ? b.b : afuera(b.b, b, ANCHO);
          return { b, n, a, d, s: Math.max(proy(...a)[1], proy(...d)[1]) };
        })
        .filter(l => l.n[1] > 0.02)
        .sort((a, b) => a.s - b.s);
      for (const l of lados) {
        const N = Math.max(1, Math.ceil(Math.hypot(l.d[0] - l.a[0], l.d[1] - l.a[1]) / (Z.rel.length ? 0.4 : 2)));
        const mx = (l.a[0] + l.d[0]) / 2 + l.b.nx * 0.12,
          my = (l.a[1] + l.d[1]) / 2 + l.b.ny * 0.12;
        let base = -0.5;
        for (const O of H.zonas) if (O !== Z && M.dentro(O.P, mx, my)) base = Math.max(base, M.relieve(O, mx, my).h);
        const col = osc(T.lado, 0.28 * (1 - l.n[1]) + (l.n[0] > 0 ? 0.12 : 0));
        for (let i = 0; i < N; i++) {
          const p = [l.a[0] + ((l.d[0] - l.a[0]) * i) / N, l.a[1] + ((l.d[1] - l.a[1]) * i) / N],
            s = [l.a[0] + ((l.d[0] - l.a[0]) * (i + 1)) / N, l.a[1] + ((l.d[1] - l.a[1]) * (i + 1)) / N];
          const ha = hz(p[0], p[1]),
            hb = hz(s[0], s[1]),
            ba = Z.puente ? ha - 0.14 : Math.min(base, ha),
            bb2 = Z.puente ? hb - 0.14 : Math.min(base, hb);
          const Q = [proy(p[0], p[1], ha), proy(s[0], s[1], hb), proy(s[0], s[1], bb2), proy(p[0], p[1], ba)];
          pol(c, Q, col);
          c.strokeStyle = col;
          c.lineWidth = 0.02;
          c.stroke();
          if (ha - ba > 0.3) {
            c.globalAlpha = 0.22;
            lin(c, [proy(p[0], p[1], ba + (ha - ba) * 0.5), proy(s[0], s[1], bb2 + (hb - bb2) * 0.5)], "#000", 0.025);
            c.globalAlpha = 1;
          }
        }
      }
      /* el piso: color parejo, damero y relieve */
      const cont = enZona(Z, Z.P);
      c.save();
      pol(c, cont, suelo1);
      c.clip();
      const b0 = Z.bb,
        celda = Z.sup === "madera" ? 0.36 : 0.62;
      if (Z.sup === "madera") {
        // tablas atravesadas, con vetas
        for (let y = Math.floor(b0[1] / celda) * celda, i = 0; y < b0[3]; y += celda, i++) {
          if (i % 2) pol(c, enZona(Z, M.forma({ r: [b0[0], y, b0[2], y + celda] })), suelo2);
          c.globalAlpha = 0.35;
          lin(
            c,
            fino(
              [
                [b0[0], y],
                [b0[2], y]
              ],
              0.3
            )
              .slice(0, Math.ceil((b0[2] - b0[0]) / 0.3) + 1)
              .map(p => proy(p[0], p[1], hz(p[0], p[1]))),
            "#5a3517",
            0.022
          );
          c.globalAlpha = 1;
          for (let k = 0; k < 3; k++) {
            const x = b0[0] + r() * (b0[2] - b0[0]),
              l = 0.2 + r() * 0.5,
              yy = y + celda * (0.25 + r() * 0.5);
            c.globalAlpha = 0.18;
            lin(c, [proy(x, yy, hz(x, yy)), proy(x + l, yy, hz(x + l, yy))], "#5a3517", 0.016);
            c.globalAlpha = 1;
          }
        }
      } else
        for (let x = Math.floor(b0[0] / celda); x * celda < b0[2]; x++)
          for (let y = Math.floor(b0[1] / celda); y * celda < b0[3]; y++)
            if ((x + y) & 1) pol(c, enZona(Z, M.forma({ r: [x * celda, y * celda, (x + 1) * celda, (y + 1) * celda] })), suelo2);
      if (Z.sup === "metal")
        for (let x = Math.floor(b0[0] / celda); x * celda < b0[2]; x++)
          for (let y = Math.floor(b0[1] / celda); y * celda < b0[3]; y++) {
            const p = proy(x * celda, y * celda, hz(x * celda, y * celda));
            el(c, p[0], p[1], 0.02, 0.02, "#7f8fe0");
          }
      if (Z.sup === "hielo") {
        c.globalAlpha = 0.5;
        for (let i = 0; i < 40; i++) {
          const x = b0[0] + r() * (b0[2] - b0[0]),
            y = b0[1] + r() * (b0[3] - b0[1]),
            p = proy(x, y, hz(x, y));
          lin(c, [p, [p[0] + 0.25, p[1] - 0.12]], "#fff", 0.025);
        }
        c.globalAlpha = 1;
      }
      if (Z.sup === "pasto") {
        c.globalAlpha = 0.16;
        const n = (b0[2] - b0[0]) * (b0[3] - b0[1]) * 9;
        for (let i = 0; i < n; i++) {
          const x = b0[0] + r() * (b0[2] - b0[0]),
            y = b0[1] + r() * (b0[3] - b0[1]),
            p = proy(x, y, hz(x, y));
          c.fillStyle = i & 1 ? "#fff" : "#000";
          c.fillRect(p[0], p[1], 0.02, 0.02);
        }
        c.globalAlpha = 1;
      }
      if (!Z.puente && !(Z.sin && Z.sup === "madera")) incrusta(c, Z, mios, hz);
      /* manchas de otras superficies */
      if (!Z.puente)
        for (const s of H.sup) {
          if (!(s.bb[2] < b0[0] || s.bb[0] > b0[2] || s.bb[3] < b0[1] || s.bb[1] > b0[3])) mancha(c, Z, s);
        }
      /* luces y sombras del relieve + flechitas cuesta abajo */
      if (Z.rel.length) {
        /* una imagen chica con la luz de cada punto, que al estirarse queda suave */
        const g = 0.09,
          xs = cont.map(p => p[0]),
          ys = cont.map(p => p[1]),
          u0 = Math.min(...xs),
          v0 = Math.min(...ys),
          nw = Math.ceil((Math.max(...xs) - u0) / g) + 1,
          nh = Math.ceil((Math.max(...ys) - v0) / g) + 1;
        const luz = lienzo(nw, nh),
          lc = luz.getContext("2d"),
          im = lc.createImageData(nw, nh),
          so = hex(T.sombra);
        for (let j = 0; j < nh; j++)
          for (let i = 0; i < nw; i++) {
            let z = Z.z,
              a,
              w;
            for (let n = 0; n < 4; n++) {
              w = V.mundo(u0 + i * g, v0 + j * g, z);
              a = M.relieve(Z, w[0], w[1]);
              z = a.h;
            } // qué punto de la pista se ve ahí
            const s = Math.max(-0.42, Math.min(0.34, -(a.gx * LUZ[0] + a.gy * LUZ[1]) * 0.95)),
              q = (j * nw + i) * 4;
            for (let n = 0; n < 3; n++) im.data[q + n] = s > 0 ? 255 : so[n];
            im.data[q + 3] = Math.abs(s) * 255;
          }
        lc.putImageData(im, 0, 0);
        c.imageSmoothingEnabled = true;
        c.drawImage(luz, u0 - g / 2, v0 - g / 2, nw * g, nh * g);
        c.globalAlpha = 1;
        for (let x = b0[0] + 0.35; x < b0[2]; x += 0.6)
          for (let y = b0[1] + 0.35; y < b0[3]; y += 0.6) {
            const a = M.relieve(Z, x, y),
              m = Math.hypot(a.gx, a.gy);
            if (m < 0.1 || !M.dentro(Z.P, x, y)) continue;
            const u = vec(-a.gx / m, -a.gy / m),
              p = proy(x, y, a.h),
              w = 0.07 + Math.min(0.06, m * 0.1);
            c.globalAlpha = 0.3 + Math.min(0.35, m * 0.5);
            lin(
              c,
              [
                [p[0] - u[0] * w - u[1] * w, p[1] - u[1] * w + u[0] * w],
                [p[0] + u[0] * w * 0.6, p[1] + u[1] * w * 0.6],
                [p[0] - u[0] * w + u[1] * w, p[1] - u[1] * w - u[0] * w]
              ],
              "#fff",
              0.035
            );
          }
        c.globalAlpha = 1;
      }
      /* sombra que las barandas echan sobre el piso, y un borde más oscuro */
      c.globalAlpha = 0.24;
      c.fillStyle = T.sombra;
      for (const b of mios) {
        if (b.libre) continue;
        const a = proy(b.a[0], b.a[1], hz(...b.a)),
          d = proy(b.b[0], b.b[1], hz(...b.b));
        pol(c, [a, d, [d[0] + 0.15, d[1] + 0.13], [a[0] + 0.15, a[1] + 0.13]], T.sombra);
      }
      c.globalAlpha = 0.12;
      c.beginPath();
      for (const b of mios) {
        if (b.libre) continue;
        const a = proy(b.a[0], b.a[1], hz(...b.a)),
          d = proy(b.b[0], b.b[1], hz(...b.b));
        c.moveTo(a[0], a[1]);
        c.lineTo(d[0], d[1]);
      }
      c.strokeStyle = T.sombra;
      c.lineWidth = 0.3;
      c.stroke();
      c.globalAlpha = 1;
      c.restore();
      /* filo de los bordes sin baranda: una línea clara avisa «aquí te caes» */
      for (const b of mios)
        if (b.libre) {
          const P = fino([b.a, b.b], 0.3).slice(0, Math.max(1, Math.ceil(Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]) / 0.3)) + 1);
          c.save();
          c.setLineDash([0.16, 0.12]);
          lin(
            c,
            P.map(p => proy(p[0], p[1], hz(...p))),
            T.neon2 || (H.campo === "nieve" ? "#ff7a1a" : "#fff6d0"),
            H.campo === "nieve" ? 0.08 : 0.055
          );
          c.restore();
        }
      /* barandas, de atrás hacia adelante */
      const R = [];
      let corre = 0;
      for (const b of mios) {
        if (b.libre) continue;
        const L = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]),
          oa = afuera(b.a, b, ANCHO),
          ob = afuera(b.b, b, ANCHO),
          N = Math.max(1, Math.round(L / (T.raya ? 0.34 : Z.rel.length ? 0.4 : 9)));
        for (let i = 0; i < N; i++) {
          const m = (p, s, t) => [p[0] + (s[0] - p[0]) * t, p[1] + (s[1] - p[1]) * t],
            t = i / N,
            t2 = (i + 1) / N;
          const a = m(b.a, b.b, t),
            d = m(b.a, b.b, t2),
            oa1 = m(oa, ob, t),
            ob1 = m(oa, ob, t2);
          R.push({
            b,
            a,
            d,
            oa: oa1,
            ob: ob1,
            i: Math.floor((corre + L * t) / 0.34),
            s: Math.max(proy(...a)[1], proy(...oa1)[1], proy(...d)[1])
          });
        }
        corre += L;
      }
      R.sort((a, b) => a.s - b.s);
      const A = M.K.MURO;
      for (const s of R) {
        const col = T.raya && s.i % 2 ? T.riel2 : T.riel,
          n = vec(s.b.nx, s.b.ny),
          ha = hz(...s.a),
          hd = hz(...s.d);
        const Q = (p, z) => proy(p[0], p[1], z),
          cose = k => {
            c.strokeStyle = k;
            c.lineWidth = 0.018;
            c.stroke();
          };
        if (n[1] > 0.02) {
          const k = osc(col, 0.3);
          pol(c, [Q(s.oa, ha + A), Q(s.ob, hd + A), Q(s.ob, hd - 0.05), Q(s.oa, ha - 0.05)], k);
          cose(k);
        } // cara de afuera
        if (n[1] < -0.02) {
          const k = osc(col, 0.2);
          pol(c, [Q(s.a, ha + A), Q(s.d, hd + A), Q(s.d, hd), Q(s.a, ha)], k);
          cose(k);
        } // cara de adentro
        const k = n[0] + n[1] < 0 ? cla(col, 0.12) : col;
        pol(c, [Q(s.a, ha + A), Q(s.d, hd + A), Q(s.ob, hd + A), Q(s.oa, ha + A)], k);
        cose(k);
      }
      if (T.neon) {
        // tubos de neón sobre la baranda
        const P = new Path2D();
        for (const s of R) {
          const m = (p, o) => [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2],
            a = m(s.a, s.oa),
            d = m(s.d, s.ob),
            pa = proy(a[0], a[1], hz(...s.a) + A),
            pd = proy(d[0], d[1], hz(...s.d) + A);
          P.moveTo(pa[0], pa[1]);
          P.lineTo(pd[0], pd[1]);
        }
        const k = Z.i % 2 ? T.neon2 : T.neon;
        for (const [w, a] of [
          [0.3, 0.16],
          [0.17, 0.25],
          [0.075, 1]
        ]) {
          c.globalAlpha = a;
          c.strokeStyle = k;
          c.lineWidth = w;
          c.stroke(P);
        }
        c.globalAlpha = 1;
        c.strokeStyle = "#ffffff";
        c.lineWidth = 0.025;
        c.stroke(P);
      } else if (!T.raya) {
        c.globalAlpha = 0.5;
        for (const s of R) lin(c, [proy(s.a[0], s.a[1], hz(...s.a) + A), proy(s.d[0], s.d[1], hz(...s.d) + A)], cla(T.riel, 0.45), 0.022);
        c.globalAlpha = 1;
      }
    }

    /* Adornos embutidos en el piso: una franja que sigue la baranda por dentro y el emblema del mundo cada tanto. */
    function incrusta(c, Z, mios, hz) {
      const b0 = Z.bb;
      if (Z.sup !== "hielo") {
        const P = new Path2D();
        for (const b of mios) {
          const n = Math.max(1, Math.ceil(Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]) / (Z.rel.length ? 0.25 : 3)));
          for (let i = 0; i <= n; i++) {
            const x = b.a[0] + ((b.b[0] - b.a[0]) * i) / n,
              y = b.a[1] + ((b.b[1] - b.a[1]) * i) / n,
              p = proy(x, y, hz(x, y));
            i ? P.lineTo(p[0], p[1]) : P.moveTo(p[0], p[1]);
          }
        }
        const base = Z.sup === "madera" ? T.madera : Z.sup === "metal" ? T.metal : T.pista;
        for (const [w, k, a] of [
          [0.62, T.franja, 0.4],
          [0.52, base, 1],
          [0.52, T.sombra, 0.16]
        ]) {
          c.globalAlpha = a;
          c.strokeStyle = k;
          c.lineWidth = w;
          c.stroke(P);
        }
        c.globalAlpha = 1;
      }
      const area = Math.abs(M.area(Z.P)),
        n = Math.min(5, Math.floor(area / 7)),
        ya = [];
      const libre = (x, y) =>
        M.dentro(Z.P, x, y) &&
        !H.sup.some(s => M.dentro(s.P, x, y)) &&
        !H.bloques.some(B => M.dentro(B.P, x, y)) &&
        H.muros.every(m => {
          const q = M.cerca(m.ax, m.ay, m.bx, m.by, x, y);
          return Math.hypot(q[0] - x, q[1] - y) > 0.62 + (m.rr || 0);
        }) &&
        [H.tee, H.hoyo].every(p => Math.hypot(p[0] - x, p[1] - y) > 1) &&
        ya.every(p => Math.hypot(p[0] - x, p[1] - y) > 2.2);
      for (let i = 0; i < 60 && ya.length < n; i++) {
        const x = b0[0] + r() * (b0[2] - b0[0]),
          y = b0[1] + r() * (b0[3] - b0[1]);
        if (!libre(x, y)) continue;
        ya.push([x, y]);
        const p = proy(x, y, hz(x, y));
        c.save();
        c.translate(p[0], p[1]);
        c.globalAlpha = 0.3;
        emblema(c, T.motivo, T.franja);
        c.restore();
      }
    }
    function emblema(c, k, col) {
      c.fillStyle = c.strokeStyle = col;
      c.lineWidth = 0.07;
      c.lineCap = "round";
      if (k === "flor") {
        for (let i = 0; i < 6; i++) el(c, Math.cos((i * TAU) / 6) * 0.2, Math.sin((i * TAU) / 6) * 0.2, 0.12, 0.12, col);
        el(c, 0, 0, 0.1, 0.1, "#ffffff");
      } else if (k === "ancla") {
        c.beginPath();
        c.arc(0, -0.27, 0.08, 0, TAU);
        c.moveTo(0, -0.19);
        c.lineTo(0, 0.3);
        c.moveTo(-0.16, -0.08);
        c.lineTo(0.16, -0.08);
        c.moveTo(-0.28, 0.06);
        c.quadraticCurveTo(-0.22, 0.3, 0, 0.3);
        c.quadraticCurveTo(0.22, 0.3, 0.28, 0.06);
        c.stroke();
      } else if (k === "huella") {
        el(c, 0, 0.12, 0.13, 0.16, col);
        for (const [x, y] of [
          [-0.2, -0.14],
          [0, -0.24],
          [0.2, -0.14]
        ])
          el(c, x, y, 0.065, 0.14, col, x * 2);
      } else if (k === "copo") {
        for (let i = 0; i < 6; i++) {
          c.save();
          c.rotate((i * TAU) / 6);
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(0, -0.34);
          c.moveTo(-0.09, -0.29);
          c.lineTo(0, -0.19);
          c.lineTo(0.09, -0.29);
          c.stroke();
          c.restore();
        }
      } else if (k === "estrella") {
        c.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5,
            q = i % 2 ? 0.15 : 0.34;
          c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
        }
        c.closePath();
        c.fill();
      } else {
        el(c, 0, 0, 0.13, 0.13, col);
        c.beginPath();
        c.ellipse(0, 0, 0.36, 0.14, -0.4, 0, TAU);
        c.stroke();
      }
    }

    function mancha(c, Z, s) {
      if (s.t === "lava" && H.campo === "espacio") return; // es el centro del agujero negro: lo dibuja el imán
      const P = enZona(Z, fino(s.P, 0.25)),
        hz = (x, y) => M.relieve(Z, x, y).h,
        [ax, ay, bx, by] = s.bb;
      const col = { arena: "#f0d089", hielo: "#bfeafc", barro: "#7a5a3c", agua: "#2f9fd0", lava: "#ff6a1f" }[s.t] || "#888";
      c.save();
      pol(c, P, col);
      c.strokeStyle = { arena: "#c99e52", hielo: "#e9f9ff", agua: "#e6dcb8", lava: "#5a2a22", barro: "#4f3823" }[s.t] || "#0004";
      c.lineWidth = 0.1;
      c.stroke();
      c.clip();
      const n = (bx - ax) * (by - ay);
      let grano; // grano: qué se salpica dentro de la mancha
      const en = f => {
        for (let i = 0; i < n * f; i++) {
          const x = ax + r() * (bx - ax),
            y = ay + r() * (by - ay);
          grano(proy(x, y, hz(x, y)));
        }
      };
      if (s.t === "arena") {
        grano = p => el(c, p[0], p[1], 0.018, 0.014, r() < 0.5 ? "#cfa560" : "#fff0c4");
        en(70);
        c.globalAlpha = 0.25;
        pol(
          c,
          P.map(p => [p[0] - 0.12, p[1] - 0.1])
        );
        c.strokeStyle = "#a87b35";
        c.lineWidth = 0.16;
        c.stroke();
      } else if (s.t === "hielo") {
        c.globalAlpha = 0.75;
        grano = p => {
          const l = 0.12 + r() * 0.35;
          lin(c, [p, [p[0] + l, p[1] - l * 0.5]], "#fff", 0.025);
        };
        en(2.2);
      } else if (s.t === "barro") {
        // charcos brillantes, burbujas y huellas
        grano = p => {
          const k = 0.14 + r() * 0.22;
          el(c, p[0], p[1], k * 1.5, k * 0.75, r() < 0.5 ? "#6a4b30" : "#8a6847");
        };
        en(2.4);
        grano = p => {
          const k = 0.1 + r() * 0.16;
          el(c, p[0], p[1], k * 1.7, k * 0.8, "#59402a");
          c.globalAlpha = 0.45;
          el(c, p[0] - k * 0.4, p[1] - k * 0.2, k * 0.7, k * 0.2, "#c9b08e");
          c.globalAlpha = 1;
        };
        en(0.9);
        grano = p => {
          el(c, p[0], p[1], 0.045, 0.04, "#9a7a56");
          el(c, p[0] - 0.012, p[1] - 0.014, 0.014, 0.012, "#e6d3b3");
        };
        en(3);
      } else if (s.t === "agua") {
        c.globalAlpha = 0.5;
        grano = p => el(c, p[0], p[1], 0.3 + r() * 0.5, 0.12 + r() * 0.15, r() < 0.5 ? "#4fbde6" : "#2388ba");
        en(1.6);
      } else if (s.t === "lava") {
        grano = p => el(c, p[0], p[1], 0.12 + r() * 0.12, 0.08, "#ffc04d");
        en(8);
      }
      c.restore();
    }

    function bloque(c, B) {
      const z = B.z,
        a = B.alto,
        ladoC =
          {
            flores: "#b0714a",
            hueso: "#d8ccb0",
            roca: "#75636d",
            hielo: "#8fd0ee",
            neon: "#ff5fc4",
            sombrero: "#12151d",
            cinta: "#a82236"
          }[B.tipo] || "#9aa3a8",
        tapa =
          {
            flores: "#6b4128",
            hueso: "#fff6df",
            roca: "#9a8791",
            hielo: "#dff6ff",
            neon: "#ffd0ee",
            sombrero: "#2c3240",
            cinta: "#ef4b5a"
          }[B.tipo] || "#c4cbcf";
      c.globalAlpha = 0.25;
      pol(
        c,
        B.P.map(p => {
          const q = proy(p[0], p[1], z);
          return [q[0] + 0.14, q[1] + 0.12];
        }),
        T.sombra
      );
      c.globalAlpha = 1;
      const g = M.area(B.P) > 0 ? 1 : -1;
      for (let i = 0; i < B.P.length; i++) {
        const p = B.P[i],
          s = B.P[(i + 1) % B.P.length],
          n = vec(g * (s[1] - p[1]), -g * (s[0] - p[0])),
          l = Math.hypot(...n);
        if (n[1] <= 0) continue;
        const k = osc(ladoC, 0.25 * (1 - n[1] / l) + (n[0] > 0 ? 0.1 : 0));
        pol(c, [proy(p[0], p[1], z + a), proy(s[0], s[1], z + a), proy(s[0], s[1], z), proy(p[0], p[1], z)], k);
        c.strokeStyle = k;
        c.lineWidth = 0.015;
        c.stroke();
      }
      const top = B.P.map(p => proy(p[0], p[1], z + a));
      pol(c, top, tapa);
      c.strokeStyle = cla(tapa, 0.35);
      c.lineWidth = 0.035;
      c.stroke();
      const m = top.reduce((q, p) => [q[0] + p[0] / top.length, q[1] + p[1] / top.length], [0, 0]);
      if (B.tipo === "flores") {
        for (let i = 0; i < 9; i++) {
          c.save();
          const t = i * 2.4,
            q = 0.09 * Math.sqrt(i);
          c.translate(m[0] + Math.cos(t) * q * 1.1, m[1] + Math.sin(t) * q * 0.9 + 0.05);
          el(c, 0, 0, 0.1, 0.07, "#3f9a3f");
          const k = ["#ff6b8b", "#ffd93d", "#ffffff"][i % 3];
          for (let j = 0; j < 5; j++) el(c, Math.cos(j * 1.257) * 0.055, -0.06 + Math.sin(j * 1.257) * 0.055, 0.045, 0.045, k);
          el(c, 0, -0.06, 0.035, 0.035, "#ff9f1c");
          c.restore();
        }
      }
      if (B.tipo === "neon") {
        brillo(c, m[0], m[1], 0.6, "#ff5fc4", 0.5);
      }
      if (B.tipo === "hielo")
        lin(
          c,
          [
            [m[0] - 0.12, m[1]],
            [m[0] + 0.05, m[1] - 0.1]
          ],
          "#fff",
          0.04
        );
    }

    function hoyoTee(c) {
      const h = proy(H.hoyo[0], H.hoyo[1], H.hz),
        R = M.K.RH,
        t = proy(H.tee[0], H.tee[1], H.tz);
      c.globalAlpha = 0.3;
      for (const [q, w] of [
        [0.62, 0.07],
        [0.46, 0.05]
      ]) {
        c.beginPath();
        c.arc(h[0], h[1], q, 0, TAU);
        c.strokeStyle = T.franja;
        c.lineWidth = w;
        c.stroke();
      }
      c.save();
      c.translate(t[0], t[1]);
      caj(c, -0.42, -0.42, 0.84, 0.84, 0.12, T.sombra);
      c.restore();
      c.globalAlpha = 1;
      el(c, h[0], h[1], R * 1.22, R * 1.14, "#ffffffcc");
      el(c, h[0], h[1], R, R * 0.94, "#0c1210");
      const g = c.createLinearGradient(0, h[1] - R, 0, h[1] + R);
      g.addColorStop(0, "#000");
      g.addColorStop(1, "#3d4a44");
      el(c, h[0], h[1] + 0.02, R * 0.92, R * 0.84, g);
      c.globalAlpha = 0.85;
      c.strokeStyle = "#fff";
      c.lineWidth = 0.045;
      c.beginPath();
      c.arc(t[0], t[1], 0.27, 0, TAU);
      c.stroke();
      el(c, t[0], t[1], 0.05, 0.05, "#fff");
      c.globalAlpha = 1;
    }

    /* Decoración: se reparte sin tapar la pista (se revisa el rectángulo que ocupa cada una en la hoja). */
    let puestos = null;
    function reparte() {
      const G = 0.25,
        oc = new Set(),
        pon = (u, v, m) => {
          for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) oc.add(Math.floor(u / G) + a + "," + (Math.floor(v / G) + b));
        };
      for (const Z of H.zonas)
        for (let x = Z.bb[0] - 0.2; x <= Z.bb[2] + 0.2; x += G)
          for (let y = Z.bb[1] - 0.2; y <= Z.bb[3] + 0.2; y += G)
            if (M.dentro(Z.P, x, y)) {
              const h = M.relieve(Z, x, y).h;
              for (let z = -0.6; z < h + 0.6; z += 0.5) {
                const p = proy(x, y, z);
                pon(p[0], p[1], 2);
              }
            }
      for (const c of H.cosas) {
        if (c.t === "riel" && c.piel !== "portal")
          for (let i = 1; i < c.pts.length; i++)
            for (let k = 0; k <= 12; k++) {
              const a = c.pts[i - 1],
                b = c.pts[i],
                p = proy(a[0] + ((b[0] - a[0]) * k) / 12, a[1] + ((b[1] - a[1]) * k) / 12, a[2] + ((b[2] - a[2]) * k) / 12);
              pon(p[0], p[1], 2);
            }
        if (c.t === "iman" && c.piel === "planeta") {
          const p = proy(c.x, c.y, 0);
          pon(p[0], p[1], 5);
        }
      }
      if (H.cosas.some(c => c.piel === "canon"))
        for (let k = 0; k <= 20; k++) {
          const p = proy(1.3 + 0.01 * k, 6 + k * 0.3, 0.8);
          pon(p[0], p[1], 2);
        }
      for (const R of H.D.rios || [])
        for (let i = 1; i < R.pts.length; i++)
          for (let k = 0; k < 24; k++) {
            const a = R.pts[i - 1],
              b = R.pts[i],
              p = proy(a[0] + ((b[0] - a[0]) * k) / 24, a[1] + ((b[1] - a[1]) * k) / 24, -0.4);
            pon(p[0], p[1], Math.ceil(R.w / 2 / G) + 1);
          }
      puestos = [];
      const cabe = (u, v, w, h) => {
        for (let a = u - w; a <= u + w; a += G)
          for (let b = v - h; b <= v + 0.2; b += G) if (oc.has(Math.floor(a / G) + "," + Math.floor(b / G))) return false;
        return true;
      };
      const prueba = (n, veces) => {
        const D = DECO[n];
        for (let i = 0; i < veces; i++) {
          const s = D[1] > 2.1 ? 1 : 0.85 + r() * 0.35,
            u = bb[0] - mx + 1.1 + r() * (an0 + 2 * mx - 2.2),
            v = bb[1] - my + 2.3 + r() * (al0 + 2 * my - 2.6);
          if (!cabe(u, v, D[0] * s, D[1] * s)) continue;
          for (let a = u - D[0] * s * 0.8; a <= u + D[0] * s * 0.8; a += G)
            for (let b = v - D[1] * s * 0.55; b <= v + 0.1; b += G) oc.add(Math.floor(a / G) + "," + Math.floor(b / G));
          puestos.push({ n, u, v, s, f: r() < 0.5, k: Math.floor(r() * 1e6) });
          return true;
        }
        return false;
      };
      /* un paseo que serpentea por todo el paisaje y pasa por debajo de la pista */
      if (T.paseo) {
        const an = bb[2] - bb[0] + 13,
          al = bb[3] - bb[1] + 13,
          ech = an > al,
          N = 9,
          u0 = bb[0] - 6.5,
          v0 = bb[1] - 6.5,
          q0 = 0.25 + r() * 0.5;
        paseo = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N,
            q = q0 + Math.sin(t * 7 + q0 * 9) * 0.16;
          paseo.push(ech ? [u0 + an * t, v0 + al * q] : [u0 + an * q, v0 + al * t]);
        }
        for (let i = 1; i < paseo.length; i++)
          for (let k = 0; k < 14; k++)
            pon(
              paseo[i - 1][0] + ((paseo[i][0] - paseo[i - 1][0]) * k) / 14,
              paseo[i - 1][1] + ((paseo[i][1] - paseo[i - 1][1]) * k) / 14,
              1
            );
      }
      prueba(T.hito, 260);
      for (let i = 0; i < 4; i++) prueba(T.llano[i % T.llano.length], 90);
      const cuantas = Math.min(
        170,
        Math.round(((an0 + 2 * mx) * (al0 + 2 * my)) / (H.campo === "nieve" || H.campo === "jardin" ? 5 : 6.5))
      );
      for (let i = 0; i < cuantas; i++) prueba(T.deco[Math.floor(r() * T.deco.length)], 14);
      puestos.sort((a, b) => a.v - b.v);
    }
    const medio = (bb[1] + bb[3]) / 2;
    function decora(c, atras, llano) {
      if (!puestos) reparte();
      for (const p of puestos) {
        if (T.llano.includes(p.n) !== !!llano || (!llano && p.v < medio !== atras) || p.n === "rueda") continue;
        c.save();
        c.translate(p.u, p.v);
        c.scale(p.f ? -p.s : p.s, p.s);
        DECO[p.n][2](c, M.rng(p.k), H.campo);
        c.restore();
      }
    }
    V.deco = () => {
      if (!puestos) reparte();
      return puestos;
    };

    /* ---------- lo que se mueve ----------
       e = { k (reloj del mundo), t (segundos), bolas, mundo, tiempo, lista: función(profundidad, dibujo) } */
    V.piezasBajo = function (c, k, t, m) {
      // lo que va pegado al piso
      for (const R of H.D.rios || [])
        for (let i = 0; i < 10; i++) {
          // costras y burbujas que bajan por el río
          const u = ((t * 0.05 + i / 10) % 1) * (R.pts.length - 1),
            j = Math.floor(u),
            f = u - j,
            a = R.pts[j],
            b = R.pts[j + 1] || a,
            w = (((i * 0.618) % 1) - 0.5) * R.w * 0.6,
            p = proy(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + w, -0.4);
          if (i % 3) {
            c.globalAlpha = 0.7;
            el(c, p[0], p[1], 0.2, 0.08, "#ffd873");
          } else {
            c.globalAlpha = 0.8;
            el(c, p[0], p[1], 0.26, 0.13, "#5b2418");
          }
          c.globalAlpha = 1;
        }
      for (const s of H.sup)
        if ((s.t === "agua" || s.t === "lava") && H.campo !== "espacio") {
          const cx = (s.bb[0] + s.bb[2]) / 2,
            cy = (s.bb[1] + s.bb[3]) / 2,
            z = alto(cx, cy);
          c.save();
          pol(
            c,
            s.P.map(p => proy(p[0], p[1], alto(p[0], p[1])))
          );
          c.clip();
          c.globalAlpha = s.t === "lava" ? 0.55 : 0.4;
          for (let i = 0; i < Math.min(9, 2 + ((s.bb[2] - s.bb[0]) * (s.bb[3] - s.bb[1])) / 2.4); i++) {
            const q = (t * 0.35 + i * 0.37) % 1,
              x = s.bb[0] + ((i * 0.618) % 1) * (s.bb[2] - s.bb[0]),
              y = s.bb[1] + ((i * 0.381 + 0.2) % 1) * (s.bb[3] - s.bb[1]),
              p = proy(x, y, z);
            c.globalAlpha = (1 - q) * 0.55;
            c.beginPath();
            c.ellipse(p[0], p[1], q * 0.45, q * 0.22, 0, 0, TAU);
            c.strokeStyle = s.t === "lava" ? "#ffe08a" : "#fff";
            c.lineWidth = 0.035;
            c.stroke();
          }
          c.restore();
          if (H.D.bloques === undefined && H.campo === "jardin" && i0(s)) {
            for (const [x, y] of [
              [-1.8, 5],
              [1.7, 7.1],
              [-1.4, 7.2]
            ]) {
              const p = proy(x, y, 0);
              el(c, p[0], p[1], 0.24, 0.17, "#4fae45");
              el(c, p[0] + 0.05, p[1] - 0.03, 0.07, 0.06, "#ff9ec7");
            }
          }
        }
      for (const o of H.cosas) {
        if (o.t === "turbo" || o.t === "cinta" || o.t === "viento") {
          if (o.t === "viento") {
            viento(c, o, k, t);
            continue;
          } // flechas que corren hacia donde empuja
          const P = o.poli.map(p => proy(p[0], p[1], alto(p[0], p[1]))),
            u = vec(o.ux, o.uy),
            v = [-u[1], u[0]],
            cx = P.reduce((a, p) => a + p[0], 0) / P.length,
            cy = P.reduce((a, p) => a + p[1], 0) / P.length;
          let L = 0,
            W = 0;
          for (const p of P) {
            L = Math.max(L, Math.abs((p[0] - cx) * u[0] + (p[1] - cy) * u[1]));
            W = Math.max(W, Math.abs((p[0] - cx) * v[0] + (p[1] - cy) * v[1]));
          }
          const rio = o.piel === "rio",
            col = o.t === "turbo" ? "#ff9f1c" : o.t === "viento" ? "#ffffff" : rio ? "#35a7dc" : "#23233a";
          c.save();
          if (o.t !== "viento") {
            pol(c, P, col);
            if (!rio) {
              c.strokeStyle = o.t === "turbo" ? "#ffe08a" : "#8b8fb5";
              c.lineWidth = 0.05;
              c.stroke();
            }
          } else pol(c, P);
          c.clip();
          const paso = o.t === "viento" ? 0.9 : 0.42,
            corre = (t * (o.v || 3)) % paso,
            g = o.t === "viento" ? 0.35 : Math.min(0.3, W * 0.7),
            filas = o.t === "turbo" ? 1 : Math.max(1, Math.round(W / 0.55));
          for (let f = 0; f < filas; f++) {
            const w = filas === 1 ? 0 : ((f - (filas - 1) / 2) * 2 * W) / filas;
            for (let d = -L - paso + corre; d < L + paso; d += paso) {
              const x = cx + u[0] * d + v[0] * w,
                y = cy + u[1] * d + v[1] * w;
              c.globalAlpha = o.t === "viento" ? 0.28 : rio ? 0.5 : 0.95;
              lin(
                c,
                [
                  [x - u[0] * g * 0.5 + v[0] * g, y - u[1] * g * 0.5 + v[1] * g],
                  [x + u[0] * g * 0.5, y + u[1] * g * 0.5],
                  [x - u[0] * g * 0.5 - v[0] * g, y - u[1] * g * 0.5 - v[1] * g]
                ],
                o.t === "turbo" ? "#fff6d0" : rio || o.t === "viento" ? "#d9f6ff" : "#ffe14d",
                0.07
              );
            }
          }
          c.restore();
        } else if (o.t === "plato") {
          const p = proy(o.x, o.y, alto(o.x, o.y)),
            a = (k / o.P) * TAU * (o.al === -1 ? -1 : 1) * (giro ? 1 : -1);
          c.save();
          c.translate(p[0], p[1]);
          el(c, 0, 0, o.r, o.r, "#2a1d66");
          c.rotate(a);
          for (let i = 0; i < 12; i++) {
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, o.r * 0.97, (i / 12) * TAU, ((i + 1) / 12) * TAU);
            c.closePath();
            c.fillStyle = i % 2 ? "#ff8ad0" : "#6f54d9";
            c.fill();
          }
          for (let i = 0; i < 24; i++)
            el(
              c,
              Math.cos((i / 24) * TAU) * o.r * 0.93,
              Math.sin((i / 24) * TAU) * o.r * 0.93,
              0.05,
              0.05,
              (i + Math.floor(t * 4)) % 2 ? "#ffe14d" : "#fff"
            );
          c.restore();
        } else if (o.t === "salto") {
          const p = proy(o.x, o.y, alto(o.x, o.y)),
            on = M.prendida(o, k),
            f = k / o.P + (o.fase || 0),
            q = f - Math.floor(f);
          el(c, p[0], p[1], o.r * 1.25, o.r * 1.05, "#6d5563");
          el(c, p[0], p[1], o.r, o.r * 0.82, "#33505c");
          el(c, p[0], p[1], o.r * 0.8, o.r * 0.62, on ? "#8fe6ff" : "#3d7f95");
          c.globalAlpha = on ? 1 : 0.4 + 0.5 * Math.max(0, (q - 0.8) * 5);
          c.beginPath();
          c.arc(p[0], p[1], o.r * 1.25, -Math.PI / 2, -Math.PI / 2 + TAU * (on ? 1 - q / o.abre : (q - o.abre) / (1 - o.abre)));
          c.strokeStyle = on ? "#8dff9a" : "#ffb347";
          c.lineWidth = 0.07;
          c.stroke();
          c.globalAlpha = 1;
        } else if (o.t === "boton") {
          const p = proy(o.x, o.y, alto(o.x, o.y)),
            on = m && m.b[o.id];
          brillo(c, p[0], p[1], o.r * 1.9, on ? "#6bff9a" : "#ff5f6d", 0.4 + 0.2 * Math.sin(t * 4));
          el(c, p[0], p[1], o.r, o.r * 0.9, "#11152f");
          el(c, p[0], p[1] - (on ? 0 : 0.05), o.r * 0.78, o.r * 0.68, on ? "#3ddc77" : "#ff4d5e");
          el(c, p[0] - 0.08, p[1] - 0.13, o.r * 0.3, o.r * 0.16, "#ffffff66");
        } else if (o.t === "iman") {
          const p = proy(o.x, o.y, o.piel === "negro" ? H.hz : 0);
          for (let i = 0; i < 4; i++) {
            const q = 1 - ((t * 0.3 + i / 4) % 1);
            c.globalAlpha = 0.28 * (1 - q);
            c.beginPath();
            c.arc(p[0], p[1], o.r * q, 0, TAU);
            c.strokeStyle = o.piel === "negro" ? "#ff9ce6" : "#9fd0ff";
            c.lineWidth = 0.05;
            c.stroke();
          }
          c.globalAlpha = 1;
          if (o.piel === "negro") {
            brillo(c, p[0], p[1], 1, "#b06bff", 0.6);
            el(c, p[0], p[1], 0.37, 0.37, "#ffcf8a");
            el(c, p[0], p[1], 0.31, 0.31, "#050308");
            c.save();
            c.translate(p[0], p[1]);
            c.rotate(t * 0.9);
            for (let i = 0; i < 3; i++) {
              c.rotate(TAU / 3);
              c.beginPath();
              for (let a = 0; a < 20; a++) {
                const q = 0.32 + a * 0.05,
                  w = a * 0.17;
                a ? c.lineTo(Math.cos(w) * q, Math.sin(w) * q) : c.moveTo(q, 0);
              }
              c.globalAlpha = 0.5;
              c.strokeStyle = i ? "#a58bff" : "#ff9ce6";
              c.lineWidth = 0.08;
              c.stroke();
            }
            c.restore();
            c.globalAlpha = 1;
          }
        } else if (o.t === "riel") rielBajo(c, o, t);
      }
      V.poderes(c, t, m);
      if (H.estrella && !(m && m.e >= 0)) {
        // la estrella que desempata
        const p = proy(H.estrella[0], H.estrella[1], alto(...H.estrella)),
          y = p[1] - 0.24 - Math.sin(t * 2.6) * 0.05,
          w = Math.cos(t * 2);
        el(c, p[0], p[1], 0.14, 0.06, "#0004");
        brillo(c, p[0], y, 0.5, "#ffe98a", 0.55);
        c.save();
        c.translate(p[0], y);
        c.scale(Math.abs(w) < 0.15 ? 0.15 : w, 1);
        estrella(c, 0.21);
        c.restore();
      }
    };
    /* Los poderes que la bola del turno (`V.quien`) todavía no recoge. */
    V.poderes = function (c, t, m) {
      H.poderes.forEach((q, i) => {
        if (m && m.p && m.p[i + "," + (V.quien || 0)]) return;
        const p = proy(q.x, q.y, alto(q.x, q.y)),
          y = p[1] - 0.3 - Math.sin(t * 2.2 + i * 2) * 0.05;
        el(c, p[0], p[1], 0.2, 0.08, "#0005");
        brillo(c, p[0], y, 0.75, PODER[q.p][0], 0.55);
        poder(c, p[0], y, 0.27, q.p);
      });
    };
    /* Un obstáculo puesto por alguien. `a`: opacidad (los que todavía no empiezan van transparentes). */
    V.obstaculo = function (c, o, t, a) {
      const p = proy(o.x, o.y, alto(o.x, o.y)),
        R = M.TRAMPAS[o.p].r;
      c.save();
      c.translate(p[0], p[1]);
      c.globalAlpha = a == null ? (o.u === 1 ? 0.72 + 0.28 * Math.sin(t * 7) : 1) : a; // en su último golpe parpadea
      if (o.p === "barro") {
        c.beginPath();
        for (let i = 0; i <= 24; i++) {
          const w = (i * TAU) / 24,
            q = R * (0.95 + 0.09 * Math.sin(w * 3 + 1) + 0.05 * Math.sin(w * 5));
          c.lineTo(Math.cos(w) * q, Math.sin(w) * q);
        }
        c.fillStyle = "#4a2f1c";
        c.fill();
        c.lineWidth = 0.05;
        c.strokeStyle = "#7a5230";
        c.stroke();
        el(c, -0.18, -0.16, 0.16, 0.07, "#8c6240");
        for (let i = 0; i < 3; i++) {
          const q = (t * 0.6 + i / 3) % 1;
          el(c, [0.2, -0.22, 0.05][i], [0.1, 0.18, -0.28][i], 0.02 + q * 0.06, 0.02 + q * 0.05, "#a87a50");
        }
      } else if (o.p === "tope") {
        el(c, 0.05, 0.07, R * 1.1, R, "#0005");
        caj(c, -R, -0.24, 2 * R, 0.26, 0.05, "#8d1230");
        el(c, 0, 0, R, R * 0.86, "#8d1230");
        el(c, 0, -0.24, R, R * 0.9, "#ff3f5f");
        el(c, 0, -0.26, R * 0.68, R * 0.6, "#fff");
        el(c, 0, -0.27, R * 0.4, R * 0.35, "#ff3f5f");
      } else {
        el(c, 0.06, 0.12, R * 1.15, R * 0.8, "#0005");
        caj(c, -R, -0.42, 2 * R, 0.42 + R * 0.7, 0.07, "#7d3018");
        caj(c, -R, -0.5, 2 * R, R * 1.25, 0.07, "#e07a4a");
        c.strokeStyle = "#f6d5bd";
        c.lineWidth = 0.035;
        c.beginPath();
        for (const y of [-0.3, -0.14]) {
          c.moveTo(-R + 0.04, y);
          c.lineTo(R - 0.04, y);
        }
        for (const [x, y] of [
          [0, -0.46],
          [-0.17, -0.3],
          [0.17, -0.3],
          [0, -0.14]
        ]) {
          c.moveTo(x, y);
          c.lineTo(x, y + 0.13);
        }
        c.stroke();
      }
      c.restore();
    };
    const i0 = s => s.t === "agua";
    const TONO = [
      ["#ff9f1c", "#ffd166"],
      ["#39c5ff", "#c9f2ff"],
      ["#ff5fc4", "#ffd0ee"]
    ];
    const colTubo = o => TONO[(o.tono != null ? o.tono : H.cosas.filter(x => x.t === "riel").indexOf(o)) % 3];
    function boca(c, x, y, z, R, k) {
      const p = proy(x, y, z);
      el(c, p[0], p[1], R * 1.12, R * 0.98, k[0]);
      el(c, p[0], p[1], R * 0.86, R * 0.74, "#10131f");
      c.globalAlpha = 0.7;
      c.beginPath();
      c.arc(p[0], p[1], R * 1.0, Math.PI * 1.05, Math.PI * 1.6);
      c.strokeStyle = k[1];
      c.lineWidth = 0.05;
      c.stroke();
      c.globalAlpha = 1;
    }
    function rielBajo(c, o, t) {
      const e = o.pts[0],
        s = o.pts[o.pts.length - 1],
        k = colTubo(o);
      if (o.piel === "portal") {
        for (const [q, d] of [
          [e, 1],
          [s, -1]
        ]) {
          const p = proy(q[0], q[1], q[2]),
            R = d > 0 ? o.re : o.re * 0.85;
          brillo(c, p[0], p[1], R * 2.1, k[0], 0.5);
          c.save();
          c.translate(p[0], p[1]);
          el(c, 0, 0, R, R * 0.92, "#0a0820");
          c.rotate(t * 2.4 * d);
          for (let i = 0; i < 4; i++) {
            c.rotate(TAU / 4);
            c.beginPath();
            c.arc(0, 0, R * (0.35 + 0.16 * i), 0, 2.1);
            c.strokeStyle = i % 2 ? k[1] : k[0];
            c.lineWidth = 0.05;
            c.stroke();
          }
          c.beginPath();
          c.arc(0, 0, R, 0, TAU);
          c.strokeStyle = k[0];
          c.lineWidth = 0.07;
          c.stroke();
          c.restore();
        }
        return;
      }
      if (o.piel === "tubo") {
        boca(c, e[0], e[1], e[2], o.re, k);
        boca(c, s[0], s[1], s[2], 0.28, k);
        if (o.pts[1][2] < 0) {
          c.save();
          c.setLineDash([0.12, 0.16]);
          c.lineDashOffset = -t * 1.4;
          c.globalAlpha = 0.7;
          lin(
            c,
            [e, s].map(p => proy(p[0], p[1], p[2])),
            k[0],
            0.06
          );
          c.restore();
        }
      }
      if (o.piel === "rizo") {
        const P = o.pts.map(p => proy(p[0], p[1], p[2]));
        c.lineCap = "butt";
        for (const [w, q] of [
          [0.44, "#1a1040"],
          [0.38, "#ff5fc4"],
          [0.26, "#3b2a8f"]
        ])
          lin(c, P, q, w);
        c.save();
        c.setLineDash([0.05, 0.13]);
        lin(c, P, "#ffe14d", 0.26);
        c.restore();
        c.lineCap = "round";
        const f = Math.floor(t * 6) % 3;
        P.forEach((p, i) => {
          if (i % 3 === f) {
            brillo(c, p[0], p[1], 0.22, "#fff3b0", 0.8);
          }
        });
      }
      if (o.piel === "canon") boca(c, e[0], e[1], e[2], o.re, ["#5b6270", "#c9d1de"]);
      if (o.piel === "teleferico") {
        boca(c, e[0], e[1], e[2], o.re, ["#ef4b5a", "#ffd0d6"]);
      }
    }
    function estrella(c, R) {
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? R * 0.46 : R;
        c.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      c.closePath();
      c.fillStyle = "#ffcf33";
      c.fill();
      c.strokeStyle = "#b87a00";
      c.lineWidth = 0.03;
      c.stroke();
    }
    V.estrella = estrella;

    /* Piezas con cuerpo: devuelve [{ s: profundidad, f: dibujar }] para ordenarlas junto con las bolas. */
    /* Viento: rayas que cruzan la zona, más tenues justo antes de soplar para que se pueda esperar. */
    function viento(c, o, k, t) {
      const v = M.sopla(o, k),
        antes = !v && o.P ? M.sopla(o, k + 170) : 0,
        s = v || antes;
      if (!s) return;
      const P = o.poli.map(p => proy(p[0], p[1], alto(p[0], p[1]))),
        u = vec(o.ux * s, o.uy * s),
        w = [-u[1], u[0]],
        cx = P.reduce((a, p) => a + p[0], 0) / P.length,
        cy = P.reduce((a, p) => a + p[1], 0) / P.length;
      let L = 0,
        W = 0;
      for (const p of P) {
        L = Math.max(L, Math.abs((p[0] - cx) * u[0] + (p[1] - cy) * u[1]));
        W = Math.max(W, Math.abs((p[0] - cx) * w[0] + (p[1] - cy) * w[1]));
      }
      const col = o.piel === "ventisca" ? "#ffffff" : o.piel === "vapor" ? "#ffe3cf" : H.campo === "espacio" ? "#ffe08a" : "#e8f7ff";
      c.save();
      pol(c, P);
      c.clip();
      c.globalAlpha = v ? 0.12 : 0.04;
      pol(c, P, "#1d4e78");
      const n = Math.max(4, Math.round(W * 4));
      c.lineCap = "round";
      for (let i = 0; i < n; i++) {
        // cada raya ondula y tiene su propio paso
        const y = -W + ((i + 0.5) / n) * 2 * W,
          q = (t * (0.55 + ((i * 0.37) % 0.4)) + i * 0.618) % 1,
          d = -L * 1.3 + q * L * 2.6,
          l = 0.5 + ((i * 0.29) % 0.6);
        c.globalAlpha = (v ? 0.75 : 0.22) * Math.sin(q * Math.PI);
        c.beginPath();
        for (let j = 0; j <= 5; j++) {
          const a = d - (l * j) / 5,
            b = y + Math.sin(a * 2.4 + i) * 0.07;
          c.lineTo(cx + u[0] * a + w[0] * b, cy + u[1] * a + w[1] * b);
        }
        c.strokeStyle = "#1d4e78";
        c.lineWidth = 0.1;
        const ga = c.globalAlpha;
        c.globalAlpha = ga * 0.38;
        c.stroke();
        c.globalAlpha = ga;
        c.strokeStyle = col;
        c.lineWidth = 0.05;
        c.stroke();
        if (o.piel === "ventisca") el(c, cx + u[0] * d + w[0] * (y + 0.1), cy + u[1] * d + w[1] * (y + 0.1), 0.05, 0.05, "#fff");
      }
      for (let i = -1; i < 2; i++) {
        const a = i * L * 0.62,
          g = 0.2;
        c.globalAlpha = v ? 0.85 : 0.4;
        for (const [cc, gr] of [
          ["#1d4e7888", 0.15],
          [col, 0.08]
        ])
          lin(
            c,
            [
              [cx + u[0] * (a - g) + w[0] * g, cy + u[1] * (a - g) + w[1] * g],
              [cx + u[0] * a, cy + u[1] * a],
              [cx + u[0] * (a - g) - w[0] * g, cy + u[1] * (a - g) - w[1] * g]
            ],
            cc,
            gr
          );
      }
      c.restore();
      c.globalAlpha = 1;
    }
    /* El ventilador que la hace: una jaula redonda con aspas; una luz dice si está por soplar. */
    function ventilador(c, o, k, t) {
      const p = proy(o.x, o.y, alto(o.x, o.y)),
        v = M.sopla(o, k),
        y = p[1] - 0.62,
        G = giros[o.i] || (giros[o.i] = { a: 0, t });
      G.a += (t - G.t) * (v ? 16 * v : 2.5);
      G.t = t;
      el(c, p[0] + 0.08, p[1] + 0.03, 0.42, 0.14, "#0005");
      caj(c, p[0] - 0.07, y, 0.14, 0.62, 0.04, "#6c7686");
      caj(c, p[0] - 0.3, p[1] - 0.1, 0.6, 0.14, 0.06, "#4d5665");
      el(c, p[0], y, 0.46, 0.46, "#39424f");
      el(c, p[0], y, 0.4, 0.4, "#dfe8f0");
      c.save();
      c.translate(p[0], y);
      c.rotate(G.a);
      for (let i = 0; i < 4; i++) {
        c.rotate(TAU / 4);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(0.24, -0.16, 0.36, 0);
        c.quadraticCurveTo(0.2, 0.07, 0, 0);
        c.fillStyle = T.bandera === "#22222c" ? "#2aa7b8" : T.bandera;
        c.fill();
      }
      c.restore();
      c.globalAlpha = 0.5;
      for (const q of [0.4, 0.26]) {
        c.beginPath();
        c.arc(p[0], y, q, 0, TAU);
        c.strokeStyle = "#39424f";
        c.lineWidth = 0.02;
        c.stroke();
      }
      c.globalAlpha = 1;
      el(c, p[0], y, 0.075, 0.075, "#39424f");
      el(c, p[0], p[1] - 0.03, 0.05, 0.05, v ? "#ff4d5e" : M.sopla(o, k + 170) ? "#ffd166" : "#3ddc77");
    }
    const giros = {};
    V.piezas = function (k, t, m, bolas) {
      const L = [];
      for (const o of (m && m.o) || []) L.push({ s: o.p === "barro" ? -1e9 : proy(o.x, o.y, alto(o.x, o.y))[1] + 0.05, f: c => V.obstaculo(c, o, t) });
      for (const o of H.cosas) {
        if (o.t === "molino") {
          L.push(edificio(o, k, t, bolas));
          continue;
        }
        if (o.t === "viento") {
          if (o.piel === "ventilador" && o.x != null) L.push({ s: proy(o.x, o.y, 0)[1], f: c => ventilador(c, o, k, t) });
          continue;
        }
        if (o.t === "adorno") {
          const p = proy(o.x, o.y, alto(o.x, o.y));
          L.push({ s: p[1], f: c => (c.save(), c.translate(p[0], p[1]), PIEL[o.piel](c, 0, t), c.restore()) });
          continue;
        }
        if (o.t === "poste") {
          const z = alto(o.x, o.y),
            p = proy(o.x, o.y, z);
          L.push({ s: p[1] + 0.02, f: c => poste(c, o, p, t) });
          continue;
        }
        if (o.t === "tope") {
          const p = proy(o.x, o.y, alto(o.x, o.y)),
            g = golpes[o.i] ? Math.max(0, 1 - (t - golpes[o.i]) * 4) : 0,
            R = o.r * (1 + g * 0.18);
          L.push({
            s: p[1],
            f: c => {
              brillo(c, p[0], p[1], o.r * 2.4, ["#ff5fc4", "#5fe6ff", "#ffe14d", "#8dff9a"][o.i % 4], 0.35 + g * 0.6);
              const q = ["#ff3fae", "#2fc4ec", "#ffc21a", "#4fd66a"][o.i % 4];
              el(c, p[0], p[1], R * 1.08, R * 0.98, osc(q, 0.45));
              el(c, p[0], p[1] - 0.12, R * 1.08, R * 0.98, osc(q, 0.15));
              el(c, p[0], p[1] - 0.12, R * 0.84, R * 0.76, "#fff");
              el(c, p[0], p[1] - 0.12, R * 0.66, R * 0.58, g > 0.2 ? "#fff" : q);
              c.save();
              c.translate(p[0], p[1] - 0.12);
              estrella(c, R * 0.4);
              c.restore();
            }
          });
          continue;
        }
        if (o.t === "puerta") {
          const on = m && m.b[o.id],
            a = proy(o.a[0], o.a[1], 0),
            b = proy(o.b[0], o.b[1], 0);
          if (!on)
            L.push({
              s: Math.max(a[1], b[1]),
              f: c => {
                for (let i = 0; i < 4; i++) {
                  const h = 0.05 + i * 0.075 + Math.sin(t * 6 + i) * 0.008;
                  c.globalAlpha = 0.3;
                  lin(
                    c,
                    [
                      [a[0], a[1] - h],
                      [b[0], b[1] - h]
                    ],
                    "#ff5f6d",
                    0.13
                  );
                  c.globalAlpha = 1;
                  lin(
                    c,
                    [
                      [a[0], a[1] - h],
                      [b[0], b[1] - h]
                    ],
                    "#ffd6da",
                    0.035
                  );
                }
              }
            });
          continue;
        }
        if (o.t === "iman" && o.piel === "planeta") {
          const p = proy(o.x, o.y, 0);
          L.push({
            s: p[1],
            f: c => {
              brillo(c, p[0], p[1], 1.2, "#ffb86b", 0.5);
              el(c, p[0], p[1], 0.62, 0.62, "#e77f4f");
              c.save();
              c.beginPath();
              c.arc(p[0], p[1], 0.62, 0, TAU);
              c.clip();
              for (let i = -2; i < 3; i++) {
                c.fillStyle = i % 2 ? "#f7b985" : "#d86a48";
                c.fillRect(p[0] - 1, p[1] + i * 0.24 + Math.sin(t + i) * 0.03, 2, 0.12);
              }
              el(c, p[0] + 0.35, p[1] + 0.35, 0.7, 0.7, "#3a144055");
              c.restore();
            }
          });
          continue;
        }
        if (o.t === "salto" && M.prendida(o, k)) {
          const p = proy(o.x, o.y, alto(o.x, o.y));
          L.push({
            s: p[1] + 0.01,
            f: c => {
              for (let i = 0; i < 9; i++) {
                const q = (t * 1.7 + i / 9) % 1;
                c.globalAlpha = (1 - q) * 0.75;
                el(
                  c,
                  p[0] + Math.sin(i * 5 + t * 3) * 0.16 * q,
                  p[1] - q * 1.1,
                  0.12 + q * 0.16,
                  0.12 + q * 0.14,
                  i % 2 ? "#e8fbff" : "#a6ecff"
                );
              }
              c.globalAlpha = 1;
            }
          });
          continue;
        }
        if (o.t === "riel" && o.piel === "tubo" && o.pts[1][2] >= 0) {
          const P = o.pts.slice(1, -1).map(p => proy(p[0], p[1], p[2])),
            s = o.pts[o.pts.length - 1],
            e = o.pts[0],
            pe = proy(e[0], e[1], e[2] + 0.35),
            ps = proy(s[0], s[1], s[2] + 0.12),
            k2 = colTubo(o);
          L.push({
            s: 1e6,
            f: c => {
              const Q = [pe, ...P, ps];
              c.globalAlpha = 0.28;
              lin(
                c,
                Q.map(p => [p[0] + 0.2, p[1] + 0.3]),
                "#000",
                0.42
              );
              c.globalAlpha = 0.86;
              lin(c, Q, osc(k2[0], 0.25), 0.5);
              lin(c, Q, k2[0], 0.42);
              c.globalAlpha = 0.6;
              lin(
                c,
                Q.map(p => [p[0] - 0.08, p[1] - 0.06]),
                k2[1],
                0.09
              );
              c.globalAlpha = 1;
            }
          });
          continue;
        }
        if (o.piel === "canon") {
          const p = proy(o.x + o.sx * 0.55, o.y + o.sy * 0.55, o.pts[0][2]),
            u = vec(o.sx, o.sy),
            g = Math.max(0, 1 - (t - (golpes[o.i] || -9)) * 3);
          L.push({
            s: p[1] + 0.2,
            f: c => {
              c.save();
              c.translate(p[0], p[1] - 0.16);
              c.rotate(Math.atan2(u[1], u[0]));
              c.translate(-g * 0.2, 0);
              el(c, 0.1, 0.2, 0.75, 0.24, "#0003");
              caj(c, -0.42, -0.24, 1.2, 0.48, 0.2, "#3d4350");
              caj(c, 0.66, -0.29, 0.2, 0.58, 0.06, "#565e6e");
              caj(c, -0.1, -0.26, 0.1, 0.52, 0.03, "#f2c14e");
              c.globalAlpha = 0.35;
              caj(c, -0.34, -0.18, 1, 0.1, 0.05, "#fff");
              c.restore();
              for (const s of [-1, 1]) {
                el(c, p[0] - u[1] * 0.3 * s, p[1] + 0.02 + u[0] * 0.3 * s, 0.17, 0.17, "#7b4a26");
                el(c, p[0] - u[1] * 0.3 * s, p[1] + 0.02 + u[0] * 0.3 * s, 0.07, 0.07, "#f2c14e");
              }
            }
          });
          continue;
        }
        if (o.piel === "teleferico") {
          const a = proy(o.x, o.y, o.pts[1][2] + 0.5),
            b = proy(o.sal.x, o.sal.y, o.pts[2][2] + 0.4),
            b2 = bolas.find(x => x.r === o.i),
            q = b2 ? Math.min(1, b2.s / o.total) : 0.02 + 0.02 * Math.sin(t);
          L.push({
            s: 1e6,
            f: c => {
              lin(c, [proy(o.x, o.y + 0.5, 0), [a[0], a[1]]], "#8a5a33", 0.09);
              lin(c, [proy(o.sal.x, o.sal.y - 0.3, 1.5), [b[0], b[1]]], "#8a5a33", 0.09);
              lin(c, [a, b], "#39465a", 0.035);
              const x = a[0] + (b[0] - a[0]) * q,
                y = a[1] + (b[1] - a[1]) * q;
              lin(
                c,
                [
                  [x, y],
                  [x, y + 0.22]
                ],
                "#39465a",
                0.04
              );
              caj(c, x - 0.26, y + 0.2, 0.52, 0.4, 0.1, "#ef4b5a");
              caj(c, x - 0.18, y + 0.27, 0.36, 0.17, 0.04, "#d7f3ff");
            }
          });
          continue;
        }
        if (!M.esMovil(o)) continue;
        /* piezas móviles: el motor dice dónde están */
        const q = M.movil(o, k),
          on = q.on,
          x = q.x,
          y = q.y,
          z = o.z != null ? o.z : alto(x, y),
          p = proy(x, y, z);
        if (o.t === "barra") {
          const u = [q.ux, q.uy],
            a = proy(x - u[0] * o.L, y - u[1] * o.L, z),
            b = proy(x + u[0] * o.L, y + u[1] * o.L, z),
            R = o.rr;
          L.push({ s: p[1] + 0.3, f: c => barra(c, o, a, b, p, R, k) });
        } else if (o.piel === "laser") {
          const a = proy(x - o.L, y, z),
            b = proy(x + o.L, y, z),
            f = (k + (o.fase || 0) * o.P) / o.P,
            u = f - Math.floor(f),
            pronto = !on && u > 0.86;
          L.push({
            s: Math.max(a[1], b[1]),
            f: c => {
              for (const w of [a, b]) {
                caj(c, w[0] - 0.12, w[1] - 0.34, 0.24, 0.36, 0.06, "#4a5390");
                el(c, w[0], w[1] - 0.22, 0.07, 0.07, on ? "#ff4d5e" : pronto ? "#ffd166" : "#3ddc77");
              }
              if (on || pronto) {
                c.globalAlpha = on ? 0.4 : 0.15;
                lin(
                  c,
                  [
                    [a[0], a[1] - 0.2],
                    [b[0], b[1] - 0.2]
                  ],
                  "#ff3b57",
                  0.2 + Math.sin(t * 30) * 0.02
                );
                c.globalAlpha = on ? 1 : 0.3;
                lin(
                  c,
                  [
                    [a[0], a[1] - 0.2],
                    [b[0], b[1] - 0.2]
                  ],
                  "#fff",
                  0.045
                );
                c.globalAlpha = 1;
              }
            }
          });
        } else {
          /* lo que asoma sube y baja suave; `a` es cuánto ha salido */
          let a = 1;
          if (o.t === "asoma") {
            const f = (k + (o.fase || 0) * o.P) / o.P,
              u = f - Math.floor(f),
              s = 0.05;
            a =
              u < (o.abre || 0.5)
                ? Math.min(1, u / s) * Math.min(1, (((o.abre || 0.5) - u) / s) * 0.6 + 0.4)
                : u > 0.95
                  ? (u - 0.95) * 4
                  : 0;
          }
          const izq = vec(q.vx, q.vy)[0] < -0.01;
          L.push({
            s: p[1],
            f: c => {
              c.save();
              c.translate(p[0], p[1]);
              if (izq && o.t === "vaiven") c.scale(-1, 1);
              (PIEL[o.piel] || PIEL.barril)(c, o.rr, t + o.i, a);
              c.restore();
            }
          });
        }
      }
      for (const d of V.deco()) if (d.n === "rueda") L.push({ s: d.v < medio ? -1e6 : 1e5, f: c => rueda(c, d, t) });
      /* la bandera: se hace a un lado (se aclara) cuando hay una bola llegando */
      const h = proy(H.hoyo[0], H.hoyo[1], H.hz),
        cerca = bolas.some(b => b.en && !b.d && Math.hypot(b.x - H.hoyo[0], b.y - H.hoyo[1]) < 0.75);
      L.push({
        s: h[1] - 0.02,
        f: c => {
          c.globalAlpha = cerca ? 0.35 : 1;
          const y = h[1] - (cerca ? 0.25 : 0);
          c.globalAlpha *= 1;
          lin(
            c,
            [
              [h[0], y],
              [h[0], y - 1.15]
            ],
            "#f4f4f4",
            0.055
          );
          lin(
            c,
            [
              [h[0] + 0.015, y],
              [h[0] + 0.015, y - 1.15]
            ],
            "#0003",
            0.018
          );
          c.beginPath();
          c.moveTo(h[0], y - 1.14);
          for (let i = 0; i <= 8; i++) c.lineTo(h[0] + i * 0.075, y - 1.12 + i * 0.018 + (Math.sin(t * 5 - i * 0.8) * 0.025 * i) / 4);
          for (let i = 8; i >= 0; i--) c.lineTo(h[0] + i * 0.075, y - 0.76 - i * 0.022 + (Math.sin(t * 5 - i * 0.8) * 0.025 * i) / 4);
          c.closePath();
          c.fillStyle = T.bandera;
          c.fill();
          c.fillStyle = "#fff";
          c.font = "bold 0.24px system-ui,sans-serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(String(V.numero || H.idx + 1), h[0] + 0.24, y - 0.93);
          c.globalAlpha = 1;
        }
      });
      return L;
    };
    const golpes = {};
    V.golpe = (i, t) => {
      golpes[i] = t;
    }; // para que el tope «salte» al tocarlo

    function barra(c, o, a, b, p, R, k) {
      const s = 0.16,
        A = [a[0], a[1] - s],
        B = [b[0], b[1] - s],
        O = [p[0], p[1] - s];
      c.globalAlpha = 0.28;
      lin(
        c,
        [a, b].map(q => [q[0] + 0.1, q[1] + 0.08]),
        "#000",
        R * 2.2
      );
      c.globalAlpha = 1;
      if (o.piel === "tronco") {
        lin(c, [A, B], "#6b4123", R * 2.5);
        lin(c, [A, B], "#a06a3a", R * 1.9);
        lin(
          c,
          [
            [A[0], A[1] - 0.04],
            [B[0], B[1] - 0.04]
          ],
          "#c08a55",
          R * 0.5
        );
        for (const q of [A, B]) {
          el(c, q[0], q[1], R * 1.35, R * 1.3, "#7d4f2a");
          el(c, q[0], q[1], R * 0.95, R * 0.9, "#e2b880");
        }
      } else if (o.piel === "cola") {
        const n = 7;
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1),
            q = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u];
          el(c, q[0], q[1], R * 1.35, R * 1.3, i % 2 ? "#4c9a5b" : "#5fb36d");
          el(c, q[0] - 0.03, q[1] - 0.05, R * 0.6, R * 0.4, "#93d99b");
        }
      } else {
        for (const [q, w] of [
          ["#8fd0ee", R * 2.4],
          ["#e8f8ff", R * 1.6]
        ])
          lin(c, [A, B], q, w);
        for (const e of [A, B]) {
          c.save();
          c.translate(e[0], e[1]);
          c.rotate(k / 60);
          for (let i = 0; i < 3; i++) {
            c.rotate(TAU / 6);
            lin(
              c,
              [
                [-R * 1.6, 0],
                [R * 1.6, 0]
              ],
              "#fff",
              0.05
            );
          }
          c.restore();
        }
      }
      el(c, O[0], O[1] + 0.05, 0.2, 0.18, "#3a3f4d");
      el(c, O[0], O[1] - 0.02, 0.2, 0.18, "#7c8596");
      el(c, O[0] - 0.05, O[1] - 0.06, 0.07, 0.05, "#fff9");
    }
    function poste(c, o, p, t) {
      el(c, p[0] + 0.08, p[1] + 0.05, o.r * 1.2, o.r * 0.8, "#0003");
      if (o.piel === "mastil") {
        caj(c, p[0] - o.r, p[1] - 0.05, o.r * 2, o.r * 0.9 + 0.05, o.r * 0.5, "#5a3820");
        el(c, p[0], p[1] - 0.04, o.r, o.r * 0.8, "#a0703f");
        lin(
          c,
          [
            [p[0], p[1] - 0.05],
            [p[0], p[1] - 1.5]
          ],
          "#7b5330",
          o.r * 0.9
        );
        lin(
          c,
          [
            [p[0] - o.r * 0.22, p[1] - 0.05],
            [p[0] - o.r * 0.22, p[1] - 1.5]
          ],
          "#a87b4b",
          0.05
        );
        lin(
          c,
          [
            [p[0] - 0.6, p[1] - 1.25],
            [p[0] + 0.6, p[1] - 1.25]
          ],
          "#5a3820",
          0.08
        );
        c.globalAlpha = 0.72;
        const w = Math.sin(t * 1.4) * 0.05;
        c.beginPath();
        c.moveTo(p[0] - 0.55, p[1] - 1.22);
        c.lineTo(p[0] + 0.55, p[1] - 1.22);
        c.quadraticCurveTo(p[0] + 0.62 + w, p[1] - 0.95, p[0] + 0.5, p[1] - 0.72);
        c.quadraticCurveTo(p[0], p[1] - 0.6 + w, p[0] - 0.5, p[1] - 0.72);
        c.closePath();
        c.fillStyle = "#fbf4e4";
        c.fill();
        c.globalAlpha = 1;
      } else if (o.piel === "boton") {
        el(c, p[0], p[1], o.r, o.r * 0.9, "#1f2836");
        el(c, p[0], p[1] - 0.1, o.r, o.r * 0.9, "#3a475c");
        el(c, p[0] - 0.05, p[1] - 0.14, o.r * 0.5, o.r * 0.3, "#8494ad");
      } else if (o.piel === "carrusel") {
        const n = 8;
        caj(c, p[0] - 0.3, p[1] - 0.8, 0.6, 0.9, 0.1, "#7a4fd0");
        for (let i = 0; i < 3; i++)
          lin(
            c,
            [
              [p[0] - 0.2 + i * 0.2, p[1] - 0.75],
              [p[0] - 0.2 + i * 0.2, p[1] + 0.05]
            ],
            "#ffe14d",
            0.03
          );
        for (let i = 0; i < n; i++) {
          const a = -0.8 + (i * 1.6) / n,
            b = a + 1.6 / n;
          pol(
            c,
            [
              [p[0] + a, p[1] - 0.75],
              [p[0], p[1] - 1.35],
              [p[0] + b, p[1] - 0.75]
            ],
            i % 2 ? "#fff" : "#ff5fc4"
          );
          el(c, p[0] + (a + b) / 2, p[1] - 0.73, 0.05, 0.05, (i + Math.floor(t * 4)) % 2 ? "#ffe14d" : "#fff");
        }
        el(c, p[0], p[1] - 1.38, 0.07, 0.07, "#ffe14d");
      } else {
        c.save();
        c.translate(p[0], p[1] + 0.12);
        c.scale(o.r / 0.36, o.r / 0.36);
        DECO.roca[2](c, M.rng(3), H.campo);
        c.restore();
      }
    }
    /* El molino y el rex: un edificio con túnel. Se aclara cuando hay una bola adentro o detrás. */
    function edificio(o, k, t, bolas) {
      const w = o.w / 2 + 0.05,
        d = (o.d || 1.3) / 2,
        z = alto(o.x, o.y),
        nx = -o.uy,
        ny = o.ux,
        tn = (o.tunel || 0.72) / 2,
        A = 1.15;
      const e = (a, b, h) => proy(o.x + o.ux * a + nx * b, o.y + o.uy * a + ny * b, z + h),
        cen = proy(o.x, o.y, z);
      const tapa = bolas.some(b => {
        if (!b.en || b.d) return false;
        const p = proy(b.x, b.y, b.z);
        return (
          Math.abs(p[0] - cen[0]) < 1.5 &&
          p[1] > cen[1] - 1.75 &&
          p[1] < cen[1] + 0.75 &&
          Math.abs((b.x - o.x) * o.ux + (b.y - o.y) * o.uy) < d + 0.9
        );
      });
      const cerrado = M.movil(o, k).on,
        giraA = (k / o.P) * TAU,
        rex = o.piel === "rex";
      return {
        s: cen[1] + 0.7,
        f: c => {
          /* la compuerta que tapan las aspas (o los dientes del rex): se ve siempre, aunque el edificio esté claro */
          const g0 = proy(o.gx + nx * tn, o.gy + ny * tn, z),
            g1 = proy(o.gx - nx * tn, o.gy - ny * tn, z);
          c.globalAlpha = tapa ? 0.4 : 1;
          const cuerpo = rex ? "#5fae5b" : "#f6ead2",
            techo = rex ? "#4c9449" : "#d9534a";
          const caras = [
            [
              [-d, -w],
              [-d, w]
            ],
            [
              [-d, w],
              [d, w]
            ],
            [
              [d, w],
              [d, -w]
            ],
            [
              [d, -w],
              [-d, -w]
            ]
          ];
          for (const [a, b] of caras) {
            const p = e(a[0], a[1], 0),
              q = e(b[0], b[1], 0),
              P = e(a[0], a[1], A),
              Q = e(b[0], b[1], A);
            const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
              n = vec(o.ux * m[0] + nx * m[1], o.uy * m[0] + ny * m[1]);
            if (n[1] <= 0.01) continue;
            pol(c, [P, Q, q, p], osc(cuerpo, 0.08));
            if (Math.abs(a[0] - b[0]) < 0.01) {
              const u = e(a[0], -tn, 0),
                v = e(a[0], tn, 0),
                U = e(a[0], -tn, 0.6),
                W = e(a[0], tn, 0.6);
              c.beginPath();
              c.moveTo(u[0], u[1]);
              c.lineTo(U[0], U[1]);
              c.quadraticCurveTo((U[0] + W[0]) / 2, U[1] - 0.22, W[0], W[1]);
              c.lineTo(v[0], v[1]);
              c.closePath();
              c.fillStyle = rex ? "#7c1f2b" : "#3b2a22";
              c.fill();
            }
          }
          const top = [e(-d, -w, A), e(-d, w, A), e(d, w, A), e(d, -w, A)];
          pol(c, top, techo);
          c.strokeStyle = osc(techo, 0.25);
          c.lineWidth = 0.05;
          c.stroke();
          const mt = e(0, 0, A),
            cu = [mt[0], mt[1] - 0.55];
          for (let i = 0; i < 4; i++) {
            const a = top[i],
              b = top[(i + 1) % 4];
            pol(c, [a, b, cu], [osc(techo, 0.12), cla(techo, 0.12), techo, osc(techo, 0.22)][i]);
          }
          if (rex) {
            const ab = cerrado ? 0 : 0.3;
            c.save();
            c.translate(cu[0], cu[1] + 0.35);
            el(c, 0, 0, 0.95, 0.55, "#6cc067");
            el(c, 0.1, -0.12, 0.7, 0.3, "#8ad984");
            for (const s of [-1, 1]) {
              el(c, s * 0.42, -0.42, 0.22, 0.22, "#6cc067");
              el(c, s * 0.42, -0.42, 0.15, 0.15, "#fff7c2");
              el(c, s * 0.4, -0.4, 0.06, 0.11, "#1a1a1a");
              lin(
                c,
                [
                  [s * 0.22, -0.52],
                  [s * 0.6, -0.62]
                ],
                "#3c7a3a",
                0.08
              );
              el(c, s * 0.16, -0.05, 0.06, 0.05, "#3c7a3a");
            }
            el(c, 0, 0.32, 0.72, 0.1 + ab, "#7c1f2b");
            for (let i = 0; i < 7; i++) {
              const x = -0.6 + i * 0.2;
              pol(
                c,
                [
                  [x - 0.08, 0.24 - ab * 0.4],
                  [x + 0.08, 0.24 - ab * 0.4],
                  [x, 0.42 - ab * 0.3]
                ],
                "#fff"
              );
              pol(
                c,
                [
                  [x - 0.02, 0.42 + ab * 0.8],
                  [x + 0.14, 0.42 + ab * 0.8],
                  [x + 0.06, 0.28 + ab * 0.6]
                ],
                "#fff"
              );
            }
            c.restore();
          } else {
            const h = [cu[0], cu[1] + 0.3];
            c.save();
            c.translate(h[0], h[1]);
            c.rotate(giraA);
            for (let i = 0; i < 4; i++) {
              c.rotate(TAU / 4);
              lin(
                c,
                [
                  [0, 0],
                  [0, -1.25]
                ],
                "#7a4e2a",
                0.07
              );
              c.fillStyle = "#fffaf0";
              c.fillRect(0.03, -1.22, 0.26, 0.9);
              c.strokeStyle = "#c9a36a";
              c.lineWidth = 0.025;
              c.strokeRect(0.03, -1.22, 0.26, 0.9);
              for (let j = 1; j < 5; j++)
                lin(
                  c,
                  [
                    [0.03, -1.22 + j * 0.18],
                    [0.29, -1.22 + j * 0.18]
                  ],
                  "#c9a36a",
                  0.022
                );
            }
            el(c, 0, 0, 0.13, 0.13, "#7a4e2a");
            el(c, -0.03, -0.03, 0.05, 0.05, "#d8a870");
            c.restore();
          }
          c.globalAlpha = 1;
          if (cerrado) {
            const C1 = rex ? "#fff" : "#8a5a33";
            c.globalAlpha = 0.95;
            pol(c, [[g0[0], g0[1] - 0.3], [g1[0], g1[1] - 0.3], g1, g0], C1);
            lin(
              c,
              [
                [g0[0], g0[1] - 0.3],
                [g1[0], g1[1] - 0.3]
              ],
              "#ff4d4d",
              0.06
            );
            lin(c, [g0, g1], "#0005", 0.04);
            c.globalAlpha = 1;
          }
          for (const q of [g0, g1]) {
            el(c, q[0], q[1] - 0.36, 0.075, 0.075, "#222");
            el(c, q[0], q[1] - 0.36, 0.05, 0.05, cerrado ? "#ff4d4d" : "#4dff88");
          }
        }
      };
    }
    function rueda(c, d, t) {
      c.save();
      c.translate(d.u, d.v);
      brillo(c, 0, -2, 2.4, "#b06bff", 0.25);
      lin(
        c,
        [
          [-0.75, 0],
          [0, -2],
          [0.75, 0]
        ],
        "#6b56c9",
        0.12
      );
      c.save();
      c.translate(0, -2);
      c.rotate(t * 0.25);
      for (const q of [1.5, 1.32]) {
        c.beginPath();
        c.arc(0, 0, q, 0, TAU);
        c.strokeStyle = "#8f7bff";
        c.lineWidth = 0.05;
        c.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        lin(
          c,
          [
            [0, 0],
            [Math.cos(a) * 1.4, Math.sin(a) * 1.4]
          ],
          "#5b46b8",
          0.04
        );
      }
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU;
        el(c, Math.cos(a) * 1.41, Math.sin(a) * 1.41, 0.04, 0.04, (i + Math.floor(t * 5)) % 3 ? "#ffe14d" : "#fff");
      }
      c.restore();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + t * 0.25,
          x = Math.cos(a) * 1.45,
          y = -2 + Math.sin(a) * 1.45,
          k = ["#ff5fc4", "#5fe6ff", "#ffe14d", "#8dff9a"][i % 4];
        c.beginPath();
        c.arc(x, y + 0.12, 0.2, 0, Math.PI);
        c.closePath();
        c.fillStyle = k;
        c.fill();
        pol(
          c,
          [
            [x - 0.22, y + 0.02],
            [x, y - 0.14],
            [x + 0.22, y + 0.02]
          ],
          osc(k, 0.2)
        );
      }
      el(c, 0, -2, 0.12, 0.12, "#ffe14d");
      c.restore();
    }
    return V;
  }

  /* ---------- la bola ----------
     Esfera con brillo; los lunares giran con la orientación (`m`, matriz de
     3×3), que es lo que hace que se la vea rodar. */
  const PIELES = [
    { n: "Clásica", m: null },
    { n: "Lunares", m: "lunar" },
    { n: "Rayada", m: "raya" },
    { n: "Sandía", m: "sandia" },
    { n: "Ojito", m: "ojo" },
    { n: "Fútbol", m: "futbol" },
    { n: "Galaxia", m: "galaxia" },
    { n: "Pizza", m: "pizza" }
  ];
  const PUNTOS = {
    clasico: [],
    cubo: [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1]
    ]
  };
  {
    const g = Math.PI * (3 - Math.sqrt(5));
    PUNTOS.doce = Array.from({ length: 12 }, (_, i) => {
      const y = 1 - (i + 0.5) / 6,
        q = Math.sqrt(1 - y * y);
      return [Math.cos(g * i) * q, y, Math.sin(g * i) * q];
    });
  }
  function bola(c, x, y, R, col, piel, m) {
    const P = PIELES[piel] || PIELES[0],
      base =
        P.m === "sandia"
          ? "#2f9e44"
          : P.m === "galaxia"
            ? "#2b1c6b"
            : P.m === "ojo" || P.m === "futbol"
              ? "#ffffff"
              : P.m === "pizza"
                ? "#ffcf5c"
                : P.m
                  ? "#ffffff"
                  : col;
    el(c, x, y, R * 1.13, R * 1.13, "#00000066");
    el(c, x, y, R, R, base);
    c.save();
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.clip();
    const pinta = (L, q, k) => {
      for (const v of L) {
        const a = m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
          b = m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
          z = m[6] * v[0] + m[7] * v[1] + m[8] * v[2];
        if (z < 0.05) continue;
        c.save();
        c.translate(x + a * R, y + b * R);
        c.rotate(Math.atan2(b, a));
        el(c, 0, 0, R * q * Math.max(0.2, z), R * q, k);
        c.restore();
      }
    };
    if (!P.m) pinta(PUNTOS.doce, 0.13, osc(col, 0.16));
    else if (P.m === "lunar") pinta(PUNTOS.doce, 0.27, col);
    else if (P.m === "raya") {
      const n = [];
      for (let i = 0; i < 26; i++) n.push([Math.cos((i / 26) * TAU), 0, Math.sin((i / 26) * TAU)]);
      pinta(n, 0.32, col);
    } else if (P.m === "sandia") {
      for (let j = 0; j < 4; j++) {
        const n = [];
        for (let i = 0; i < 15; i++) {
          const a = (i / 14) * Math.PI - Math.PI / 2,
            b = (j / 4) * TAU;
          n.push([Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]);
        }
        pinta(n, 0.13, "#14642c");
      }
    } else if (P.m === "ojo") {
      pinta([[0, 0, 1]], 0.62, col);
      pinta([[0, 0, 1]], 0.34, "#111");
      pinta([[0.16, 0.2, 0.96]], 0.12, "#fff");
    } else if (P.m === "futbol") pinta(PUNTOS.doce, 0.3, "#20242e");
    else if (P.m === "galaxia") {
      pinta(PUNTOS.doce, 0.36, "#7a3fd0");
      pinta(PUNTOS.cubo, 0.12, "#fff");
    } else if (P.m === "pizza") {
      pinta(PUNTOS.doce, 0.28, "#d8412f");
      pinta(PUNTOS.cubo, 0.12, "#3f9a3f");
    }
    el(c, x + R * 0.35, y + R * 0.45, R * 1.02, R * 0.95, "#00000000");
    const g = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R * 1.05);
    g.addColorStop(0, "#ffffffb0");
    g.addColorStop(0.35, "#ffffff10");
    g.addColorStop(0.75, "#00000018");
    g.addColorStop(1, "#00000070");
    c.fillStyle = g;
    c.fillRect(x - R, y - R, 2 * R, 2 * R);
    c.restore();
    if (P.m && P.m !== "lunar" && P.m !== "raya") {
      c.beginPath();
      c.arc(x, y, R * 1.12, 0, TAU);
      c.strokeStyle = col;
      c.lineWidth = R * 0.26;
      c.stroke();
    } // aro con el color del jugador
  }
  /* ---------- los poderes ----------
     Una ficha redonda de color con su dibujo en blanco. Sirve en la pista y en los botones de abajo. */
  const PODER = {
    iman: ["#ff4d5e", "#a81f35"],
    fantasma: ["#a78bff", "#5b3fc0"],
    salto: ["#4fcf5f", "#1f7f3a"],
    burbuja: ["#ff9138", "#b9500f"],
    tiempo: ["#2fc4e8", "#11718f"],
    cohete: ["#ff5fb8", "#a32273"],
    /* trampas: rombo oscuro con borde de color */
    gigante: ["#ff6b5e", "#2a1f3d"],
    chica: ["#ffd23f", "#2a1f3d"],
    ciego: ["#c792ff", "#2a1f3d"],
    mareo: ["#7dff7a", "#2a1f3d"],
    jabon: ["#7fe3ff", "#2a1f3d"],
    niebla: ["#c9d6e6", "#2a1f3d"],
    muro: ["#ff9a5c", "#2a1f3d"],
    tope: ["#ff4f7a", "#2a1f3d"],
    barro: ["#c48a55", "#2a1f3d"]
  };
  function trampa(c, tipo, k) {
    c.save();
    c.rotate(Math.PI / 4);
    caj(c, -0.8, -0.8, 1.6, 1.6, 0.3, "#10141f");
    caj(c, -0.76, -0.76, 1.52, 1.52, 0.27, k[0]);
    caj(c, -0.62, -0.62, 1.24, 1.24, 0.18, k[1]);
    c.restore();
    c.fillStyle = c.strokeStyle = k[0];
    c.lineCap = c.lineJoin = "round";
    c.lineWidth = 0.13;
    c.beginPath();
    if (tipo === "gigante") {
      el(c, 0, 0, 0.46, 0.46, k[0]);
      el(c, -0.15, -0.17, 0.12, 0.1, "#fff");
    } else if (tipo === "chica") {
      el(c, 0, 0, 0.13, 0.13, k[0]);
      for (let i = 0; i < 4; i++) {
        // flechas que aprietan hacia el centro
        c.rotate(TAU / 4);
        c.moveTo(-0.13, -0.5);
        c.lineTo(0, -0.33);
        c.lineTo(0.13, -0.5);
      }
      c.stroke();
    } else if (tipo === "ciego") {
      c.moveTo(-0.48, 0);
      c.quadraticCurveTo(0, -0.5, 0.48, 0);
      c.quadraticCurveTo(0, 0.5, -0.48, 0);
      c.moveTo(-0.38, 0.4);
      c.lineTo(0.38, -0.4);
      c.stroke();
      el(c, 0, 0, 0.13, 0.13, k[0]);
    } else if (tipo === "mareo") {
      for (let i = 0; i <= 40; i++) {
        const w = i * 0.36,
          q = 0.04 + i * 0.0115;
        c.lineTo(Math.cos(w) * q, Math.sin(w) * q);
      }
      c.stroke();
    } else if (tipo === "jabon") {
      caj(c, -0.42, 0, 0.84, 0.36, 0.14, k[0]);
      el(c, -0.2, -0.22, 0.14, 0.14, "#fff");
      el(c, 0.12, -0.3, 0.19, 0.19, k[0]);
      el(c, 0.36, -0.12, 0.09, 0.09, "#fff");
    } else if (tipo === "niebla") {
      for (const [x, y, l] of [
        [-0.3, -0.26, 0.5],
        [-0.46, 0, 0.92],
        [-0.24, 0.26, 0.56]
      ]) {
        c.moveTo(x, y);
        c.lineTo(x + l, y);
      }
      c.stroke();
    } else if (tipo === "muro") {
      for (const [x, y, w] of [
        [-0.42, -0.36, 0.38],
        [0.02, -0.36, 0.4],
        [-0.42, -0.1, 0.2],
        [-0.18, -0.1, 0.38],
        [0.24, -0.1, 0.18],
        [-0.42, 0.16, 0.38],
        [0.02, 0.16, 0.4]
      ])
        caj(c, x, y, w, 0.21, 0.03, k[0]);
    } else if (tipo === "tope") {
      el(c, 0, 0, 0.44, 0.44, k[0]);
      el(c, 0, 0, 0.29, 0.29, "#fff");
      el(c, 0, 0, 0.15, 0.15, k[0]);
    } else {
      el(c, 0, 0.12, 0.5, 0.25, k[0]);
      el(c, -0.12, -0.24, 0.1, 0.14, k[0]);
      el(c, 0.18, -0.34, 0.07, 0.1, k[0]);
    }
  }
  function poder(c, x, y, R, tipo) {
    const k = PODER[tipo];
    if (!k) return;
    c.save();
    c.translate(x, y);
    c.scale(R, R);
    if (M.TRAMPAS[tipo]) {
      trampa(c, tipo, k);
      return c.restore();
    }
    el(c, 0, 0.09, 1.08, 1.08, "#10141f99");
    el(c, 0, 0, 1.06, 1.06, "#ffffff");
    el(c, 0, 0, 0.92, 0.92, k[1]);
    el(c, 0, -0.06, 0.86, 0.84, k[0]);
    c.fillStyle = c.strokeStyle = "#fff";
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    if (tipo === "iman") {
      // herradura con las puntas marcadas
      c.lineCap = "butt";
      c.lineWidth = 0.27;
      c.moveTo(-0.32, -0.46);
      c.lineTo(-0.32, 0.08);
      c.arc(0, 0.08, 0.32, Math.PI, 0, true);
      c.lineTo(0.32, -0.46);
      c.stroke();
      c.fillStyle = k[1];
      c.fillRect(-0.47, -0.3, 0.3, 0.1);
      c.fillRect(0.17, -0.3, 0.3, 0.1);
    } else if (tipo === "fantasma") {
      c.arc(0, -0.1, 0.42, Math.PI, 0);
      c.lineTo(0.42, 0.5);
      c.lineTo(0.21, 0.32);
      c.lineTo(0, 0.5);
      c.lineTo(-0.21, 0.32);
      c.lineTo(-0.42, 0.5);
      c.closePath();
      c.fill();
      el(c, -0.16, -0.1, 0.085, 0.12, k[1]);
      el(c, 0.16, -0.1, 0.085, 0.12, k[1]);
    } else if (tipo === "salto") {
      // flecha hacia arriba sobre un resorte
      c.lineWidth = 0.17;
      c.moveTo(-0.34, -0.2);
      c.lineTo(0, -0.54);
      c.lineTo(0.34, -0.2);
      c.moveTo(0, -0.5);
      c.lineTo(0, 0.08);
      c.moveTo(-0.3, 0.26);
      c.lineTo(0.3, 0.26);
      c.moveTo(-0.2, 0.52);
      c.lineTo(0.2, 0.52);
      c.stroke();
    } else if (tipo === "burbuja") {
      // salvavidas
      c.lineWidth = 0.27;
      c.arc(0, -0.03, 0.4, 0, TAU);
      c.stroke();
      c.lineCap = "butt";
      c.strokeStyle = k[1];
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(0, -0.03, 0.4, (i * TAU) / 4 + 0.52, (i * TAU) / 4 + 1.05);
        c.stroke();
      }
    } else if (tipo === "tiempo") {
      // copo de nieve: todo congelado
      c.lineWidth = 0.12;
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6 + TAU / 12,
          q = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r - 0.03];
        c.moveTo(0, -0.03);
        c.lineTo(...q(0.56, 0));
        c.moveTo(...q(0.5, 0.4));
        c.lineTo(...q(0.32, 0));
        c.lineTo(...q(0.5, -0.4));
      }
      c.stroke();
    } else {
      // cohete inclinado
      c.rotate(0.7);
      c.moveTo(0, -0.66);
      c.quadraticCurveTo(0.32, -0.3, 0.2, 0.26);
      c.lineTo(0.38, 0.5);
      c.lineTo(0, 0.36);
      c.lineTo(-0.38, 0.5);
      c.lineTo(-0.2, 0.26);
      c.quadraticCurveTo(-0.32, -0.3, 0, -0.66);
      c.fill();
      el(c, 0, -0.18, 0.11, 0.11, k[1]);
      c.beginPath();
      c.moveTo(-0.1, 0.46);
      c.lineTo(0, 0.74);
      c.lineTo(0.1, 0.46);
      c.fillStyle = "#ffe14d";
      c.fill();
    }
    c.restore();
  }
  /* Gira la orientación de la bola según lo que avanzó en la hoja. */
  function rueda3(m, dx, dy, R) {
    const l = Math.hypot(dx, dy);
    if (l < 1e-6) return m;
    const a = l / R,
      s = Math.sin(a),
      q = 1 - Math.cos(a),
      ux = (-dy / l) * -1,
      uy = (dx / l) * -1,
      co = 1 - q;
    const r = [co + ux * ux * q, ux * uy * q, uy * s * -1, ux * uy * q, co + uy * uy * q, ux * s, uy * s, -ux * s, co],
      o = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j]);
    return o;
  }
  return { crea, poder, PODER, bola, rueda3, PIELES, TEMA, pideBaldosa, C, el, pol, lin, caj, brillo, cla, osc };
});
