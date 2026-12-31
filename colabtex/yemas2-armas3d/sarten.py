"""La Sartén de hierro: se empuña por el mango, que sigue el eje de las cachas."""
from comun import *

def disena():
    a = Arma('sarten'); P = lambda s, f=0, x=0: (x, g(s, f)[1], g(s, f)[0]); eje = (0, C, -S)
    # mango: de la argolla de abajo hasta la cazuela
    s_ = [(-.0800, .0075, .0095), (-.0620, .0092, .0125), (-.0200, .0100, .0140), (.0250, .0095, .0125), (.0700, .0085, .0105), (.1150, .0095, .0120), (.1400, .0120, .0190)]
    def ho(secs, mat, seg=24, suave=6, n=2.6):
        T = np.linspace(0, 1, (len(secs) - 1) * suave + 1 if LOD.fino else len(secs)); q = np.linspace(0, 1, len(secs)); from scipy.interpolate import PchipInterpolator as I; f = I(q, np.array(secs)); m = seg if LOD.fino else 8; w = np.linspace(0, 2 * math.pi, m, endpoint=False); sg = lambda v: np.sign(v) * np.abs(v) ** (2 / n); V_ = []; F = []
        for t in T: s, ax, b = f(t); V_ += [P(s, b * v, ax * u) for u, v in zip(sg(np.cos(w)), sg(np.sin(w)))]
        k = len(T); F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(k - 1) for j in range(m)]; V_ += [P(secs[0][0]), P(secs[-1][0])]; F += [(j, k * m, (j + 1) % m) for j in range(m)] + [((k - 1) * m + j, (k - 1) * m + (j + 1) % m, k * m + 1) for j in range(m)]
        p = Pieza(V_, F, mat); import taller
        if taller._volumen(p) < 0: p.f = [q[::-1] for q in p.f]
        return a.pon(p)
    ho(s_, 'hierro')
    ho([(-.0600, .0112, .0148), (-.0560, .0128, .0165), (-.0200, .0134, .0172), (.0250, .0128, .0158), (.0520, .0116, .0142), (.0560, .0102, .0126)], 'cuero', n=2.4)
    if LOD.fino:
        for i in range(11): s = -.0520 + i * .0098; a.barre([P(s, .0168 * math.sin(w) * (1 - .12 * (i > 7)), .0131 * math.cos(w)) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)], circ(0, 0, .0011, 6), 'cuero', arriba=eje, suave=2, cerrado=True)
    for s in (-.0610, .0570): a.barre([P(s, .0142 * math.sin(w), .0112 * math.cos(w)) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)], circ(0, 0, .0020, 10), 'laton', arriba=eje, suave=2, cerrado=True)
    a.barre([P(-.0900 + .0120 * math.cos(w), .0120 * math.sin(w)) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)], circ(0, 0, .0030, 10), 'hierro', arriba=(1, 0, 0), suave=2, cerrado=True)
    # cazuela: gira alrededor de x; el fondo mira a la izquierda (−x)
    c = P(.2320); a.torno([(-.0160, 0), (-.0160, .0800, .006), (.0180, .1000, .003), (.0215, .1010, .0015), (.0215, .0955, .0015), (.0170, .0940, .003), (-.0100, .0770, .010), (-.0100, 0)], 'hierro', c=c, eje='x', seg=72)
    a.torno([(-.0172, .0560), (-.0172, .0640, .0008), (-.0155, .0650), (-.0155, .0550)], 'hierro', c=c, eje='x', seg=56, cerrado=True)
    for q in (-1, 1): w = math.pi / 2 + R + q * 1.05; a.bola((.0190, c[1] + .1000 * math.sin(w), c[2] + .1000 * math.cos(w)), .0100, 'hierro', seg=16, esc=(.5, 1, 1))
    # restos del desayuno: un huevo frito marcado en relieve, y abolladuras
    t = np.linspace(0, 2 * math.pi, 44 if LOD.fino else 10, endpoint=False); r = .0340 + .0040 * np.sin(3 * t) + .0030 * np.sin(5 * t + 1); a.solido([(c[2] + k * math.cos(w), c[1] + k * math.sin(w)) for k, w in zip(r, t)], -.0185, -.0150, 'laton', bisel=.0012, pasos=3); a.bola((-.0180, c[1] + .003, c[2] + .002), .0130, 'yema', seg=26, esc=(.28, 1, 1))
    for k in range(3): w = 2.2 + k * .42; s, f = .1300 + .0060 * (k == 1), (k - 1) * .0100; a.cil(P(s, f, .0100), .0036, .0060, 'laton', eje='x', seg=14, bisel=.0014)
    a.punto('boca', *c); a.punto('mira', 0, .1, 0); a.punto('guion', 0, .1, -.1)
    return a

if __name__ == '__main__': corre('sarten', disena, tam=512)
