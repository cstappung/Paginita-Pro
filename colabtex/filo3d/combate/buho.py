"""Búho: el vigilante de La Penumbra. Zancudo, con un foco por cara y capa de
plumas de lata. Lo que su foco no toca, no lo ve."""
import sys
from ronin import *

def foco(m, h, y):
    """La cabeza: un reflector con visera, dos orejas y rejilla."""
    m.torno([(0, .150), (.060, .148), (.112, .120), (.150, .070), (.176, .0), (.190, -.075), (.196, -.082), (.190, -.092), (.178, -.088), (.170, -.070), (.150, -.015), (.110, .040), (.050, .066), (0, .072)], (0, y, .02), (0, 0, 1), h, 'grafito', 56)
    m.torno([(.196, -.098), (.206, -.094), (.206, -.050), (.194, -.046), (.186, -.050), (.186, -.094)], (0, y, .02), (0, 0, 1), h, 'laton', 56, cierra=True)
    m.torno([(0, -.052), (.080, -.056), (.140, -.064), (.180, -.078), (.180, -.070), (.140, -.050), (0, -.030)], (0, y, .02), (0, 0, 1), h, 'luz', 48, brillo=2)      # el vidrio
    m.torno([(.030, -.030), (.036, -.070), (.030, -.074), (.0, -.074)], (0, y, .02), (0, 0, 1), h, 'metal', 24)
    for k in range(3): a = k * 2.094 + .52; m.tramo([((math.cos(a) * .03, y + math.sin(a) * .03, -.050), .006, .005, 3), ((math.cos(a) * .188, y + math.sin(a) * .188, -.066), .006, .005, 3)], h, 'metal', seg=8)
    m.torno([(.206, -.10), (.212, -.10), (.212, -.24), (.206, -.24)], (0, y + .012, .02), (0, 0, 1), h, 'grafito', 40, arco=None, cierra=True)
    for s in (1, -1):    # orejas: tres plumas de lata cada una
        for k in range(3): m.tramo([((s * (.095 + .026 * k), y + .165 - .024 * k, .02 + .02 * k), .026, .008, 3), ((s * (.140 + .036 * k), y + .262 - .036 * k, .05 + .02 * k), .020, .006, 3), ((s * (.166 + .044 * k), y + .350 - .056 * k, .09 + .02 * k), .002, .002, 3)], h, 'laton' if k == 0 else 'grafito', seg=10)
        m.cil(.046, .040, (s * .186, y, .045), (1, 0, 0), h, 'metal', 24); m.cil(.026, .052, (s * .188, y, .045), (1, 0, 0), h, 'laton', 20)
    for k in range(6): m.caja(.16 - .012 * k, .006, .018, (0, y - .05 + .022 * k, .165 - .006 * abs(k - 2)), h, 'metal', bisel=.002)
    m.torno([(.030, -.14), (.040, -.13), (.030, -.12), (.040, -.10), (.030, -.09), (.040, -.07)], (0, y - .09, .03), (0, 1, 0), h, 'goma', 18); m.caja(.085, .05, .10, (0, y - .205, .03), h, 'metal', bisel=.008)

def capa(m, H, y):
    """Plumas de lata en cinco hileras, sobre hombros y espalda."""
    for k in range(5):
        n = 13 + k; r = .155 + .046 * k; yy = y - .070 * k
        for i in range(n):
            a = -.62 + (math.pi + 1.24) * i / (n - 1); c, s = math.cos(a), math.sin(a); w = .034 + .004 * k; l = .15 + .016 * k + .02 * (i % 2)
            hu = H['torso'] if abs(c) < .80 or k < 2 else H['brazoD' if c > 0 else 'brazoI']
            m.tramo([((c * r * 1.05, yy + .02, s * r * .82 + .01), w * .6, .005, 3.4, -a + 1.57), ((c * (r + .016) * 1.05, yy - l * .5, s * (r + .016) * .82 + .01), w, .006, 3.4, -a + 1.57), ((c * (r + .034) * 1.05, yy - l, s * (r + .034) * .82 + .01), .004, .003, 3, -a + 1.57)], hu, 'laton' if (i + 2 * k) % 7 == 0 else 'grafito' if k % 2 else 'metal', seg=10, arriba=(0, 0, 1))

if __name__ == '__main__':
    e = 1.12; m = Modelo('buho'); H, T, B, Y = humano(m, .90, e, 'grafito'); y = 1.79 * e
    foco(m, H['cabeza'], y); capa(m, H, 1.53 * e); rifle(m, H['cosa'])
    m.caja(.16, .20, .11, (0, 1.33 * e, .20), H['torso'], 'grafito', bisel=.014); m.cil(.045, .16, (0, 1.20 * e, .22), (1, 0, 0), H['torso'], 'laton', 20)      # la batería
    m.tubo([(.06, 1.42 * e, .22), (.12, 1.55 * e, .24), (.09, y - .10, .16), (.03, y - .03, .15)], .012, H['torso'], 'goma', 18, 8)
    m.cierra(1024, 2 if 'rapido' in sys.argv else 16, cerca=.55, lejos=.17)
