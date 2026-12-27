"""La Centella: un arpón de ballenero con el rayo del faro adentro. Rieles con
aisladores de loza, botella de Leyden al costado, manivela de dínamo y dos
cuernos de cobre entre los que salta la chispa."""
from comun import *
from fotonica import aro
YC = .0900; RI = .0165                                     # alto del arpón y a qué distancia van los rieles
BO = (-.0370, .1010, -.0600)                               # la botella

def loza(a, p, eje='z', n=3, r=.0092, hueso='raiz'):
    """Un aislador: platillos de loza apilados."""
    f = [(-n * .0030, 0), (-n * .0030, r * .55, .0006)]
    for i in range(n): z = (i - (n - 1) / 2) * .0058; f += [(z - .0022, r * .60), (z - .0009, r, .0009), (z + .0011, r, .0009), (z + .0024, r * .60)]
    return a.torno(f + [(n * .0030, r * .55, .0006), (n * .0030, 0)], 'crema', hueso, p, eje, seg=16)

def rayito(a, pts, r, hueso, mat='chispa'): return a.barre(pts, circ(0, 0, r, 5), mat, hueso, suave=1)

def disena():
    a = Arma('centella'); a.hueso('cargador', BO, suelto=True); a.hueso('manivela', (-.0250, .0840, .0320)); a.hueso('engrane', (-.0230, .0840, .0050)); a.hueso('arpon', (0, YC, 0)); a.hueso('arco1', (0, .1400, -.3000)); a.hueso('arco2', (0, .1400, -.3000)); a.hueso('arco3', (0, .1400, -.3000))
    mango(a, 'nogal', arm='hierro', med='laton'); guarda(a, 'laton'); gatillo(a, 'cobre')
    # --- caja y culata de lancha, con su ancla ---
    a.loft([dict(c=(0, .0720, -.0600), a=.0150, b=.0190, n=3), dict(c=(0, .0740, -.0200), a=.0190, b=.0250, n=3.2), dict(c=(0, .0760, .0300), a=.0195, b=.0265, n=3), dict(c=(0, .0760, .0800), a=.0155, b=.0200, n=2.6), dict(c=(0, .0720, .1200), a=.0135, b=.0170, n=2.2), dict(c=(0, .0620, .1800), a=.0165, b=.0290, n=2.3), dict(c=(0, .0520, .2500), a=.0190, b=.0440, n=2.5), dict(c=(0, .0490, .2860), a=.0185, b=.0480, n=2.6)], 'nogal', seg=28, tramos=5, tapas=.3)
    a.loft([dict(c=(0, .0490, .2850), a=.0198, b=.0494, n=2.7), dict(c=(0, .0482, .2950), a=.0190, b=.0486, n=2.7)], 'laton', seg=34, tramos=1, tapas=.15)
    for q in (-1, 1):
        zc, yc = .2280, .0560
        a.torno([(-.0012, .0062), (-.0012, .0082, .0004), (.0012, .0082, .0004), (.0012, .0062, .0004)], 'laton', 'raiz', (q * .0186, yc + .0190, zc), 'x', seg=22, cerrado=True).chica()
        a.placa([(zc - .0016, yc - .0170), (zc + .0016, yc - .0170), (zc + .0016, yc + .0120), (zc - .0016, yc + .0120)], .0022, 'laton', x=q * .0190, bisel=.0005); a.placa([(zc - .0095, yc + .0060), (zc + .0095, yc + .0060), (zc + .0095, yc + .0088), (zc - .0095, yc + .0088)], .0022, 'laton', x=q * .0190, bisel=.0005)
        a.barre([(q * .0192, yc - .0040, zc - .0165), (q * .0194, yc - .0135, zc - .0110), (q * .0194, yc - .0180, zc), (q * .0194, yc - .0135, zc + .0110), (q * .0192, yc - .0040, zc + .0165)], rect(-.0015, -.0012, .0015, .0012, .0004), 'laton', arriba=(1, 0, 0), suave=5)
        for s in (-1, 1): a.placa([(zc + s * .0195, yc - .0030), (zc + s * .0130, yc - .0040), (zc + s * .0172, yc + .0045)][::s], .0020, 'laton', x=q * .0190, bisel=.0004)
    # --- cama del arpón ---
    a.barra([(-.0125, .0720, .002), (.0125, .0720, .002), (.0125, .0880, .001), (.0075, .0880, .001), (.0062, .0825, .003), (-.0062, .0825, .003), (-.0075, .0880, .001), (-.0125, .0880, .001)], .0750, -.2450, 'hierro', bisel=.0010)
    a.placa([(.0700, .0800, .003), (.0900, .0800, .003), (.0880, .1080, .004), (.0740, .1080, .004)], .0240, 'laton', bisel=.0016); a.cil((0, YC, .0905), .0078, .0060, 'cobre', seg=26); a.tornillo((0, YC, .0935), .0050, 1, 'laton', eje='z')
    a.texto('CENTELLA', (.0194, .0640, .046), .0088, 'laton', lado=1, hondo=.0008)
    # --- arpón: asta, bobina, punta con aletas ---
    a.cil((0, YC, -.1500), .0042, .4300, 'cromo', 'arpon', seg=20); a.torno([(.0660, 0), (.0660, .0068, .001), (.0560, .0068, .001), (.0540, .0045, .001), (.0540, 0)], 'laton', 'arpon', (0, YC, 0), seg=22)
    a.torno([(-.3520, 0), (-.3520, .0068, .001), (-.3620, .0088, .001), (-.3700, .0088, .001), (-.3740, .0070, .001), (-.4300, .0004), (-.4310, 0)], 'cromo', 'arpon', (0, YC, 0), seg=22)
    for k in range(3):
        w = math.pi / 2 + k * 2 * math.pi / 3; a.barre([(q * math.cos(w), YC + q * math.sin(w), z) for q, z in ((.0060, -.3980), (.0150, -.3720), (.0230, -.3480))], rect(-.0028, -.0011, .0028, .0011, .0005), 'cromo', 'arpon', arriba=(math.cos(w), math.sin(w), 0), suave=5, escala=lambda t: 1.15 - .85 * t)
    a.resorte((0, YC, -.3200), .0066, .0013, .0520, 13, 'cobre', 'arpon'); a.cil((0, YC, -.3200), .0052, .0560, 'chispa', 'arpon', seg=14)
    for z in (-.2915, -.3485): a.torno([(z + .0024, .0040), (z + .0024, .0090, .0008), (z - .0024, .0090, .0008), (z - .0024, .0040)], 'laton', 'arpon', (0, YC, 0), seg=24, cerrado=True)
    # --- rieles, aros y aisladores ---
    for q in (-1, 1):
        a.cil((q * RI, YC + .0020, -.1850), .0030, .2100, 'cobre', seg=16)
        for z in (-.0850, -.2850): loza(a, (q * RI, YC + .0020, z), n=2, r=.0072)
    for z in (-.1150, -.1850, -.2500):
        aro(a, z + .0040, z - .0040, .0232, .0196, 'laton', b=.0010)
        for k in (0, 1): a.cil((0, YC + (1 - 2 * k) * .0170, z), .0026, .0080, 'laton', eje='y', seg=12)
        loza(a, (0, YC + .0290, z), 'y', 2, .0066)
    a.barre([(0, YC + .0350, -.1100), (0, YC + .0350, -.2540)], circ(0, 0, .0022, 10), 'cobre', suave=1)
    # --- cuernos: entre ellos salta la chispa ---
    for q in (-1, 1):
        loza(a, (q * .0215, YC + .0240, -.2850), 'y', 3, .0082); a.tubo([(q * .0165, YC + .0040, -.2800), (q * .0215, YC + .0120, -.2850), (q * .0215, YC + .0330, -.2850)], .0028, 'cobre', suave=5)
        a.tubo([(q * .0215, YC + .0330, -.2850), (q * .0170, YC + .0420, -.2900), (q * .0160, YC + .0520, -.2980), (q * .0240, YC + .0720, -.3120), (q * .0370, YC + .0900, -.3300)], .0026, 'cobre', suave=7, seg=12); a.bola((q * .0385, YC + .0925, -.3325), .0062, 'laton', seg=22)
    R = np.random.RandomState(4)
    for i, (y, z, w) in enumerate(((.1440, -.2990, .0145), (.1560, -.3070, .0190), (.1720, -.3220, .0290))):
        n = 7; rayito(a, [(-w + 2 * w * k / n, y + (0 if k in (0, n) else R.uniform(-.0050, .0060)), z + (0 if k in (0, n) else R.uniform(-.004, .004))) for k in range(n + 1)], .0009, f'arco{i + 1}')
    # --- botella de Leyden, acostada al costado ---
    x, y, z = BO
    a.torno([(-.0330, 0), (-.0330, .0170, .003), (.0250, .0170, .003), (.0300, .0110, .002), (.0300, 0)], 'vidrio', 'cargador', BO, seg=36)
    a.torno([(-.0345, .0150), (-.0345, .0182, .0010), (-.0240, .0182, .0010), (-.0240, .0168, .0004)], 'cobre', 'cargador', BO, seg=34, cerrado=True)
    a.torno([(.0260, 0), (.0260, .0135, .001), (.0360, .0135, .0014), (.0380, .0070, .001), (.0440, .0070, .0010), (.0460, 0)], 'laton', 'cargador', BO, seg=30); a.torno([(-.0345, 0), (-.0345, .0150, .001), (-.0390, .0140, .001), (-.0420, .0060, .001), (-.0460, .0060, .001), (-.0460, 0)], 'laton', 'cargador', BO, seg=30)
    a.cil((x, y, z), .0018, .0560, 'laton', 'cargador', seg=10); a.bola((x, y, z - .0040), .0058, 'chispa', 'cargador', seg=20)
    for k in range(5): w = k * 2 * math.pi / 5; rayito(a, [(x + q * math.cos(w + t), y + q * math.sin(w + t), z - .004 + d) for q, t, d in ((.0050, 0, 0), (.0085, .35, .0040), (.0105, -.15, -.0030), (.0150, .20, .0060 * (1 if k % 2 else -1)))], .0006, 'cargador')
    for dz in (-.0290, .0230):                                          # la cuna que la sujeta
        a.torno([(dz - .0030, .0186), (dz - .0030, .0206, .0006), (dz + .0030, .0206, .0006), (dz + .0030, .0186, .0006)], 'hierro', 'raiz', (x, y - .0010, z), seg=36, cerrado=True).deforma(lambda px, py, pz: np.array([px, min(py, y + .0040), pz]))
        a.barre([(x + .0170, y - .0080, z + dz), (-.0110, .0860, z + dz)], rect(-.0030, -.0024, .0030, .0024, .0008), 'hierro', suave=1)
    a.tubo([(x, y, z - .0440), (x + .0010, y - .0010, z - .0620), (-.0310, .0960, -.1700), (-.0290, .0980, -.2500), (-.0230, .0990, -.2800)], .0032, 'goma', suave=7, seg=12)
    # --- dínamo: manivela y engranes ---
    a.placa([(-.0160, .0640, .010), (-.0160, .1030, .010), (.0520, .1030, .010), (.0520, .0640, .010)], .0040, 'laton', x=-.0200, bisel=.0010)
    a.solido(dientes(.0320, .0840, .0165, 22), -.0252, -.0222, 'cobre', 'manivela', bisel=.0004, pasos=1, huecos=[circ(.0320 + .0088 * math.cos(w), .0840 + .0088 * math.sin(w), .0034, 14) for w in np.arange(5) * 2 * math.pi / 5]); a.solido(dientes(.0050, .0840, .0118, 15), -.0252, -.0222, 'cromo', 'engrane', bisel=.0004, pasos=1, huecos=[circ(.0050, .0840, .0040, 16)])
    a.cil((-.0300, .0840, .0320), .0042, .0160, 'cromo', 'manivela', 'x', seg=20); a.placa([(.0275, .0800, .004), (.0365, .0800, .004), (.0350, .1190, .003), (.0290, .1190, .003)], .0040, 'cromo', 'manivela', x=-.0365, bisel=.0010); a.cil((-.0410, .1150, .0320), .0022, .0090, 'cromo', 'manivela', 'x', seg=12)
    a.torno([(-.0420, 0), (-.0420, .0045, .001), (-.0480, .0066, .004), (-.0590, .0070, .004), (-.0640, .0040, .003), (-.0640, 0)], 'crema', 'manivela', (0, .1150, .0320), 'x', seg=20)
    # --- guardamano forrado en cuerda ---
    a.loft([dict(c=(0, .0620, -.0950), a=.0140, b=.0120, n=2.8), dict(c=(0, .0560, -.1200), a=.0175, b=.0170, n=2.4), dict(c=(0, .0555, -.1900), a=.0175, b=.0170, n=2.4), dict(c=(0, .0620, -.2180), a=.0135, b=.0110, n=2.6)], 'nogal', seg=30, tramos=4, tapas=.4)
    for i in range(9 if LOD.fino else 2): z = -.1240 - i * .0074; a.torno([(-.0034, .0170), (-.0024, .0194, .001), (.0024, .0194, .001), (.0034, .0170)], 'gamuza', 'raiz', (0, 0, 0), seg=26, cerrado=True).escala(1, .97, 1).mueve(0, .0556, z)
    # --- miras ---
    a.barre([(0, .1080, .0800), (0, .1270, .0800), (0, .1450, .0780)], rect(-.0034, -.0018, .0034, .0018, .0006), 'laton', arriba=(0, 0, 1), suave=3)
    a.solido(circ(0, .1560, .0116, 34), .0755, .0800, 'laton', eje='z', bisel=.0010, huecos=[circ(0, .1560, .0088, 32)])
    a.barre([(0, .1250, -.2350), (0, .1400, -.2380), (0, .1520, -.2380)], rect(-.0016, -.0012, .0016, .0012, .0004), 'laton', arriba=(0, 0, 1), suave=3); a.bola((0, .1560, -.2380), .0032, 'chispa', seg=16)
    a.punto('boca', 0, YC, -.4300); a.punto('mira', 0, .1560, .0778); a.punto('guion', 0, .1560, -.2380); a.punto('perno', 0, 0, 0)
    return a

if __name__ == '__main__': corre('centella', disena)
