"""El Omelet: fusil de asalto de acero estampado y nogal. El cargador curvo deja ver
las yemas por unas ventanas ovaladas y el bocacha es un tenedor de cuatro dientes."""
from comun import *
YC = .0900

def disena():
    a = Arma('omelet'); a.hueso('cerrojo'); a.hueso('cargador', suelto=True); a.hueso('bala', padre='cargador', suelto=True); a.hueso('palanca', (.0170, .0720, .012))
    mango(a, 'nogal', med='laton'); guarda(a); gatillo(a, 'acero')
    # --- cajón ---
    c = a.placa([(-.155, .0570, .003), (-.155, .0980, .002), (.088, .0980, .002), (.088, .0600, .006), (.0700, .0500, .006), (-.0900, .0500, .003), (-.0940, .0440, .003), (-.1530, .0440, .003)], .0330, 'pavon', bisel=.0026, pasos=3)
    a.corta(c, a.caja((.0150, .0890, -.0480), (.0090, .0150, .0700), 'pavon', bisel=0, r=.003), a.caja((0, .0440, -.1235), (.0245, .0200, .0480), 'pavon', bisel=0, r=.004), bisel=.0008)
    for q in (-1, 1):                                                    # nervios estampados
        a.solido(ranura(-.0120, .0600, .0560, .0600, .0032), .0155, .0174, 'pavon', bisel=.0008).escala(x=q); a.solido(ranura(-.1420, .0640, -.1060, .0640, .0055), .0155, .0172, 'pavon', bisel=.0008).escala(x=q)
        for z, y in ((-.1460, .0920), (-.0900, .0560), (.0720, .0660), (.0760, .0900)): a.cil((q * .0166, y, z), .0032, .0020, 'acero', eje='x', seg=14, bisel=.0008)
    a.texto('OMELET', (-.0167, .0740, -.060), .0080, 'laton', lado=-1, hondo=.0004); a.solido(huevo(.0360, .0800, .0080, giro_=math.pi / 2), -.0180, -.0160, 'laton', bisel=.0006); a.solido(circ(.0350, .0800, .0036, 18), -.0186, -.0170, 'yema', bisel=.0008)
    # tapa de arriba con costillas
    tp = lambda e: [(-.0145 - e, .0960), (.0145 + e, .0960), (.0145 + e, .1060, .008), (.0085, .1160 + e, .008), (-.0085, .1160 + e, .008), (-.0145 - e, .1060, .008)]
    a.barra(tp(0), .0850, -.1220, 'pavon', bisel=.0016)
    for i in range(6): a.barra(tp(.0013), .0760 - i * .0130, .0700 - i * .0130, 'pavon', bisel=.0012)
    a.caja((0, .1080, .0890), (.0120, .0110, .0080), 'acero', bisel=.0020, r=.003)
    # selector
    a.placa([(.0170, .0670, .003), (.0170, .0770, .003), (-.0280, .0760, .002), (-.0280, .0730, .002)], .0022, 'acero', 'palanca', x=.0182, bisel=.0006); a.caja((.0205, .0745, -.0260), (.0050, .0050, .0040), 'acero', 'palanca', bisel=.0008, r=.001); a.cil((.0185, .0720, .012), .0048, .0050, 'acero', 'palanca', 'x', seg=18)
    # cerrojo con su manija
    a.cil((.0045, .0890, -.0440), .0098, .0780, 'cromo', 'cerrojo', seg=22, bisel=.0010); a.barre([(.0110, .0925, -.0640), (.0220, .0930, -.0640), (.0290, .0950, -.0650), (.0360, .0985, -.0665)], circ(0, 0, .0034, 12), 'acero', 'cerrojo', suave=4); a.bola((.0370, .0990, -.0667), .0062, 'laton', 'cerrojo', seg=18, esc=(1.2, 1, 1))
    # --- cargador curvo ---
    arco = [(0, .0560 - i * .0216, -.1215 - .0016 * i ** 1.75) for i in range(8)]; a.barre(arco, rect(-.0112, -.0195, .0112, .0195, .003), 'acero', 'cargador', arriba=(0, 0, 1), suave=3)
    for q in (-1, 1):
        a.barre([(q * .0112, y, z + .0118) for _, y, z in arco[1:]], rect(-.0010, -.0022, .0010, .0022), 'acero', 'cargador', arriba=(0, 0, 1), suave=3)
        for i in range(5): _, y, z = arco[i + 2]; a.solido(huevo(z - .0045, y + .0060, .0064, 1.28, giro_=.12 * i, n=18), .0104, .0121, 'laton', 'cargador', bisel=.0004, huecos=[huevo(z - .0045, y + .0060, .0047, 1.28, giro_=.12 * i, n=16)]).escala(x=q); a.solido(huevo(z - .0045, y + .0060, .0048, 1.28, giro_=.12 * i, n=16), .0104, .0117, 'yema', 'cargador', bisel=.0011).escala(x=q)
    _, y, z = arco[-1]; a.caja((0, 0, 0), (.0262, .0070, .0440), 'pavon', 'cargador', bisel=.0014, r=.003).gira('x', 26).mueve(0, y - .0020, z - .0006)
    bala(a, (0, .0585, -.1200), .0050, .036)
    a.placa([(-.0990, .0440), (-.0930, .0440), (-.0915, .0300, .003), (-.0970, .0290, .003)], .0100, 'acero', bisel=.0010)
    # --- guardamanos con respiraderos de huevo ---
    gm = a.loft([dict(c=(0, .0800, -.153), a=.0180, b=.0195, n=3.2), dict(c=(0, .0795, -.180), a=.0208, b=.0215, n=2.9), dict(c=(0, .0795, -.255), a=.0214, b=.0222, n=2.8), dict(c=(0, .0800, -.310), a=.0192, b=.0200, n=2.9)], 'nogal', seg=32, tramos=3, tapas=.10)
    if LOD.fino: a.corta(gm, *[a.solido(huevo(-.196 - i * .030, .0860, .0058, 1.5, giro_=math.pi / 2, n=16), -.03, .03, 'nogal', bisel=0) for i in range(4)], bisel=.0008, pasos=2); a.cil((0, .0840, -.235), .0130, .1500, 'interior', seg=16)
    a.loft([dict(c=(0, .1090, -.150), a=.0135, b=.0100, n=2.4), dict(c=(0, .1095, -.200), a=.0145, b=.0108, n=2.4), dict(c=(0, .1090, -.298), a=.0125, b=.0098, n=2.4)], 'nogal', seg=26, tramos=3, tapas=.12)
    for z in (-.1535, -.3120): a.barra([(-.0215, .0790, .014), (0, .0560, .016), (.0215, .0790, .014), (.0165, .1130, .010), (0, .1220, .010), (-.0165, .1130, .010)], z + .0035, z - .0035, 'pavon', bisel=.0012)
    # --- cañón, tubo de gases, mira ---
    a.cano(YC, .0084, .0044, -.150, -.470, 'acero', seg=26, bisel=.0010); a.cil((0, .1120, -.3400), .0066, .0700, 'acero', seg=20)
    a.placa([(-.3560, .0800, .003), (-.3560, .1190, .003), (-.3740, .1210, .003), (-.3920, .1060, .006), (-.4000, .0800, .003)], .0190, 'pavon', bisel=.0020); a.cil((0, YC, -.4120), .0112, .0280, 'pavon', seg=24, bisel=.0012)
    a.placa([(-.3590, .1180), (-.3735, .1180), (-.3705, .1260, .001), (-.3620, .1260, .001)], .0100, 'pavon', bisel=.0008); a.solido(huevo(0, .1345, .0112, 1.12, n=30), -.3640, -.3690, 'pavon', eje='z', bisel=.0008, huecos=[huevo(0, .1345, .0092, 1.12, n=30)])
    a.torno([(.1240, 0), (.1240, .0013), (.1330, .0009), (.1330, 0)], 'acero', c=(0, 0, -.3665), eje='y', seg=12); a.bola((0, .1350, -.3665), .0019, 'yema', seg=14)
    # el tenedor
    a.torno([(-.448, .0084), (-.448, .0118, .001), (-.468, .0124, .002), (-.476, .0112, .002), (-.476, .0060)], 'cromo', c=(0, YC, 0), seg=28)
    for k in range(4): w = math.pi / 4 + k * math.pi / 2; r = [(-.468, .0088), (-.484, .0100), (-.504, .0122), (-.522, .0122), (-.536, .0104)]; a.barre([(q * math.cos(w), YC + q * math.sin(w), z) for z, q in r], rect(-.0030, -.0013, .0030, .0013, .001), 'cromo', arriba=(math.cos(w), math.sin(w), 0), suave=4, escala=lambda w: 1.15 - .8 * w ** 2.2)
    # --- alza ---
    a.placa([(.0560, .1140), (.0120, .1140), (.0180, .1230, .004), (.0520, .1230, .004)], .0170, 'pavon', bisel=.0012); a.solido(huevo(0, .1345, .0098, 1.10, n=30), .0420, .0465, 'pavon', eje='z', bisel=.0008, huecos=[huevo(0, .1350, .0062, 1.10, n=30)]); a.cil((.0110, .1190, .0350), .0042, .0050, 'laton', eje='x', seg=18, bisel=.0008)
    # --- culata ---
    a.loft([dict(c=(0, .0790, .084), a=.0142, b=.0180, n=3), dict(c=(0, .0770, .120), a=.0140, b=.0170, n=2.6), dict(c=(0, .0700, .185), a=.0165, b=.0260, n=2.5), dict(c=(0, .0600, .250), a=.0185, b=.0400, n=2.7), dict(c=(0, .0560, .288), a=.0188, b=.0480, n=2.9)], 'nogal', seg=30, tramos=3, tapas=.06)
    a.loft([dict(c=(0, .0558, .2895), a=.0194, b=.0488, n=2.9), dict(c=(0, .0550, .2990), a=.0186, b=.0480, n=2.9)], 'acero', seg=30, tramos=1, tapas=.15); a.barra([(-.0155, .0780, .006), (0, .0590, .008), (.0155, .0780, .006), (.0150, .0970, .005), (-.0150, .0970, .005)], .0930, .0840, 'pavon', bisel=.0014)
    a.barre([(-.0170, .0760, .2100), (-.0260, .0760, .2100), (-.0260, .0520, .2160), (-.0180, .0520, .2160)], circ(0, 0, .0017, 8), 'acero', suave=4)
    a.punto('boca', 0, YC, -.538); a.punto('expulsa', .019, .0900, -.045); a.punto('mira', 0, .1350, .0440); a.punto('guion', 0, .1350, -.3665); a.extra['recorrido'] = .058
    return a

if __name__ == '__main__': corre('omelet', disena)
