"""La Benedictina: fusil de ráfaga. Chapa estampada color mostaza, tres cañones
en atado que giran con cada bala y un tambor que es un panecillo con su huevo."""
from comun import *
YC = .0900; ZT, YT = -.1400, .0090

def disena():
    a = Arma('benedictina'); a.hueso('cerrojo'); a.hueso('palanca', (0, .1080, -.0700)); a.hueso('haz', (0, YC, -.3000)); a.hueso('cargador', (0, YT, ZT), suelto=True)
    mango(a, 'baquelita', arm='negro', med='laton'); guarda(a, 'negro'); gatillo(a, 'acero')
    # --- cajón de dos chapas ---
    c = a.placa([(-.2020, .0600, .004), (-.2020, .1060, .010), (-.1800, .1180, .012), (.0500, .1180, .014), (.0780, .1020, .012), (.0780, .0620, .010), (.0400, .0500, .006), (-.0900, .0500, .003), (-.0960, .0560, .003)], .0370, 'mostaza', bisel=.0050, pasos=4)
    a.corta(c, a.caja((.0180, .0940, -.0420), (.0100, .0170, .0620), 'mostaza', bisel=0, r=.004), a.caja((0, .0540, ZT), (.0220, .0160, .0480), 'mostaza', bisel=0, r=.003), bisel=.0009)
    a.placa([(-.2030, .0800), (.0790, .0800), (.0790, .0838), (-.2030, .0838)], .0384, 'mostaza', bisel=.0010)
    for q in (-1, 1):
        for i in range(4): a.solido(ranura(-.1640 + i * .0210, .0640, -.1640 + i * .0210, .0735, .0042, 6), .0178, .0196, 'mostaza', bisel=.0009).escala(x=q)
        for i in range(3): a.solido(ranura(-.1720 + i * .0220, .0920, -.1640 + i * .0220, .1060, .0040, 6), .0178, .0196, 'mostaza', bisel=.0009).escala(x=q)
        for z, y in ((.0660, .0720), (.0660, .1000), (-.1920, .0700), (-.1900, .0980), (.0180, .0600)): a.tornillo((q * .0186, y, z), .0032, q, 'acero', ang=z * 900)
    a.texto('BENEDICTINA', (-.0187, .0880, -.050), .0074, 'negro', lado=-1, hondo=.0004)
    a.cil((.0060, .0940, -.0420), .0098, .0760, 'cromo', 'cerrojo', seg=22, bisel=.0010)
    a.solido(circ(.0300, .0720, .0070, 24), .0176, .0200, 'acero', bisel=.0007); a.placa([(.0280, .0725, .002), (.0290, .0870, .002), (.0330, .0870, .002), (.0325, .0725, .002)], .0026, 'laton', x=-.0204, bisel=.0006)
    # manija de armar arriba, de lado
    a.placa([(-.1080, .1160, .003), (-.1080, .1215, .003), (-.0560, .1215, .003), (-.0560, .1160, .003)], .0130, 'acero', bisel=.0010); a.cil((-.0140, .1175, -.0700), .0032, .0200, 'acero', 'palanca', 'x', seg=14); a.torno([(-.0220, 0), (-.0220, .0046, .001), (-.0290, .0066, .004), (-.0360, .0050, .003), (-.0360, 0)], 'baquelita', 'palanca', (0, .1175, -.0700), 'x', seg=20)
    # --- tambor: panecillo tostado con huevo escalfado ---
    a.torno([(-.0200, .0), (-.0200, .0400, .005), (-.0130, .0455, .006), (-.0030, .0462, .002), (0, .0436, .002), (.0030, .0462, .002), (.0130, .0455, .006), (.0200, .0400, .005), (.0200, 0)], 'huevo', 'cargador', (0, YT, ZT), 'x', seg=48)
    a.torno([(-.0024, .0430), (-.0024, .0468, .0008), (.0024, .0468, .0008), (.0024, .0430)], 'laton', 'cargador', (0, YT, ZT), 'x', seg=48, cerrado=True)
    for q in (-1, 1):
        t = np.linspace(0, 2 * math.pi, 44 if LOD.fino else 10, endpoint=False); r = .0290 + .0024 * np.sin(3 * t + q) + .0016 * np.sin(5 * t + 1)
        a.solido([(ZT + k * math.cos(w), YT + k * math.sin(w)) for k, w in zip(r, t)], .0190, .0232, 'clara', 'cargador', bisel=.0026, pasos=4).escala(x=q); a.bola((q * .0220, YT + .0020, ZT + .0020), .0125, 'yema', 'cargador', seg=26, esc=(.55, 1, 1))
        for k in range(4): w = math.pi / 4 + k * math.pi / 2; a.tornillo((q * .0200, YT + .0365 * math.sin(w), ZT + .0365 * math.cos(w)), .0028, q, 'laton', 'cargador', ang=k * 37)
    a.caja((0, .0545, ZT), (.0200, .0240, .0440), 'acero', 'cargador', bisel=.0010, r=.003); a.placa([(-.1000, .0560), (-.0940, .0560), (-.0935, .0380, .003), (-.0985, .0370, .003)], .0100, 'acero', bisel=.0010)
    # --- guardamanos y los tres cañones ---
    gm = a.loft([dict(c=(0, .0850, -.198), a=.0215, b=.0245, n=3), dict(c=(0, .0850, -.225), a=.0235, b=.0255, n=2.8), dict(c=(0, .0850, -.300), a=.0230, b=.0250, n=2.8), dict(c=(0, .0860, -.340), a=.0205, b=.0220, n=2.6)], 'mostaza', seg=36, tramos=3, tapas=.12)
    if LOD.fino: a.corta(gm, *[a.solido(huevo(-.222 - i * .0300, .0920, .0074, 1.4, giro_=math.pi / 2, n=18), -.03, .03, 'mostaza', bisel=0) for i in range(4)], bisel=.0009); a.cil((0, YC, -.2650), .0186, .1300, 'interior', seg=18)
    for i in range(6): a.loft([dict(c=(0, .0745, -.2160 - i * .0190), a=.0212, b=.0162, n=2.6), dict(c=(0, .0745, -.2240 - i * .0190), a=.0212, b=.0162, n=2.6)], 'baquelita', seg=24, tramos=1, tapas=.2)
    for k in range(3): w = math.pi / 2 + k * 2 * math.pi / 3; a.cano(YC + .0108 * math.sin(w), .0076, .0044, -.200, -.4700, 'acero', 'haz', x=.0108 * math.cos(w), seg=20, bisel=.0009)
    tri = lambda r: [(r * math.cos(math.pi / 2 + k * 2 * math.pi / 3 + d) * (1 if d else 1.0), YC + r * math.sin(math.pi / 2 + k * 2 * math.pi / 3 + d), .006) for k in range(3) for d in (-.42, .42)]
    for z in (-.3780, -.4520): a.barra(tri(.0222), z + .0050, z - .0050, 'laton', 'haz', bisel=.0010)
    a.cil((0, YC, -.4100), .0034, .1300, 'negro', 'haz', seg=12); a.torno([(-.3400, .0150), (-.3400, .0222, .0015), (-.3560, .0222, .0015), (-.3560, .0190), (-.3500, .0186)], 'negro', c=(0, YC, 0), seg=36, cerrado=True)
    # --- miras ---
    a.placa([(-.3420, .1080), (-.3540, .1080), (-.3530, .1300, .002), (-.3430, .1300, .002)], .0060, 'negro', bisel=.0010); a.solido(huevo(0, .1400, .0112, 1.12, n=30), -.3455, -.3505, 'negro', eje='z', bisel=.0008, huecos=[huevo(0, .1400, .0092, 1.12, n=30)]); a.torno([(.1295, 0), (.1295, .0013), (.1385, .0009), (.1385, 0)], 'acero', c=(0, 0, -.3480), eje='y', seg=12); a.bola((0, .1405, -.3480), .0019, 'yema', seg=14)
    a.placa([(.0540, .1140), (.0180, .1140), (.0240, .1290, .004), (.0500, .1290, .004)], .0150, 'negro', bisel=.0012); a.solido(huevo(0, .1400, .0098, 1.10, n=30), .0400, .0445, 'negro', eje='z', bisel=.0008, huecos=[huevo(0, .1405, .0062, 1.10, n=30)])
    # --- culata de chapa con hueco de huevo ---
    a.placa([(.0700, .1010, .004), (.0700, .0640, .004), (.1300, .0560, .03), (.2350, .0060, .008), (.2700, .0060, .006), (.2700, .1010, .010), (.2000, .1080, .03)], .0230, 'mostaza', bisel=.0050, pasos=4, huecos=[huevo(.1950, .0650, .0220, 1.25, giro_=math.pi / 2 - .15, n=34)])
    a.placa([(.2690, .0030, .004), (.2690, .1040, .006), (.2820, .1040, .008), (.2820, .0030, .006)], .0270, 'goma', bisel=.0030, pasos=3)
    a.punto('boca', 0, YC + .0108, -.4700); a.punto('expulsa', .021, .0940, -.042); a.punto('mira', 0, .1405, .0422); a.punto('guion', 0, .1405, -.3480); a.extra['recorrido'] = .056
    return a

if __name__ == '__main__': corre('benedictina', disena)
