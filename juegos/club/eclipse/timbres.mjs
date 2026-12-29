// Las señales melódicas usan la tónica del mapa. Grave descendente = amenaza.
// Los motivos de los poderes se distinguen también en mono.
export function efectosDeJuego(evento, h, tono, aire, nota, base, peso) {
  const arpegio = (ns, dt = 0.068, vol = 0.09, tipo = 'cristal', dur = 0.27) => {
    ns.forEach((n, i) => nota(tipo, base + n, dur, vol, i * dt, i % 2 ? 0.21 : -0.21));
  };
  const impacto = (freq = 155, v = 0.15, t = 0) => {
    tono(freq, 0.27, v, 'bajo', t, freq * 0.39);
    aire(t, 0.15, 1250, 180, 0.17);
  };
  switch (evento) {
    case 'reflejo':
      aire(0, 0.19, 3000, 330, 0.08);
      tono(122, 0.26, 0.11, 'bajo', 0, 53);
      arpegio([19, 24], 0.045, 0.1, 'cristal', 0.32);
      break;
    case 'sello':
      arpegio([24, 19, 15, 12], 0.13, 0.09, 'cristal', 0.59);
      tono(92, 0.62, 0.094, 'bajo', 0, 46);
      break;
    case 'alarma':
      tono(664, 0.124, 0.074, 'pulso', 0, 585);
      tono(494, 0.21, 0.094, 'cuerda', 0.115, 406);
      break;
    case 'guardian':
      impacto(173, 0.19);
      impacto(128, 0.17, 0.27);
      tono(185, 1.05, 0.114, 'pulso', 0, 73);
      tono(277, 0.86, 0.095, 'cuerda', 0.04, 110);
      aire(0, 0.7, 1800, 126, 0.3);
      break;
    case 'mini':
      impacto(180);
      tono(330, 0.49, 0.138, 'cuerda', 0.05, 110);
      break;
    case 'amenaza':
      aire(0, 0.48, 2800, 210, 0.2);
      arpegio([24, 19, 15, 12, 7], 0.092, 0.112, 'pulso', 0.22);
      impacto(132, 0.14, 0.4);
      break;
    case 'asedio':
      for (let i = 0; i < 3; i++) impacto(154 - i * 12, 0.13, i * 0.22);
      tono(195, 0.9, 0.088, 'pulso', 0, 130);
      break;
    case 'enemigo':
      aire(0, 0.19, 1840 / peso, 360, 0.12);
      tono(300 / peso, 0.2, 0.052, 'cuerda', 0, 105 / peso);
      break;
    case 'impacto':
      tono(200, 0.12, 0.1, 'bajo', 0, 53);
      aire(0, 0.07, 3900, 500, 0.17);
      tono(1010, 0.085, 0.04, 'cristal', 0.015, 460);
      break;
    case 'herida':
      aire(0, 0.08, 2700, 180, 0.28);
      tono(112, 0.32, 0.155, 'bajo', 0.082, 44);
      impacto(224, 0.19);
      tono(360, 0.18, 0.093, 'pulso', 0, 81);
      break;
    case 'bloqueo':
      tono(606, 0.2, 0.115, 'cristal', 0, 410);
      tono(1280, 0.19, 0.072, 'sine', 0.007, 1020);
      aire(0, 0.09, 5200, 1320, 0.2);
      break;
    case 'perfecta':
      aire(0, 0.14, 4500, 820, 0.24);
      arpegio([12, 24, 31], 0.042, 0.09, 'cuerda', 0.24);
      break;
    case 'racha':
      arpegio([19, 24, 31], 0.055, 0.065, 'cristal', 0.16);
      break;
    case 'rodar':
      aire(0, 0.24, h === 3 ? 1700 : 3800, 205, 0.29);
      tono(344, 0.16, 0.068, 'triangle', 0, 64);
      if (h === 3) arpegio([19, 24], 0.042, 0.062, 'flauta', 0.1);
      if (h === 0) aire(0.04, 0.092, 840, 5600, 0.16);
      if (h === 1) tono(90, 0.23, 0.086, 'bajo', 0.02, 475);
      if (h === 2) arpegio([12, 15, 19], 0.043, 0.048, 'koto', 0.14);
      if (h === 4) for (const x of [0.032, 0.107]) aire(x, 0.024, 4800, 1170, 0.32);
      if (h === 5) {
        tono(720, 0.17, 0.076, 'cristal', 0.048, 490);
        tono(1395, 0.12, 0.047, 'sine', 0.05, 1030);
      }
      if (h === 6) aire(0.056, 0.175, 1070, 4500, 0.21);
      if (h === 7) tono(220, 0.16, 0.05, 'koto', 0.085, 110);
      break;
    case 'listo':
      arpegio([19, 26], 0.095, 0.064, 'cristal', 0.26);
      break;
    case 'baja':
      aire(0, 0.086, 1500 / peso, 200, 0.118);
      tono(210 / peso, 0.118, 0.063, 'triangle', 0, 62 / peso);
      break;
    case 'cristal':
      nota('cristal', base + [24, 27, 31, 34, 36][h % 5], 0.086, 0.047, 0);
      break;
    case 'oro':
      arpegio([31, 36], 0.058, 0.072, 'cristal', 0.112);
      break;
    case 'nivel':
      arpegio([12, 19, 24, 27], 0.074, 0.096, 'koto');
      break;
    case 'tienda':
      arpegio([12, 19, 28], 0.079, 0.082, 'koto');
      break;
    case 'palanca':
      impacto(185, 0.082);
      tono(440, 0.19, 0.084, 'triangle', 0.04, 880);
      break;
    case 'vacio':
      tono(276, 0.22, 0.09, 'triangle', 0, 139);
      break;
    case 'pleno':
      impacto(208, 0.14);
      arpegio([12, 19, 24, 28, 31, 36, 31, 36, 40], 0.067, 0.087, 'cristal', 0.54);
      break;
    case 'trinquete':
      tono(960 + 32 * (12 - h), 0.042, 0.062, 'triangle', 0, 410);
      aire(0, 0.036, 3700, 1700, 0.076);
      break;
    case 'parada0':
    case 'parada1':
    case 'parada2':
      impacto(160 + 40 * h, 0.085);
      nota('cristal', base + [24, 28, 31][h], 0.42, 0.095, 0);
      if (h === 2) arpegio([31, 36, 40], 0.058, 0.064);
      break;
    case 'choque':
      impacto(129, 0.19);
      aire(0, 0.31, 3800, 420, 0.16);
      arpegio([19, 24, 31, 36], 0.072, 0.08, 'koto', 0.56);
      break;
    case 'cofre':
      impacto(200, 0.082);
      aire(0.1, 0.27, 515, 3200, 0.14);
      arpegio([19, 24, 27, 31], 0.071, 0.089);
      break;
    case 'forja':
      impacto(155, 0.13);
      arpegio([12, 24, 31, 36], 0.063, 0.097, 'madera');
      tono(1240, 0.42, 0.036, 'sine');
      break;
    case 'dado':
      for (let k = 0; k < 4; k++) aire(k * 0.049, 0.056, 3150, 490, 0.24);
      break;
    case 'evolucion':
      arpegio([7, 14, 19, 24, 26, 31], 0.082, 0.112, 'cuerda', 0.37);
      nota('cuerdas', base + 12, 0.7, 0.08, 0);
      break;
    case 'legendaria':
      arpegio([12, 19, 24, 27, 31, 36, 39], 0.061, 0.106, 'cristal', 0.33);
      nota('cuerdas', base + 19, 0.76, 0.065, 0);
      nota('koto', base + 24, 0.72, 0.086, 0.25);
      break;
    case 'elegir':
      arpegio([19, 24], 0.052, 0.068, 'koto', 0.11);
      break;
    case 'fin':
      arpegio([19, 15, 12, 7, 0], 0.138, 0.098, 'cuerda', 0.48);
      break;
    case 'victoria':
      arpegio([12, 15, 19, 24, 31, 36], 0.098, 0.113, 'koto', 0.42);
      break;
    case 'campana':
      [1, 2.02, 2.76, 4.14].forEach((v, i) => tono(329 * v, 1.35 - i * 0.19, 0.105 / (1 + i), 'sine'));
      break;
    case 'loto':
      aire(0, 0.53, 420, 1700, 0.11);
      arpegio([19, 26, 31, 34], 0.087, 0.069, 'flauta', 0.29);
      break;
    case 'crater':
      impacto(114, 0.155);
      aire(0.06, 0.45, 205, 2100, 0.18);
      tono(302, 0.4, 0.073, 'cristal', 0.08, 602);
      break;
    case 'ataque':
      switch (h) {
        case 0:
          aire(0, 0.085, 4000, 720, 0.193);
          tono(1210, 0.084, 0.054, 'triangle', 0, 180);
          break;
        case 1:
          tono(230, 0.31, 0.074, 'bajo', 0, 66);
          aire(0.035, 0.21, 720, 185, 0.08);
          break;
        case 2:
          arpegio([12, 19, 27], 0.034, 0.049, 'koto', 0.125);
          break;
        case 3:
          aire(0, 0.17, 1800, 275, 0.18);
          tono(340, 0.145, 0.079, 'madera', 0, 76);
          break;
        case 4:
          tono(1110, 0.073, 0.042, 'sine', 0, 450);
          aire(0.042, 0.047, 2140, 710, 0.107);
          break;
        case 5:
          tono(602, 0.21, 0.049, 'cristal', 0, 390);
          tono(1351, 0.13, 0.021, 'sine');
          break;
        case 6:
          aire(0, 0.215, 4600, 1250, 0.135);
          tono(340, 0.18, 0.041, 'sine', 0, 710);
          break;
        case 7:
          aire(0.02, 0.119, 3900, 720, 0.128);
          tono(499, 0.14, 0.06, 'koto', 0, 150);
          break;
      }
      break;
    case 'poder':
      switch (h) {
        case 0:
          for (let i = 0; i < 3; i++) {
            const x = (i - 1) * 0.62;
            aire(0.103 * i, 0.17, 6500, 580, 0.27, x);
            tono(1320, 0.21, 0.088, 'pulso', i * 0.103, 93, x);
          }
          impacto(165, 0.15, 0.32);
          break;
        case 1:
          aire(0, 0.75, 175, 2300, 0.25);
          tono(364, 0.8, 0.104, 'cuerda', 0, 62);
          tono(53, 0.76, 0.125, 'sine', 0, 208);
          impacto(146, 0.19, 0.79);
          break;
        case 2:
          arpegio([12, 15, 19, 24, 27, 31, 27, 31, 36], 0.069, 0.093, 'koto', 0.26);
          nota('cuerdas', base + 15, 0.96, 0.072, 0);
          nota('cuerdas', base + 19, 0.96, 0.07, 0);
          break;
        case 3:
          for (let k = 0; k < 3; k++) {
            aire(k * 0.115, 0.29, 3150, 290, 0.23, (k - 1) * 0.7);
            tono(269 + k * 40, 0.29, 0.124, 'madera', k * 0.115, 84, (k - 1) * 0.7);
          }
          break;
        case 4:
          for (const x of [0, 0.091, 0.157, 0.213, 0.258, 0.298, 0.33, 0.355, 0.375])
            aire(x, 0.026, 5000, 1300, 0.33);
          impacto(190, 0.188, 0.4);
          aire(0.4, 0.69, 3600, 180, 0.34);
          tono(602, 0.63, 0.08, 'sine', 0.42, 123);
          break;
        case 5:
          arpegio([0, 7, 12, 19, 24], 0.061, 0.109, 'cuerda', 0.59);
          aire(0.15, 0.38, 560, 4700, 0.22);
          break;
        case 6:
          aire(0.075, 0.29, 1210, 3120, 0.36);
          aire(0, 0.54, 580, 5700, 0.24);
          for (const x of [-0.5, 0.5]) tono(370, 0.56, 0.075, 'flauta', 0, 80 + x * 39, x);
          impacto(187, 0.105, 0.49);
          break;
        case 7:
          for (let i = 0; i < 4; i++) tono(255 + i * 48, 0.38, 0.061, 'koto', i * 0.055, 1150, i * 0.4 - 0.6);
          aire(0.47, 0.36, 2900, 510, 0.19);
          arpegio([31, 27, 24], 0.093, 0.075);
          break;
      }
  }
}
