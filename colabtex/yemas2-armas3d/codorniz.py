"""La Codorniz: revólver que se quiebra hacia abajo. Tambor con acanaladuras de
huevo, cachas pecosas y un recargador que es un cartoncito de seis."""
from comun import *
YC = .0985; YT = .0840; RT = .0145; ZT = -.0325

def seis(k): w = math.pi / 2 + k * math.pi / 3; return RT * math.cos(w), YT + RT * math.sin(w), w

def disena():
    a = Arma('codorniz'); B = (0, .0560, -.0780); a.hueso('basculante', B); a.hueso('tambor', (0, YT, ZT), 'basculante'); a.hueso('estrella', (0, YT, -.0140), 'tambor'); a.hueso('casquillos', (0, YT, -.0140), 'tambor', suelto=True); a.hueso('cargador', (0, YT, -.0140), 'tambor', suelto=True); a.hueso('martillo', (0, .0760, .0160))
    mango(a, 'codorniz', arm='acero', med='laton'); guarda(a, 'acero'); gatillo(a, 'laton')
    # --- armazón ---
    a.placa([(-.0880, .0500, .004), (-.0880, .0610, .006), (-.0620, .0610, .003), (-.0560, .0580, .004), (-.0080, .0590, .004), (-.0090, .1040, .003), (.0050, .1040, .006), (.0180, .0880, .008), (.0300, .0700, .010), (.0300, .0500, .004)], .0200, 'acero', bisel=.0024, pasos=3)
    a.solido(circ(0, YT, .0225, 40), .0060, -.0085, 'acero', eje='z', bisel=.0030, pasos=3); a.cil((0, *B[1:]), .0082, .0240, 'acero', eje='x', seg=26, bisel=.0012)
    for q in (-1, 1): a.tornillo((q * .0120, B[1], B[2]), .0048, q, 'laton'); a.tornillo((q * .0100, .0640, .0140), .0028, q, 'laton'); a.solido(huevo(.0060, .0770, .0070, 1.4, giro_=.5), .0096, .0108, 'laton', bisel=.0005).escala(x=q)
    # martillo
    a.placa([(.0110, .0740, .004), (.0110, .0980, .002), (.0150, .1020, .002), (.0230, .1080, .004), (.0360, .1130, .003), (.0370, .1100, .002), (.0260, .0980, .006), (.0220, .0740, .006)], .0072, 'laton', 'martillo', bisel=.0012, pasos=3)
    # --- cañón y puente, giran juntos ---
    s = 'basculante'
    a.placa([(-.0580, .0620, .004), (-.0580, .1100, .003), (-.0800, .1120, .01), (-.2200, .1080, .003), (-.2200, .0880, .004), (-.1000, .0800, .02), (-.0920, .0640, .006)], .0150, 'acero', s, bisel=.0030, pasos=3)
    a.cano(YC, .0098, .0052, -.0560, -.2280, 'acero', s, seg=32, bisel=.0012); a.torno([(-.2140, .0090), (-.2140, .0118, .001), (-.2240, .0118, .001), (-.2240, .0090)], 'laton', s, (0, YC, 0), seg=32, cerrado=True)
    a.placa([(.0020, .1090, .003), (.0020, .1170, .003), (-.0700, .1170, .004), (-.2100, .1130, .003), (-.2100, .1070, .001), (-.0620, .1090, .001)], .0110, 'acero', s, bisel=.0014)
    if LOD.fino:
        for i in range(12): a.caja((0, .1168 - i * .00028, -.0820 - i * .0098), (.0070, .0012, .0050), 'negro', s, bisel=.0003).chica()
        for q in (-1, 1):
            for i in range(4): a.solido(huevo(-.1120 - i * .0230, .0925 + i * .0010, .0040, 1.5, giro_=math.pi / 2, n=16), .0070, .0084, 'laton', s, bisel=.0005).escala(x=q)
    a.barre([(-.0130, .1080, -.0010), (-.0130, .1180, .0020), (0, .1195, .0035), (.0130, .1180, .0020), (.0130, .1080, -.0010)], rect(-.0030, -.0016, .0030, .0016, .0006), 'laton', s, arriba=(0, 0, 1), suave=4)
    a.texto('CODORNIZ', (-.0077, .0860, -.155), .0072, 'laton', s, -1, .0004)
    # --- tambor ---
    t = a.cil((0, YT, ZT), .0222, .0400, 'acero', 'tambor', seg=48, bisel=.0022)
    if LOD.fino:
        k_ = [a.cil((*seis(k)[:2], ZT), .0062, .0500, 'interior', seg=20, bisel=0) for k in range(6)]; f_ = []
        for k in range(6): w = k * math.pi / 3 + math.pi / 3 - math.pi / 6 + math.pi / 6; w = math.pi / 2 + (k + .5) * math.pi / 3; f_.append(a.bola((.0262 * math.cos(w), YT + .0262 * math.sin(w), ZT - .0080), .0074, 'acero', seg=18, esc=(1, 1, 2.1)))
        a.corta(t, *k_, *f_, bisel=.0006)
    a.cil((0, YT, -.0135), .0068, .0030, 'laton', 'estrella', seg=24, bisel=.0006); a.cil((0, YT, -.0300), .0028, .0340, 'acero', 'estrella', seg=12)
    for k in range(6):
        x, y, w = seis(k); a.torno([(.0000, 0), (.0000, .0070, .0004), (-.0014, .0070, .0003), (-.0018, .0060), (-.0290, .0059, .0004), (-.0290, 0)], 'vaina', 'casquillos', (x, y, -.0120), seg=18); a.cil((x, y, -.0118), .0024, .0006, 'cobre', 'casquillos', seg=12, bisel=.0001)
        # el recargador: seis con su yema en un cartoncito
        a.torno([(.0000, 0), (.0000, .0070, .0004), (-.0014, .0070, .0003), (-.0018, .0060), (-.0220, .0059, .0004), (-.0220, 0)], 'vaina', 'cargador', (x, y, -.0120), seg=18); a.torno([(-.0215, .0054), (-.0280, .0052, .004), (-.0345, .0026, .003), (-.0350, 0)], 'huevo', 'cargador', (x, y, -.0120), seg=16)
    t_ = np.linspace(0, 2 * math.pi, 60 if LOD.fino else 12, endpoint=False); a.solido([((.0225 + .0016 * math.cos(6 * (w - math.pi / 2))) * math.cos(w), YT + (.0225 + .0016 * math.cos(6 * (w - math.pi / 2))) * math.sin(w)) for w in t_], -.0112, .0010, 'carton', 'cargador', 'z', bisel=.0022, pasos=3); a.torno([(.0000, 0), (.0000, .0130, .002), (.0080, .0100, .003), (.0140, .0105, .003), (.0180, .0060, .002), (.0180, 0)], 'laton', 'cargador', (0, YT, 0), seg=26)
    # --- miras ---
    a.placa([(-.2160, .1120), (-.1900, .1110), (-.1960, .1160, .001), (-.2130, .1235, .001), (-.2160, .1235, .0005)], .0030, 'laton', s, bisel=.0006); a.bola((0, .1230, -.2142), .0021, 'yema', s, seg=14)
    v = a.solido([(-.0085, .1160), (.0085, .1160), (.0085, .1255, .002), (-.0085, .1255, .002)], -.0040, .0005, 'acero', s, 'z', bisel=.0008); a.corta(v, a.solido(circ(0, .1245, .0034, 18), -.01, .01, 'acero', eje='z', bisel=0), bisel=.0004)
    a.punto('boca', 0, YC, -.2280); a.punto('mira', 0, .1240, -.0018); a.punto('guion', 0, .1230, -.2142); a.punto('perno', *B)
    return a

if __name__ == '__main__': corre('codorniz', disena)
