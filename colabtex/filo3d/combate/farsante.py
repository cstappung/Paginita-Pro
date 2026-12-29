"""Farsante: el comediante de La Penumbra. Capucha de dos puntas con ampolletas,
máscara que se ríe, cola de levita y un cuchillo en cada mano."""
import sys
from ronin import *

def mascara(m, h, y):
    m.tramo([((0, y - .19, .010), .050, .060, 2.6), ((0, y - .15, .006), .072, .086, 2.6), ((0, y - .06, .004), .090, .104, 2.5), ((0, y + .03, .008), .090, .104, 2.4), ((0, y + .10, .014), .060, .076, 2.2)], h, 'tela', seg=26)
    m.tramo([((0, y - .180, -.062), .022, .018, 2.6), ((0, y - .145, -.090), .048, .026, 2.6), ((0, y - .085, -.104), .072, .032, 2.7), ((0, y - .010, -.102), .078, .034, 2.7), ((0, y + .050, -.084), .066, .030, 2.6), ((0, y + .082, -.062), .036, .018, 2.4)], h, 'esmalte', seg=32, densidad=1.6)
    for s in (1, -1):   # ojos en media luna y la sonrisa encendida, de oreja a oreja
        P = [(s * (.034 + .023 * math.cos(a)), y + .000 + .020 * math.sin(a), -.1385 + .010 * abs(math.cos(a)) + (.006 if math.cos(a) > 0 else 0)) for a in np.linspace(.2, math.pi - .2, 9)]
        m.tubo(P, .0062, h, 'goma', 14, 8); m.tubo([(p[0], p[1] - .0015, p[2] - .0035) for p in P[1:-1]], .0036, h, 'luz', 12, 6, brillo=2)
        m.caja(.010, .052, .004, (s * .036, y - .052, -.134), h, 'rojo', rot=(-.05, s * -.3, 0), bisel=.002)
    S = [(x, y - .112 + 7.0 * x * x, -.1345 + 5.2 * x * x) for x in np.linspace(-.056, .056, 13)]
    m.tubo(S, .0088, h, 'goma', 24, 8); m.tubo([(a, b, c - .0045) for a, b, c in S[1:-1]], .0045, h, 'luz', 22, 6, brillo=2)
    for x in np.linspace(-.042, .042, 7): m.caja(.0022, .017, .006, (x, y - .112 + 7 * x * x, -.143 + 5.2 * x * x), h, 'goma', rot=(0, 0, x * 9), bisel=.0005)
    # capucha con dos puntas caídas y una ampolleta en cada una
    m.tramo([((0, y - .20, .030), .082, .074, 2.4), ((0, y - .12, .034), .102, .092, 2.4), ((0, y - .02, .034), .112, .104, 2.4), ((0, y + .07, .030), .104, .100, 2.3), ((0, y + .125, .024), .066, .072, 2.2)], h, 'rojo', seg=30)
    for s in (1, -1):
        c = 'rojo' if s > 0 else 'grafito'; m.tramo([((s * .040, y + .075, .024), .062, .070, 2.3), ((s * .105, y + .165, .028), .050, .054, 2.3), ((s * .185, y + .205, .036), .036, .038, 2.3), ((s * .262, y + .170, .046), .022, .022, 2.2), ((s * .305, y + .085, .052), .010, .010, 2.2)], h, c, seg=20, arriba=(0, 0, 1))
        m.torno([(.0, .020), (.013, .018), (.014, .0), (0, 0)], (s * .306, y + .062, .052), (0, 1, 0), h, 'laton', 16); m.bola(.021, (s * .306, y + .045, .052), h, 'luz', 16, brillo=1)
    # gorguera
    v = [((.150 if i % 2 else .098) * math.cos(i * math.pi / 22), y - .235 + (.016 if i % 4 < 2 else -.016), (.140 if i % 2 else .090) * math.sin(i * math.pi / 22) + .012) for i in range(44)]
    n = 44; vv = [(x, a + .004, z) for x, a, z in v] + [(x, a - .004, z) for x, a, z in v] + [(.055 * math.cos(i * math.pi / 22), y - .228, .055 * math.sin(i * math.pi / 22) + .012) for i in range(44)] + [(.055 * math.cos(i * math.pi / 22), y - .242, .055 * math.sin(i * math.pi / 22) + .012) for i in range(44)]
    f = []
    for i in range(n): j = (i + 1) % n; f += [(i, j, n + j, n + i), (2 * n + i, 2 * n + j, j, i), (3 * n + i, n + i, n + j, 3 * n + j)]
    m.malla(vv, f, h, 'esmalte', liso=20)

def cuchillo(m, h, o):
    """Hoja curva hacia −z desde `o`."""
    P = lambda x, y, z: (o[0] + x, o[1] + y, o[2] + z); n = 16; v, f, g, fg = [], [], [], []
    for i in range(n + 1):
        t = i / n; z = -.065 - .40 * t; c = .075 * t * t; w = .030 * math.sin(math.pi * (.18 + .82 * (1 - t) ** .6 * .62)) + .001
        v += [P(0, c + w, z), P(.0042, c + w * .3, z), P(0, c - w * .75, z), P(-.0042, c + w * .3, z)]; g += [P(.0018, c - w * .60, z), P(0, c - w * .80, z), P(-.0018, c - w * .60, z)]
    for i in range(n):
        for j in range(4): b = (j + 1) % 4; f.append((i * 4 + j, i * 4 + b, i * 4 + 4 + b, i * 4 + 4 + j))
        for j in range(3): b = (j + 1) % 3; fg.append((i * 3 + j, i * 3 + b, i * 3 + 3 + b, i * 3 + 3 + j))
    f += [(3, 2, 1, 0), tuple(n * 4 + j for j in range(4))]; fg += [(2, 1, 0), (n * 3, n * 3 + 1, n * 3 + 2)]
    m.malla(v, f, h, 'acero', liso=20, densidad=1.3); m.malla(g, fg, h, 'luz', liso=20, brillo=2, densidad=.6)
    m.tramo([(P(0, 0, -.055), .012, .016, 2.4), (P(0, 0, .02), .011, .014, 2.4), (P(0, 0, .070), .013, .017, 2.4)], h, 'goma', seg=16, arriba=(0, 1, 0)); m.torno([(0, -.005), (.028, -.005), (.033, 0), (.028, .005), (0, .005)], P(0, 0, -.060), (0, 0, 1), h, 'laton', 24); m.bola(.015, P(0, 0, .080), h, 'laton', 14)

if __name__ == '__main__':
    e = 1.02; m = Modelo('farsante'); H, T, B, Y = humano(m, .86, e, 'grafito', 'tela'); c = [.215, .845, -.02]; m.huesos[H['cosa']]['p'] = c; m.huesos[H['cosa']]['padre'] = H['manoD']
    H['otra'] = m.hueso('otra', (-c[0], c[1], c[2]), H['manoI'])
    for n, p, q in (('faldaD', (.12, 1.02, 0), 'cadera'), ('faldaI', (-.12, 1.02, 0), 'cadera'), ('faldaT', (0, 1.02, .11), 'cadera')): H[n] = m.hueso(n, p, H[q])
    mascara(m, H['cabeza'], 1.80 * e); cuchillo(m, H['cosa'], c); cuchillo(m, H['otra'], (-c[0], c[1], c[2]))
    # levita a rombos: solapas, botones y tres colas largas
    for k in range(6):
        for s in (1, -1): m.tramo([((s * (.030 + .020 * k), 1.49 - .055 * k, -.125 + .003 * k), .030, .006, 4, s * .78), ((s * (.030 + .020 * k), 1.455 - .055 * k, -.128 + .003 * k), .030, .006, 4, s * .78)], H['torso'], 'rojo' if (k + (s > 0)) % 2 else 'esmalte', seg=8) if k < 4 else None
    for k in range(4): m.bola(.010, (0, (1.40 - k * .062) * e, -.128 + .004 * k), H['torso'], 'laton', 12)
    m.torno([(.098, -.032), (.116, -.028), (.120, 0), (.116, .028), (.098, .032)], (0, 1.045, 0), (0, 1, 0), H['cadera'], 'rojo', 36, cierra=True); m.caja(.05, .05, .014, (0, 1.045, -.122), H['cadera'], 'laton', bisel=.005)
    for hu, a0, a1, l in (('faldaD', -.55, .75, .34), ('faldaI', math.pi - .75, math.pi + .55, .34), ('faldaT', .70, math.pi - .70, .66)):
        for k in range(4): y1 = 1.035 - k * l / 4; r = .128 + .018 * k; arco(m, H[hu], 'rojo' if (k + (hu == 'faldaT')) % 2 else 'grafito', a0 + .05 * k, a1 - .05 * k, y1 - l / 4 - .012, y1, r + .022, r, e=.007, q=12)
    for s, l in ((1, 'D'), (-1, 'I')):
        m.torno([(.030, -.01), (.056, .0), (.062, .040), (.050, .046), (.034, .03)], (s * .215, .925 * e, 0), (0, 1, 0), H['ante' + l], 'esmalte', 22, cierra=True)
        m.tramo([((s * .150, 1.50, 0), .040, .060, 2.6), ((s * .215, 1.525, 0), .062, .076, 2.5), ((s * .262, 1.47, 0), .050, .070, 2.5)], H['brazo' + l], 'rojo' if s < 0 else 'grafito', seg=18, arriba=(0, 0, 1))
    m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.55, lejos=.17)
