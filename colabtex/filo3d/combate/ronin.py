"""Ronin: el duelista de La Corona. El mismo cuerpo del Vigía en laca negra,
con sombrero cónico de borde encendido, hombreras, falda de láminas, bufanda
roja y una espada con el filo al rojo. La silueta dice «este viene por ti»."""
from vigia import *

def arco(m, h, c, a0, a1, y0, y1, r0, r1, e=.010, q=12, comba=.012, x=0, z=0, **k):
    """Lámina curva alrededor de un eje vertical: de y0 (radio r0) a y1 (radio r1)."""
    v = []; f = []; ys = np.linspace(0, 1, 5)
    for lado in (0, 1):
        for t in ys:
            for i in range(q + 1):
                a = a0 + (a1 - a0) * i / q; borde = lado and (i in (0, q) or t in (0, 1)); r = r0 + (r1 - r0) * t + comba * math.sin(math.pi * t) + (e - (.003 if borde else 0)) * lado
                v.append((x + r * math.cos(a), y0 + (y1 - y0) * t, z + r * math.sin(a) * .86))
    n = q + 1; s = 5 * n; ix = lambda l, j, i: l * s + j * n + i
    for j in range(4):
        for i in range(q): f += [(ix(1, j, i), ix(1, j, i + 1), ix(1, j + 1, i + 1), ix(1, j + 1, i)), (ix(0, j, i), ix(0, j + 1, i), ix(0, j + 1, i + 1), ix(0, j, i + 1))]
        f += [(ix(0, j, 0), ix(1, j, 0), ix(1, j + 1, 0), ix(0, j + 1, 0)), (ix(0, j, q), ix(0, j + 1, q), ix(1, j + 1, q), ix(1, j, q))]
    for i in range(q): f += [(ix(0, 0, i), ix(0, 0, i + 1), ix(1, 0, i + 1), ix(1, 0, i)), (ix(0, 4, i), ix(1, 4, i), ix(1, 4, i + 1), ix(0, 4, i + 1))]
    return m.malla(v, f, h, c, **k)

def sombrero(m, h, y):
    """Cono de láminas con el aro de La Corona en el borde y la rendija del ojo debajo."""
    m.torno([(0, .232), (.030, .226), (.075, .186), (.20, .082), (.345, -.010), (.362, -.022), (.362, -.032), (.345, -.030), (.20, .052), (.075, .150), (0, .176)], (0, y, .01), (0, 1, 0), h, 'esmalte', 60)
    m.torno([(.350, -.036), (.363, -.036), (.363, -.028), (.350, -.028)], (0, y, .01), (0, 1, 0), h, 'luz', 60, cierra=True, brillo=1)
    for k in range(12):                            # costillas del cono
        a = k * math.pi / 6; c, s = math.cos(a), math.sin(a); m.tramo([((c * .060, y + .206, s * .060 + .01), .006, .005, 3), ((c * .20, y + .090, s * .20 + .01), .008, .006, 3), ((c * .352, y - .012, s * .352 + .01), .008, .006, 3)], h, 'grafito', seg=10)
    m.torno([(0, .262), (.016, .254), (.026, .236), (.034, .222), (.034, .206), (0, .206)], (0, y, .01), (0, 1, 0), h, 'rojo', 24)
    m.torno([(.128, .118), (.134, .118), (.134, .132), (.128, .132)], (0, y, .01), (0, 1, 0), h, 'rojo', 48, cierra=True)
    # cabeza: casco, máscara con colmillos y una sola rendija encendida
    m.tramo([((0, y - .215, .010), .052, .062, 2.6), ((0, y - .175, .006), .076, .092, 2.6), ((0, y - .09, .004), .090, .108, 2.5), ((0, y - .01, .008), .088, .104, 2.4), ((0, y + .05, .012), .064, .078, 2.2)], h, 'grafito', seg=28)
    m.tramo([((0, y - .225, -.050), .030, .030, 3), ((0, y - .195, -.072), .050, .034, 3), ((0, y - .150, -.082), .066, .036, 3), ((0, y - .112, -.080), .072, .034, 3)], h, 'esmalte', seg=22)
    m.caja(.120, .014, .030, (0, y - .092, -.098), h, 'luz', bisel=.004, brillo=2); m.caja(.146, .010, .040, (0, y - .108, -.092), h, 'metal', bisel=.003); m.caja(.150, .026, .044, (0, y - .070, -.092), h, 'metal', rot=(.25, 0, 0), bisel=.005)
    for s in (1, -1):
        m.caja(.010, .044, .012, (s * .020, y - .178, -.114), h, 'metal', rot=(-.12, 0, s * .1), bisel=.003); m.caja(.012, .050, .05, (s * .078, y - .135, -.052), h, 'rojo', rot=(0, s * -.35, 0), bisel=.004)
        m.cil(.024, .022, (s * .092, y - .085, .008), (1, 0, 0), h, 'metal', 18)

def espada(m, h, o):
    """La hoja sale hacia −z desde `o` (mitad de la empuñadura) y el filo mira a −y."""
    P = lambda x, y, z: (o[0] + x, o[1] + y, o[2] + z); n = 26; v = []; f = []; g = []; fg = []
    for i in range(n + 1):
        t = i / n; z = -.135 - 1.02 * t; c = .060 * t * t; w = 1 - .20 * t; k = max(0, (t - .95) / .05); fi = c - .0190 * w + k * .030 * w
        sec = [(0, c + .0150 * w), (.0040 * w, c + .0120 * w), (.0044 * w, c + .001 * w), (.0016, fi + .0050), (-.0016, fi + .0050), (-.0044 * w, c + .001 * w), (-.0040 * w, c + .0120 * w)]
        v += [P(x, y, z) for x, y in sec]; g += [P(.0024, fi + .0085, z), P(0, fi - .0012, z), P(-.0024, fi + .0085, z)]
    for i in range(n):
        for j in range(7): b = (j + 1) % 7; f.append((i * 7 + j, i * 7 + b, i * 7 + 7 + b, i * 7 + 7 + j))
        for j in range(3): b = (j + 1) % 3; fg.append((i * 3 + j, i * 3 + b, i * 3 + 3 + b, i * 3 + 3 + j))
    f += [tuple(range(7))[::-1], tuple(n * 7 + j for j in range(7))]; fg += [(2, 1, 0), (n * 3, n * 3 + 1, n * 3 + 2)]
    m.malla(v, f, h, 'acero', liso=20, densidad=1.3); m.malla(g, fg, h, 'luz', liso=20, brillo=2, densidad=.6)
    m.tramo([(P(0, 0, -.115), .0155, .0200, 2.2), (P(0, 0, .04), .0145, .0185, 2.2), (P(0, 0, .185), .0155, .0200, 2.2)], h, 'goma', seg=20, arriba=(0, 1, 0))
    for k in range(9):                             # el cruce de la trenza
        for s in (1, -1): m.caja(.004, .040, .007, P(s * .0135, 0, -.095 + k * .031), h, 'rojo' if k % 4 == 1 else 'metal', rot=(s * .7, 0, 0), bisel=.0015)
    m.tramo([(P(0, 0, .182), .0175, .0220, 2.3), (P(0, 0, .200), .0175, .0220, 2.3), (P(0, 0, .206), .012, .015, 2.3)], h, 'laton', seg=20, arriba=(0, 1, 0))
    m.torno([(0, -.006), (.040, -.006), (.050, -.008), (.053, -.004), (.053, .004), (.050, .008), (.040, .006), (0, .006)], P(0, 0, -.122), (0, 0, 1), h, 'laton', 40); m.caja(.012, .036, .034, P(0, .001, -.142), h, 'laton', bisel=.002)

def falda(m, H, y=1.0):
    """Láminas encintadas que cuelgan de la cintura en tres paños."""
    for hu, a0, a1 in (('faldaD', -1.42, .42), ('faldaI', math.pi - .42, math.pi + 1.42), ('faldaT', .56, math.pi - .56)):
        for k in range(5):
            y1 = y + .030 - k * .082; r = .150 + .020 * k
            arco(m, H[hu], 'esmalte' if k == 4 else 'grafito', a0 + .012 * k, a1 - .012 * k, y1 - .100, y1, r + .028, r, q=14); arco(m, H[hu], 'rojo', a0 + .012 * k, a1 - .012 * k, y1 - .026, y1 - .012, r + .0135, r + .0110, e=.0085, comba=0, q=14)

def bufanda(m, H, y):
    m.torno([(.074 + .026 * math.cos(a), .030 * math.sin(a) + .006 * math.cos(3 * a)) for a in np.linspace(0, 2 * math.pi, 14, endpoint=False)], (0, y, .008), (0, 1, .18), H['torso'], 'rojo', 30, cierra=True)
    m.torno([(.092 + .018 * math.cos(a), .022 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 12, endpoint=False)], (0, y - .036, .002), (.1, 1, .26), H['torso'], 'rojo', 30, cierra=True)
    t, b = H['torso'], H['banda']
    def peso(p): s = np.clip((p[:, 2] - .10) / .16, 0, 1); return np.full(len(p), b), np.full(len(p), t), s
    for x, l, g in ((.030, .62, .0), (-.035, .48, 1.4)):
        o = m.tramo([((x * (1 + 2.2 * u) + .018 * math.sin(6 * u + g), y - .01 - .16 * u - .030 * math.sin(5 * u + g), .085 + l * u), .034 + .026 * u, .0045, 4, .35 * math.sin(4 * u + g)) for u in np.linspace(0, 1, 12)], b, 'rojo', seg=12, arriba=(0, 1, 0), peso=peso)

if __name__ == '__main__':
    import sys
    e = 1.04; m = Modelo('ronin'); H, T, B, Y = humano(m, 1.03, e, 'grafito')
    c = [.16, 1.12, -.36]; m.huesos[H['cosa']]['p'] = c
    for n, p, q in (('faldaD', (.13, 1.02, 0), 'cadera'), ('faldaI', (-.13, 1.02, 0), 'cadera'), ('faldaT', (0, 1.02, .12), 'cadera'), ('banda', (0, 1.55 * e, .09), 'torso')): H[n] = m.hueso(n, p, H[q])
    sombrero(m, H['cabeza'], 1.86 * e); espada(m, H['cosa'], c); falda(m, H); bufanda(m, H, 1.545 * e)
    m.torno([(.108, -.040), (.128, -.034), (.134, 0), (.128, .034), (.108, .040)], (0, 1.055, 0), (0, 1, 0), H['cadera'], 'rojo', 40, cierra=True); m.torno([(.130, -.010), (.140, -.007), (.140, .007), (.130, .010)], (0, 1.055, 0), (0, 1, 0), H['cadera'], 'laton', 40, cierra=True)
    for s, l in ((1, 'D'), (-1, 'I')):            # hombreras de láminas y brazaletes
        for k in range(4):
            y = 1.525 * e - k * .070; x = s * (.318 + .020 * k); m.caja(.016, .088, .215 + .008 * k, (x, y, -.002), H['brazo' + l], 'esmalte' if k in (0, 3) else 'grafito', rot=(0, 0, s * .22), bisel=.005); m.caja(.019, .010, .200 + .008 * k, (x + s * .001, y - .018, -.002), H['brazo' + l], 'rojo', rot=(0, 0, s * .22), bisel=.002)
        for k in range(3): m.caja(.014, .022, .070, (s * .312, (1.085 - k * .046) * e, -.004), H['ante' + l], 'laton' if k == 1 else 'esmalte', bisel=.004)
    # la vaina, a la izquierda de la cintura
    m.tramo([((-.165, 1.045, -.20), .017, .026, 2.4), ((-.175, 1.03, 0), .018, .027, 2.4), ((-.19, 1.01, .30), .017, .026, 2.4), ((-.205, 1.02, .60), .016, .024, 2.4), ((-.215, 1.05, .82), .013, .020, 2.4)], H['cadera'], 'grafito', seg=20, arriba=(0, 1, 0))
    for z in (-.20, .02, .80): m.tramo([((-.165 - .06 * (z + .2), 1.045 - (.018 if z == .02 else 0), z - .014), .020, .030, 2.4), ((-.165 - .06 * (z + .2), 1.045 - (.018 if z == .02 else 0), z + .014), .020, .030, 2.4)], H['cadera'], 'laton', seg=20, arriba=(0, 1, 0))
    m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.48, lejos=.16)
