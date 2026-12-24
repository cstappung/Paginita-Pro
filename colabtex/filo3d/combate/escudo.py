"""Escudo: más ancho y oscuro que el Vigía, detrás de un gran aro blindado que
deja las piernas a la vista (la pista de que se pasa por debajo)."""
from vigia import *

def aro_escudo(m, h, y=1.44, z=-.62, R=.60):
    P = lambda a, b, c=0: (a, y + b, z + c)
    # aro exterior de esmalte, con su luz
    m.torno([(R + .02, -.05), (R + .045, -.03), (R + .045, .03), (R + .02, .055), (R - .05, .055), (R - .075, .035), (R - .075, -.03), (R - .055, -.05)], P(0, 0), (0, 0, 1), h, 'esmalte', 72, cierra=True)
    m.torno([(R - .074, -.034), (R - .088, -.034), (R - .088, -.012), (R - .074, -.012)], P(0, 0), (0, 0, 1), h, 'luz', 72, cierra=True, brillo=1)
    # plato combado
    pf = [(0, -.085), (.10, -.083), (.22, -.072), (.36, -.050), (.49, -.022), (.53, -.010), (.53, .012), (.36, -.022), (.10, -.055), (0, -.057)]
    m.torno(pf, P(0, 0), (0, 0, 1), h, 'grafito', 56)
    # tres brazos, como los del ojo del Vigía, y tres placas entre ellos
    for k in range(3):
        a = -math.pi / 2 + k * 2 * math.pi / 3; c, s = math.cos(a), math.sin(a)
        m.tramo([(P(c * .15, s * .15, -.080), .062, .020, 5), (P(c * .34, s * .34, -.064), .050, .020, 5), (P(c * .54, s * .54, -.022), .074, .020, 5)], h, 'esmalte', seg=20, arriba=(0, 0, 1))
        m.tramo([(P(c * .22, s * .22, -.092), .016, .010, 5), (P(c * .47, s * .47, -.050), .016, .010, 5)], h, 'rojo' if k == 0 else 'metal', seg=12, arriba=(0, 0, 1))
        for q in (.27, .50): m.tornillo(P(c * q - s * .036, s * q + c * .036, -.072 + (q - .27) * .16), (0, 0, -1), h, .010); m.tornillo(P(c * q + s * .036, s * q - c * .036, -.072 + (q - .27) * .16), (0, 0, -1), h, .010)
        b = a + math.pi / 3; n = 9; g = .62
        for r0, r1, z0, z1, mat in ((.235, .345, -.082, -.062, 'metal'), (.370, .505, -.058, -.026, 'grafito')):
            v = []; f = []
            for i in range(n + 1):
                t = b - g + 2 * g * i / n; w = .085 / r0 if r0 < .3 else .03
                t = max(b - g + w, min(b + g - w, t)); C_, S_ = math.cos(t), math.sin(t)
                for r, zz in ((r0, z0 + .02), (r0 + .006, z0), (r1 - .006, z1), (r1, z1 + .02)): v.append(P(C_ * r, S_ * r, zz))
            for i in range(n):
                for q in range(4): f.append((i * 4 + q, i * 4 + (q + 1) % 4, i * 4 + 4 + (q + 1) % 4, i * 4 + 4 + q))
            f += [(0, 1, 2, 3), tuple(n * 4 + q for q in (3, 2, 1, 0))]; m.malla(v, f, h, mat)
    m.torno([(.175, -.088), (.165, -.112), (.125, -.112), (.115, -.088)], P(0, 0), (0, 0, 1), h, 'esmalte', 44, cierra=True)
    m.torno([(0, -.10), (.05, -.10), (.085, -.092), (.112, -.08), (0, -.07)], P(0, 0), (0, 0, 1), h, 'metal', 36)
    m.caja(.12, .016, .02, P(0, 0, -.103), h, 'luz', bisel=.004, brillo=2)
    for k in range(4):                             # abolladuras y remaches del borde
        a = k * math.pi / 2; m.caja(.11, .05, .13, P(math.cos(a) * R, math.sin(a) * R, .002), h, 'grafito', rot=(0, 0, a + math.pi / 2), bisel=.012)
    for s in (1, -1): m.caja(.05, .16, .05, P(s * .19, -.02, .03), h, 'metal', bisel=.012); m.cil(.014, .15, P(s * .19, -.02, .075), (0, 1, 0), h, 'goma', 14)

if __name__ == '__main__':
    import sys
    m = Modelo('escudo'); H, T, B, Y = humano(m, 1.22, 1.05, 'grafito'); cabeza_aro(m, H['cabeza'], 1.765 * 1.05, .118); aro_escudo(m, H['cosa'])
    # el pivote de «cosa» es el centro del escudo
    m.huesos[H['cosa']]['p'] = [0, 1.44, -.62]
    m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.56, lejos=.18)
