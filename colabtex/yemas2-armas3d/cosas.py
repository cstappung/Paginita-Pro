"""Lo que no es arma: el huevo duro que se lanza, la gallina de cuerda y la botella."""
import sys
from comun import *

def duro():
    """Parado sobre el eje y, 6 cm: la mano lo agarra por la guata."""
    a = Arma('duro'); a.hueso('seguro', (.0060, .0300, 0), suelto=True); a.hueso('palanca', (0, .0350, .0050), suelto=True)
    pf = lambda k: [(-.0300 * k, 0)] + [(y * k, r * k, .004) for y, r in ((-.0290, .0080), (-.0230, .0170), (-.0080, .0222), (.0080, .0200), (.0220, .0120), (.0290, .0050))] + [(.0300 * k, 0)]
    a.torno(pf(.965), 'clara', eje='y', seg=40)
    c = a.torno([(-.0300, 0), (-.0290, .0080, .004), (-.0230, .0170, .006), (-.0080, .0222, .012), (-.0010, .0223)] + [(-.0010, .0212), (-.0080, .0211, .010), (-.0225, .0158, .006), (-.0280, .0070, .003), (-.0286, 0)], 'huevo', eje='y', seg=60)
    if LOD.fino: c.deforma(lambda x, y, z: (x, y + max(0, (y + .012) / .011) * (.0042 * math.sin(3 * math.atan2(z, x)) + .0030 * abs((math.atan2(z, x) * 5 / math.pi) % 2 - 1) - .0015 + .0026 * math.sin(7 * math.atan2(z, x) + 1)), z))
    a.torno([(.0225, 0), (.0225, .0125, .001), (.0280, .0110, .002), (.0290, .0072, .001), (.0370, .0072, .001), (.0385, .0050, .001), (.0385, 0)], 'laton', eje='y', seg=30); a.torno([(-.0045, .0210), (-.0045, .0236, .0006), (-.0015, .0236, .0006), (-.0015, .0210)], 'laton', eje='y', seg=44, cerrado=True)
    a.barre([(0, .0385, -.0040), (0, .0395, .0080), (0, .0360, .0150), (0, .0220, .0205), (0, .0050, .0262), (0, -.0120, .0262)], rect(-.0050, -.0009, .0050, .0009, .0004), 'acero', 'palanca', arriba=(1, 0, 0), suave=5)
    a.cil((0, .0335, 0), .0012, .0220, 'acero', 'seguro', 'x', seg=8); a.barre([(.0210 + .0105 * math.cos(w), .0335 + .0105 * math.sin(w), 0) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)], circ(0, 0, .0011, 8), 'acero', 'seguro', arriba=(0, 0, 1), suave=2, cerrado=True)
    a.punto('boca', 0, 0, 0); return a

def gallina():
    """Mira a −z, parada en y=0, 13 cm de alto."""
    a = Arma('gallina'); a.hueso('cabeza', (0, .0820, -.0260)); a.hueso('alaIzq', (-.0300, .0640, -.0060)); a.hueso('alaDer', (.0300, .0640, -.0060)); a.hueso('llave', (0, .0560, .0420)); a.hueso('pataIzq', (-.0140, .0300, 0)); a.hueso('pataDer', (.0140, .0300, 0))
    a.loft([dict(c=(0, .0840, .0600), a=.0040, b=.0120, n=2), dict(c=(0, .0700, .0400), a=.0200, b=.0230, n=2), dict(c=(0, .0560, .0100), a=.0310, b=.0290, n=2), dict(c=(0, .0550, -.0160), a=.0300, b=.0290, n=2), dict(c=(0, .0640, -.0360), a=.0190, b=.0210, n=2), dict(c=(0, .0700, -.0440), a=.0080, b=.0090, n=2)], 'crema', seg=36, tramos=6, tapas=.4)
    a.barre([(0, .0270, .0200), (0, .0262, 0), (0, .0300, -.0260), (0, .0420, -.0420), (0, .0600, -.0475)], rect(-.0016, -.0010, .0016, .0010), 'laton', arriba=(1, 0, 0), suave=5)
    for q, h in ((-1, 'alaIzq'), (1, 'alaDer')):
        for k in range(3): a.solido(huevo(.0130 + k * .0070, .0560 + k * .0040, .0140 - k * .0025, 1.5, giro_=-1.25), .0300 + k * .0016, .0322 + k * .0016, ('rojo', 'mostaza', 'laton')[k], h, bisel=.0009).escala(x=q)
        a.cil((q * .0330, .0640, -.0060), .0032, .0060, 'laton', h, 'x', seg=14, bisel=.001); p = 'pataIzq' if q < 0 else 'pataDer'; a.cil((q * .0140, .0170, 0), .0024, .0260, 'laton', p, 'y', seg=12)
        for d in (-.5, 0, .5): a.barre([(q * .0140, .0036, .0030), (q * .0140 + .010 * math.sin(d), .0034, -.0100 * math.cos(d)), (q * .0140 + .020 * math.sin(d), .0016, -.0210 * math.cos(d))], circ(0, 0, .0018, 8), 'laton', p, suave=3)
        a.torno([(q * .0128, 0), (q * .0128, .0052, .0008), (q * .0146, .0044, .0006), (q * .0146, 0)], 'laton', 'cabeza', (0, .0990, -.0420), 'x', seg=18); a.bola((q * .0146, .0990, -.0420), .0030, 'negro', 'cabeza', seg=12, esc=(.5, 1, 1))
    for k, w in enumerate((-.5, -.17, .17, .5)): a.solido(huevo(.0660, .0980, .0085, 1.9, giro_=-.7 + k * .28), -.0022 + k * .0012, -.0010 + k * .0012, ('rojo', 'mostaza')[k % 2], bisel=.0004)
    a.loft([dict(c=(0, .0700, -.0260), a=.0170, b=.0110, n=2), dict(c=(0, .0820, -.0300), a=.0145, b=.0130, n=2), dict(c=(0, .0960, -.0370), a=.0140, b=.0150, n=2)], 'crema', 'cabeza', seg=28, tramos=4, tapas=.2); a.bola((0, .0980, -.0390), .0146, 'crema', 'cabeza', seg=26, esc=(.95, 1.02, 1.05))
    for k, (z, y, r) in enumerate(((-.0500, .1120, .0050), (-.0420, .1155, .0062), (-.0330, .1140, .0055))): a.solido(circ(z, y, r, 20), -.0016, .0016, 'rojo', 'cabeza', bisel=.0007)
    a.torno([(-.0530, 0), (-.0530, .0052, .001), (-.0600, .0030, .001), (-.0660, .0004), (-.0660, 0)], 'mostaza', 'cabeza', (0, .0965, 0), seg=16); a.bola((0, .0860, -.0530), .0040, 'rojo', 'cabeza', seg=14, esc=(.6, 1.6, .7))
    a.cil((0, .0560, .0480), .0030, .0240, 'acero', 'llave', seg=12)
    for q in (-1, 1): a.barre([(q * (.0100 + .0085 * math.cos(w)), .0560 + .0085 * math.sin(w), .0610) for w in np.linspace(0, 2 * math.pi, 14, endpoint=False)], rect(-.0017, -.0012, .0017, .0012, .0005), 'acero', 'llave', arriba=(0, 0, 1), suave=2, cerrado=True)
    a.punto('boca', 0, .056, 0); return a

def botella():
    """Mejora que se bebe: 17 cm, el cuello hacia arriba, el origen al centro."""
    a = Arma('botella'); a.hueso('tapa', (0, .0850, 0), suelto=True)
    a.torno([(-.0850, 0), (-.0850, .0240, .004), (-.0780, .0285, .006), (-.0500, .0300, .02), (-.0100, .0285, .02), (.0200, .0190, .018), (.0420, .0115, .01), (.0740, .0100, .003), (.0760, .0122, .001), (.0830, .0122, .001), (.0840, .0088, .001), (.0840, 0)], 'vidrio', eje='y', seg=44)
    a.torno([(-.0810, 0), (-.0810, .0215, .004), (-.0760, .0262, .006), (-.0500, .0276, .02), (-.0100, .0262, .018), (.0180, .0172, .014), (.0300, .0130), (.0300, 0)], 'yema', eje='y', seg=36)
    a.torno([(-.0560, .0298), (-.0560, .0306, .0002), (-.0200, .0299, .0002), (-.0200, .0290)], 'crema', eje='y', seg=44, cerrado=True)
    for q in (-1, 1): a.solido(huevo(0, -.0380, .0100, 1.3), .0288, .0316, 'laton', eje='z', bisel=.0006).escala(z=q)
    t = np.linspace(0, 2 * math.pi, 84 if LOD.fino else 10, endpoint=False); a.solido([((.0150 + .0011 * math.cos(21 * w)) * math.cos(w), (.0150 + .0011 * math.cos(21 * w)) * math.sin(w)) for w in t], .0780, .0815, 'laton', 'tapa', 'y', bisel=.0004); a.cil((0, .0835, 0), .0134, .0070, 'laton', 'tapa', 'y', seg=36, bisel=.0016)
    a.punto('boca', 0, .0850, 0); return a

COSAS = dict(duro=duro, gallina=gallina, botella=botella)
if __name__ == '__main__':
    for k in sys.argv[1:] or COSAS: corre(k, COSAS[k], tam=512)
