"""Sombra: vecina de La Penumbra. Un manto sin pies, capucha hueca con máscara
partida y dos brazos demasiado largos. A oscuras el juego la pinta como humo
(`src/filo/zonas/apagon-cuerpos.js`); con luz se ve esto: tela gris y loza."""
from comun import *
MAT['velo'] = ((.30, .285, .275), 0, .78, 0, .55, 0, .25); MAT['pano'] = ((.13, .105, .105), 0, .82, 0, .6, 0, .3); MAT['loza'] = ((.74, .71, .65), 0, .26, .35, .55, .6, .15)

def manto(m, H):
    """Tela con pliegues que cuelga de los hombros. Baja por tres huesos, así ondea."""
    n = 96; filas = [(1.60, .085, .078, 0), (1.565, .150, .108, .02), (1.50, .222, .132, .05), (1.40, .236, .150, .09), (1.25, .205, .150, .13), (1.08, .188, .150, .17), (.90, .205, .172, .22), (.70, .238, .205, .27), (.50, .272, .240, .32), (.32, .300, .268, .36), (.16, .318, .290, .40)]
    al = [math.sin(11 * a + 1.3 * math.sin(3 * a)) * .5 + math.sin(7 * a + 2) * .32 + math.sin(19 * a) * .18 for a in np.linspace(0, 2 * math.pi, n, endpoint=False)]
    v, f = [], []
    for d in (0, .010):
        for k, (y, rx, rz, pl) in enumerate(filas):
            for i in range(n):
                a = 2 * math.pi * i / n; q = 1 + pl * al[i] * .62; yy = y
                if k >= len(filas) - 2: yy -= (.13 if k == len(filas) - 1 else .04) * (math.sin(13 * a + .7) * .5 + math.sin(29 * a) * .5 + .4)      # bajo desgarrado
                v.append(((rx * q - d) * math.cos(a), yy, (rz * q - d) * math.sin(a) + (.02 + .07 * (1.6 - y) ** 2)))
    F = len(filas); N = F * n; ix = lambda l, k, i: l * N + k * n + i % n
    for k in range(F - 1):
        for i in range(n): f += [(ix(0, k, i), ix(0, k, i + 1), ix(0, k + 1, i + 1), ix(0, k + 1, i)), (ix(1, k, i), ix(1, k + 1, i), ix(1, k + 1, i + 1), ix(1, k, i + 1))]
    for i in range(n): f += [(ix(0, F - 1, i), ix(0, F - 1, i + 1), ix(1, F - 1, i + 1), ix(1, F - 1, i)), (ix(0, 0, i), ix(1, 0, i), ix(1, 0, i + 1), ix(0, 0, i + 1))]
    y0 = [(1.02, 'pecho', 'manto1'), (.66, 'manto1', 'manto2'), (.34, 'manto2', 'manto3')]
    def peso(p):
        a = np.full(len(p), H['pecho']); b = a.copy(); w = np.ones(len(p))
        for y, de, a_ in y0:
            s = np.clip((y + .13 - p[:, 1]) / .26, 0, 1); q = p[:, 1] < y + .13; b[q] = H[de]; a[q] = H[a_]; w[q] = s[q]
        return a, b, w
    m.malla(v, f, H['pecho'], 'velo', liso=60, densidad=1.1, peso=peso)
    # jirones largos que arrastra
    for k in range(9):
        a = k * .70 + .3; c, s = math.cos(a), math.sin(a); l = .10 + .12 * (k * 7 % 5) / 4
        m.tramo([((c * .27, .40, s * .24 + .10), .038, .006, 4, a + 1.57), ((c * .30, .22, s * .27 + .13), .030, .005, 4, a + 1.57), ((c * .33, .10 - l * .2, s * .30 + .16 + l), .012, .003, 4, a + 1.57)], H['manto3'], 'velo', seg=10, arriba=(0, 0, 1))

def chal(m, H):
    """Pañoleta rota sobre los hombros y un cordel con llaves en la cintura."""
    n = 72; v, f = [], []; pf = [(1.575, .118, .100), (1.535, .200, .140), (1.47, .268, .172), (1.37, .292, .196), (1.27, .296, .206)]
    for d in (0, .009):
        for k, (y, rx, rz) in enumerate(pf):
            for i in range(n):
                a = 2 * math.pi * i / n; q = 1 + .05 * math.sin(9 * a + k) * k / 4; yy = y - (.15 * abs(math.sin(4.5 * a + .6)) ** 1.6 + .05 * math.sin(17 * a) if k == 4 else .04 * abs(math.sin(4.5 * a + .6)) if k == 3 else 0)
                v.append(((rx * q - d) * math.cos(a), yy, (rz * q - d) * math.sin(a) + .012))
    F = len(pf); N = F * n; ix = lambda l, k, i: l * N + k * n + i % n
    for k in range(F - 1):
        for i in range(n): f += [(ix(0, k, i), ix(0, k, i + 1), ix(0, k + 1, i + 1), ix(0, k + 1, i)), (ix(1, k, i), ix(1, k + 1, i), ix(1, k + 1, i + 1), ix(1, k, i + 1))]
    for i in range(n): f += [(ix(0, F - 1, i), ix(0, F - 1, i + 1), ix(1, F - 1, i + 1), ix(1, F - 1, i)), (ix(0, 0, i), ix(1, 0, i), ix(1, 0, i + 1), ix(0, 0, i + 1))]
    m.malla(v, f, H['pecho'], 'pano', liso=60, densidad=1.2)
    m.torno([(.205 + .012 * math.cos(a), .012 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 8, endpoint=False)], (0, 1.10, .035), (0, 1, .12), H['pecho'], 'hilo', 40, cierra=True)
    for k in range(4): x = .10 + .028 * k; m.cil(.0045, .07, (x, 1.03 - .008 * k, -.128 + .02 * k), (.2, 1, 0), H['manto1'], 'laton', 8); m.torno([(.010, -.003), (.016, -.003), (.016, .003), (.010, .003)], (x, .985 - .008 * k, -.128 + .02 * k), (0, 0, 1), H['manto1'], 'laton', 14, cierra=True)

def cabeza(m, h):
    # capucha: torno abierto por delante, con el borde grueso
    n = 40; v, f = [], []; pf = [(1.50, .118, .110, -.01), (1.58, .128, .124, 0), (1.68, .142, .142, .01), (1.79, .138, .146, .018), (1.88, .108, .126, .035), (1.945, .060, .082, .075), (1.975, .012, .020, .135)]
    for d in (0, .016):
        for y, rx, rz, z in pf:
            for i in range(n + 1):
                a = -math.pi / 2 + .62 + (2 * math.pi - 1.24) * i / n; q = 1 + .03 * math.sin(5 * a); r = d if 0 < i < n else d * .4
                v.append(((rx * q - r) * math.cos(a), y, (rz * q - r) * math.sin(a) + z - (.030 if i in (0, n) else 0)))
    N = len(pf) * (n + 1); ix = lambda l, k, i: l * N + k * (n + 1) + i
    for k in range(len(pf) - 1):
        for i in range(n): f += [(ix(0, k, i), ix(0, k + 1, i), ix(0, k + 1, i + 1), ix(0, k, i + 1)), (ix(1, k, i), ix(1, k, i + 1), ix(1, k + 1, i + 1), ix(1, k + 1, i))]
        f += [(ix(0, k, 0), ix(1, k, 0), ix(1, k + 1, 0), ix(0, k + 1, 0)), (ix(0, k, n), ix(0, k + 1, n), ix(1, k + 1, n), ix(1, k, n))]
    m.malla(v, f, h, 'velo', liso=60, densidad=1.3)
    # hueco negro y máscara de loza partida, sin boca
    m.tramo([((0, 1.55, .02), .085, .085, 2.4), ((0, 1.70, .02), .105, .105, 2.4), ((0, 1.85, .03), .080, .090, 2.2)], h, 'goma', seg=24)
    m.tramo([((0, 1.560, -.082), .026, .018, 2.6), ((0, 1.600, -.104), .046, .026, 2.6), ((0, 1.660, -.116), .064, .032, 2.6), ((0, 1.730, -.112), .068, .034, 2.6), ((0, 1.790, -.092), .052, .030, 2.5), ((0, 1.822, -.070), .026, .018, 2.4)], h, 'loza', seg=30, densidad=1.6)
    for s in (1, -1):
        m.tramo([((s * .012, 1.700, -.146), .004, .006, 2.4), ((s * .030, 1.708, -.146), .012, .008, 2.4), ((s * .052, 1.722, -.134), .003, .006, 2.4)], h, 'goma', seg=12, arriba=(0, 1, 0))
        m.tramo([((s * .018, 1.704, -.150), .003, .004, 2.4), ((s * .031, 1.709, -.151), .0085, .005, 2.4), ((s * .046, 1.719, -.142), .002, .003, 2.4)], h, 'luz', seg=12, arriba=(0, 1, 0), brillo=2)
    m.tubo([(.010, 1.80, -.118), (.022, 1.765, -.140), (.008, 1.735, -.147), (.020, 1.690, -.149), (.010, 1.640, -.142), (.016, 1.600, -.128)], .0022, h, 'goma', 14, 5)   # la grieta
    for k in range(3): m.caja(.030 - .006 * k, .0035, .006, (0, 1.628 - .013 * k, -.137 + .006 * k), h, 'goma', bisel=.001)

def brazos(m, H):
    for s, l in ((1, 'D'), (-1, 'I')):
        b, a, g = H['brazo' + l], H['ante' + l], H['mano' + l]; x = s * .25
        m.tramo([((s * .205, 1.50, .0), .052, .056, 2.4), ((x, 1.42, .0), .060, .066, 2.4), ((x, 1.25, .0), .050, .056, 2.4), ((x, 1.08, 0), .044, .050, 2.4)], b, 'velo', seg=22)
        m.tramo([((x, 1.13, 0), .046, .052, 2.4), ((x, .98, .004), .052, .060, 2.4), ((x, .84, .010), .070, .082, 2.4), ((x, .74, .020), .086, .104, 2.4), ((x, .715, .022), .080, .097, 2.4)], a, 'velo', seg=24)   # manga abierta
        m.tramo([((x, 1.05, 0), .022, .024, 2.2), ((x, .80, 0), .017, .019, 2.2), ((x, .66, 0), .016, .018, 2.2)], a, 'loza', seg=14)
        m.tramo([((x, .665, 0), .017, .020, 2.4), ((x, .625, 0), .022, .038, 2.8), ((x, .575, 0), .018, .042, 3)], g, 'loza', seg=16)
        for k in range(4):   # dedos que terminan en hoja
            z = -.034 + .022 * k; q = .16 + .03 * (k in (1, 2)); m.tramo([((x, .585, z), .0085, .0090, 2.4), ((x - s * .010, .585 - q * .5, z * 1.25), .0070, .0075, 2.4), ((x - s * .030, .585 - q, z * 1.35), .0055, .006, 2.4)], g, 'loza', seg=8)
            m.tramo([((x - s * .028, .590 - q, z * 1.35), .0040, .0085, 3), ((x - s * .052, .590 - q - .085, z * 1.4), .0025, .0065, 3), ((x - s * .080, .590 - q - .165, z * 1.42), .0006, .001, 3)], g, 'acero', seg=8)
        m.tramo([((x, .615, -.036), .008, .008, 2.4), ((x - s * .004, .560, -.075), .007, .007, 2.4), ((x - s * .016, .500, -.092), .001, .003, 2.4)], g, 'acero', seg=8)

if __name__ == '__main__':
    import sys
    m = Modelo('sombra'); H = {}
    def h(n, x, y, z, p=None): H[n] = m.hueso(n, (x, y, z), H[p] if p else -1)
    h('pecho', 0, 1.15, 0); h('cabeza', 0, 1.56, 0, 'pecho'); h('manto1', 0, 1.02, 0, 'pecho'); h('manto2', 0, .66, .04, 'manto1'); h('manto3', 0, .34, .08, 'manto2')
    for s, l in ((1, 'D'), (-1, 'I')): h('brazo' + l, s * .22, 1.47, 0, 'pecho'); h('ante' + l, s * .25, 1.09, 0, 'brazo' + l); h('mano' + l, s * .25, .665, 0, 'ante' + l)
    manto(m, H); chal(m, H); cabeza(m, H['cabeza']); brazos(m, H)
    m.tramo([((0, 1.02, .01), .10, .08, 2.4), ((0, 1.30, 0), .14, .10, 2.4), ((0, 1.50, 0), .15, .09, 2.4), ((0, 1.58, 0), .06, .06, 2.4)], H['pecho'], 'goma', seg=22)
    m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.55, lejos=.16)
