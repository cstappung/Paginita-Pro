"""El martillo de Centella (modo Sin fin): un mazo de demolición a dos manos.
Brazos, manos y piernas son los de manos.py; el mango tiene la misma sección que
el de la katana, así que el agarre de `mano/gestos.json` sirve tal cual.

En las coordenadas de la espada: el asta corre hacia −z, y la maza golpea con
sus dos caras, que miran a ±y. Origen: donde va la mano derecha.

Huesos: los de manos.py, con `maza` en vez de `espada`."""
from comun import *
import manos as MN

ZM, LM, RM = -.675, .205, .108                 # centro de la cabeza, su medio largo y su radio

def maza(m, h):
    ov = lambda k=1.: (.0148 * k, .0182 * k, 2)
    # mango con trenza, largo: caben las dos manos separadas
    m.tramo([((0, 0, z), *ov(1 - .04 * math.sin((z + .06) / .42 * math.pi))) for z in np.linspace(-.060, .360, 16)], h, 'raya', seg=28, arriba=(0, 1, 0), densidad=1.7)
    for sg in (1, -1):
        for fase in (0, math.pi):
            v = []; f = []; N = 210; vu = 7.4
            for i in range(N + 1):
                e = i / N; a = sg * e * vu * 2 * math.pi + fase; z = -.056 + .412 * e; k = 1 - .04 * math.sin(e * math.pi); q = .0004 * math.cos(a * 2 + (0 if sg > 0 else math.pi))
                rad = unit((math.cos(a) / .0148, math.sin(a) / .0182, 0)); p = V(math.cos(a) * .0148 * k, math.sin(a) * .0182 * k, z); t = unit((-math.sin(a) * .0148 * sg, math.cos(a) * .0182 * sg, .412 / (vu * 2 * math.pi))); b = np.cross(t, rad)
                for x, y in ((-.0040, 0), (-.0034, .0017), (0, .0023), (.0034, .0017), (.0040, 0)): v.append(p + b * x + rad * (y + q))
            for i in range(N):
                for j in range(4): f.append((i * 5 + j, i * 5 + j + 1, i * 5 + 6 + j, i * 5 + 5 + j))
            m.malla(v, f, h, 'hilo', densidad=1.7, liso=60)
    # contrapeso de atrás y collar de adelante
    m.torno([(0, .062), (.012, .060), (.0235, .050), (.0265, .038), (.0265, .018), (.0225, .010), (.0225, .004), (.0190, .0), (0, 0)], (0, 0, .352), (0, 0, 1), h, 'metal', 28)
    m.aro(.0262, .0030, (0, 0, .380), (0, 0, 1), h, 'laton')
    m.torno([(.0155, 0), (.0225, .002), (.0235, .010), (.0235, .026), (.0215, .032), (.0165, .034), (.0165, 0)], (0, 0, -.094), (0, 0, 1), h, 'laton', 28)
    # asta: tubo de acero con costillas, un cable y sus abrazaderas
    m.torno([(.0158, 0), (.0158, .500)], (0, 0, -.590), (0, 0, 1), h, 'grafito', 24, densidad=1.4)
    for i in range(7): z = -.150 - i * .034; m.torno([(.0158, 0), (.0192, .002), (.0192, .010), (.0158, .012)], (0, 0, z), (0, 0, 1), h, 'acero', 24)
    m.tubo([(.019, .004, -.100), (.0225, .006, -.200), (.0235, .004, -.330), (.0225, .010, -.440), (.030, .020, -.545)], .0046, h, 'goma', n=22, seg=8)
    for z in (-.235, -.395): m.torno([(.0158, 0), (.0290, .001), (.0300, .006), (.0290, .011), (.0158, .012)], (0, 0, z), (0, 0, 1), h, 'metal', 24)
    # cuello: cuatro nervios que abrazan la cabeza
    m.tramo([((0, 0, -.470), .0215, .0215, 3), ((0, 0, -.500), .0310, .0330, 3.5), ((0, 0, -.540), .0420, .0560, 4), ((0, 0, ZM + RM * .80), .0560, .0780, 4)], h, 'compuesto', seg=28, arriba=(0, 1, 0), densidad=1.3)
    for s in (1, -1):
        m.caja(.014, .024, .135, (s * .040, 0, -.535), h, 'metal', rot=(0, s * .26, 0), bisel=.003)
        m.caja(.030, .012, .110, (0, s * .056, -.530), h, 'metal', rot=(-s * .42, 0, 0), bisel=.003)
        m.tornillo((s * .048, 0, -.505), (s, 0, 0), h, .0065); m.tornillo((s * .055, 0, -.555), (s, 0, 0), h, .0065)
    # la cabeza: un cilindro de ocho caras, con dos yunques gastados en los extremos
    n = 8; giro = math.pi / n
    def ocho(perfil, clase, **k):
        v = []; f = []
        for r, y in perfil: v += [V(math.cos(2 * math.pi * i / n + giro) * r * 1.02, y, ZM + math.sin(2 * math.pi * i / n + giro) * r) for i in range(n)]
        t = len(perfil)
        for j in range(t - 1): f += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
        f += [tuple(range(n)), tuple((t - 1) * n + i for i in range(n))[::-1]]; m.malla(v, f, h, clase, liso=20, **k)
    ocho([(RM * .90, -.092), (RM * .94, -.088), (RM * .94, .088), (RM * .90, .092)], 'compuesto', densidad=1.25)
    for s in (1, -1):
        y = lambda a: s * a; P = [(RM * .86, .088), (RM * 1.05, .094), (RM * 1.10, .104), (RM * 1.10, .158), (RM * 1.02, .168), (RM * .98, .170), (RM * .98, .176), (RM * 1.09, .186), (RM * 1.09, LM - .010), (RM * 1.00, LM)]
        ocho([(r, y(a)) for r, a in P][::s], 'metal', densidad=1.35)
        # yunque: un anillo alzado y un cuadriculado de puntas romas
        m.torno([(RM * .80, 0), (RM * .80, .0040), (RM * .70, .0060), (RM * .66, .0040), (RM * .66, 0)], (0, s * LM, ZM), (0, s, 0), h, 'acero', 40)
        for i in range(-2, 3):
            for j in range(-2, 3):
                if i * i + j * j < 6: m.caja(.0170, .0130, .0170, (i * .0235, s * (LM + .0015), ZM + j * .0235), h, 'acero', bisel=.0040, afina=None)
        # franja de aviso, pintada y saltada
        ocho([(r, y(a)) for r, a in ((RM * 1.06, .112), (RM * 1.125, .114), (RM * 1.125, .148), (RM * 1.06, .150))][::s], 'esmalte', densidad=1.3)
        for i in range(n):
            a = 2 * math.pi * i / n; m.tornillo((math.cos(a) * RM * .955 * 1.02, s * .076, ZM + math.sin(a) * RM * .895), (math.cos(a), 0, math.sin(a)), h, .0070)
    # costados: placas con ventanas y las cuatro celdas del poder a cada lado
    for a in (0, math.pi):
        c = math.cos(a); X = c * RM * .885
        m.caja(.014, .150, .072, (X, 0, ZM), h, 'placa', bisel=.004, densidad=1.3)
        for i in range(4): m.caja(.0070, .0250, .0440, (X + c * .0070, (i - 1.5) * .0335, ZM), h, 'luz', bisel=.0025, brillo=3 + i)
        for i in range(5): m.caja(.0100, .0050, .0560, (X + c * .0075, (i - 2) * .0335, ZM), h, 'metal', bisel=.0012)
    # punta: la tapa que remata el asta por el otro lado de la cabeza
    m.torno([(.046, 0), (.046, .010), (.038, .020), (.030, .024), (.022, .034), (0, .038)], (0, 0, ZM - RM * .90), (0, 0, -1), h, 'laton', 28)
    for i in range(6): a = i * math.pi / 3; m.tornillo((math.cos(a) * .040, math.sin(a) * .040, ZM - RM * .90 - .012), (0, 0, -1), h, .0045)

if __name__ == '__main__':
    import json, sys
    m = Modelo('martillo'); H = MN.suave(MN.HM.lee()); g = json.load(open(f'{MN.HM.AQUI}/mano/gestos.json')); hD, hI = MN.par(m, H); h = m.hueso('maza', (0, 0, 0)); hum = {l: m.hueso('brazo' + c, (l * 1.0, 0, 0)) for l, c in ((1, 'D'), (-1, 'I'))}; MN.datos(m, H, g); PI = MN.huesospierna(m)
    for l, q in ((1, hD), (-1, hI)): q = MN.Mano(m, H, l, *q); q.hum = hum[l]; q.piel(); q.armadura(); q.manga()
    maza(m, h); [MN.pierna(m, *q) for q in PI]
    if 'forma' in sys.argv: m.cierra(64, 1, cerca=1, lejos=0, hornea=False)
    else: m.cierra(1536, 2 if 'rapido' in sys.argv else 16, cerca=.62, lejos=.24)
