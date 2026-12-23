"""La pistola de Centella y las manos que la llevan (nivel 4). Brazos, manos y
piernas son los de manos.py; cómo la toman sale de manopistola.py (correrlo
antes si cambia el mango o el gatillo: deja mano/pistola.json). La pistola va en
sus propias coordenadas: el cañón sale hacia −z, arriba es +y y el origen es el
centro del mango.

Huesos: los de manos.py, con `arma` en vez de `espada`, y corredera, cargador y
gatillo colgando de ella."""
from comun import *
import manos as MN
from manopistola import EJE as g_

def arma(m, h, hc, hm, hg):
    G = lambda s, x=0, z=0: tuple(g_ * s + V(x, 0, z)); inc = math.atan2(g_[2], g_[1])
    # mango: raya bajo una trenza, como el de la katana
    rx, rz = .0146, .0200
    m.tramo([(G(s), rx * k, rz * k, 2.5) for s, k in ((-.058, 1.04), (-.045, 1.0), (-.02, .97), (.005, .97), (.025, 1.0), (.050, 1.08))], h, 'raya', seg=30, arriba=(0, 0, 1), densidad=2)
    eje = g_; fr = np.cross(V(1, 0, 0), eje)
    for sg in (1, -1):
        for fase in (0, math.pi):
            v = []; f = []; N = 96; vu = 2.3
            for i in range(N + 1):
                e = i / N; a = sg * e * vu * 2 * math.pi + fase; s = -.052 + .094 * e; q = .0004 * math.cos(a * 2 + (0 if sg > 0 else math.pi))
                rad = unit(V(1, 0, 0) * math.cos(a) / rx + fr * math.sin(a) / rz); p = eje * s + V(1, 0, 0) * math.cos(a) * rx * .985 + fr * math.sin(a) * rz * .985
                t = unit(V(1, 0, 0) * -math.sin(a) * rx * sg + fr * math.cos(a) * rz * sg + eje * .094 / (vu * 2 * math.pi)); b = np.cross(t, rad)
                for x, y in ((-.0042, 0), (-.0036, .0016), (0, .0022), (.0036, .0016), (.0042, 0)): v.append(p + b * x + rad * (y + q))
            for i in range(N):
                for j in range(4): f.append((i * 5 + j, i * 5 + j + 1, i * 5 + 6 + j, i * 5 + 5 + j))
            m.malla(v, f, h, 'hilo', densidad=2, liso=60)
    m.tramo([(G(-.054), rx * 1.12, rz * 1.12, 2.8), (G(-.0565), rx * 1.2, rz * 1.18, 2.8), (G(-.062), rx * 1.2, rz * 1.18, 2.8), (G(-.064), rx * 1.12, rz * 1.12, 2.8)], h, 'laton', seg=30, arriba=(0, 0, 1), densidad=1.8)
    # cargador: cuerpo con ventanas, dos balas a la vista y la base que asoma
    R = (inc, 0, 0)
    m.caja(.0170, .108, .0265, G(-.006), hm, 'acero', rot=R, bisel=.002, densidad=1.6)
    for i in range(5): m.caja(.0185, .0042, .0120, G(-.044 + i * .017), hm, 'laton', rot=R, bisel=.001)
    m.caja(.0300, .0110, .0440, G(-.0705), hm, 'compuesto', rot=R, bisel=.0025, densidad=1.8); m.caja(.0306, .0028, .0446, G(-.0705), hm, 'ambar', rot=R, bisel=.0006)
    for y in (.050, .0565): m.torno([(0, .012), (.0042, .010), (.0050, .004), (.0050, -.012), (0, -.012)], (0, y, .004), (0, 0, -1), hm, 'laton', 14)
    # armazón: cola que cubre la mano, puente y riel de adelante
    m.tramo([((0, .0445, .060), .0070, .0040, 3), ((0, .0500, .048), .0115, .0085, 3.5), ((0, .0550, .025), .0135, .0120, 4.5), ((0, .0560, -.02), .0135, .0125, 5), ((0, .0560, -.120), .0130, .0125, 5), ((0, .0570, -.126), .0110, .0100, 5)], h, 'grafito', seg=24, arriba=(0, 1, 0), densidad=1.7)
    m.caja(.0235, .0065, .050, (0, .0425, -.098), h, 'metal', bisel=.0012, densidad=1.6)
    for i in range(5): m.caja(.0245, .0045, .0040, (0, .0395, -.080 - i * .0095), h, 'metal', bisel=.0008)
    for s in (1, -1):
        m.tornillo((s * .0135, .054, .012), (s, 0, 0), h, .0034); m.tornillo((s * .0132, .054, -.062), (s, 0, 0), h, .0030)
        m.caja(.0030, .0085, .026, (s * .0138, .0600, -.028), h, 'acero', bisel=.0012); m.caja(.0024, .0055, .016, (s * .0140, .0535, -.090), h, 'laton', bisel=.0008)
    # guardamonte y gatillo
    m.tubo([(0, .0440, -.028), (0, .0220, -.034), (0, .0150, -.052), (0, .0180, -.072), (0, .0440, -.082)], .0034, h, 'grafito', n=10, seg=10, densidad=1.6)
    m.tubo([(0, .0480, -.050), (0, .0380, -.0505), (0, .0280, -.0560)], .0030, hg, 'laton', n=8, seg=8)
    # corredera: bloque facetado, con cortes, ventana de expulsión y miras
    z0, z1 = .056, -.146
    m.tramo([((0, .0830, z0), .0125, .0130, 5), ((0, .0832, z0 - .004), .0142, .0150, 6), ((0, .0832, z1 + .012), .0142, .0150, 6), ((0, .0832, z1), .0128, .0136, 5)], hc, 'compuesto', seg=32, arriba=(0, 1, 0), densidad=1.9)
    m.caja(.0150, .0052, .176, (0, .0985, -.044), hc, 'grafito', bisel=.0018, afina=(.75, .98), densidad=1.9)
    m.caja(.0034, .0020, .150, (0, .1016, -.052), hc, 'laton', bisel=.0006)
    for s in (1, -1):
        for i in range(7): m.caja(.0022, .0230, .0030, (s * .0146, .0830, .047 - i * .0058), hc, 'grafito', rot=(.28, 0, 0), bisel=.0007)
        for i in range(4): m.caja(.0022, .0200, .0030, (s * .0146, .0830, -.112 - i * .0058), hc, 'grafito', rot=(.28, 0, 0), bisel=.0007)
        m.caja(.0016, .0040, .072, (s * .0146, .0745, -.060), hc, 'laton', bisel=.0006)
        m.caja(.0040, .0072, .0085, (s * .0052, .1035, .046), hc, 'metal', bisel=.0010); m.caja(.0018, .0030, .0010, (s * .0052, .1040, .0506), hc, 'ambar', bisel=0)
    m.caja(.0100, .0100, .034, (.0095, .0915, -.024), hc, 'acero', bisel=.0014, densidad=1.6); m.caja(.0030, .0065, .0090, (0, .1040, -.134), hc, 'metal', bisel=.0009); m.caja(.0016, .0030, .0010, (0, .1050, -.1292), hc, 'ambar', bisel=0)
    m.caja(.0120, .0150, .0060, (0, .0800, .0575), h, 'acero', bisel=.0014); m.caja(.0060, .0140, .0080, (0, .0900, .0600), hg, 'laton', rot=(-.35, 0, 0), bisel=.0014)      # el martillo va con el gatillo
    # cañón y freno de boca
    m.torno([(.0045, .030), (.0045, .0), (.0078, .0), (.0082, .003), (.0082, .060), (.0045, .060)], (0, .0845, -.120), (0, 0, -1), h, 'acero', 26, cierra=True)
    m.tramo([((0, .0800, -.150), .0120, .0170, 5), ((0, .0800, -.153), .0136, .0190, 5), ((0, .0800, -.176), .0136, .0190, 5), ((0, .0800, -.180), .0118, .0170, 5)], h, 'metal', seg=28, arriba=(0, 1, 0), densidad=1.7)
    for z in (-.159, -.168):
        for s in (1, -1): m.caja(.0040, .0150, .0042, (s * .0128, .0850, z), h, 'goma', bisel=.0008)
        m.caja(.0120, .0040, .0042, (0, .0986, z), h, 'goma', bisel=.0008)
    m.torno([(.0052, 0), (.0084, 0), (.0084, .002), (.0052, .002)], (0, .0845, -.1795), (0, 0, -1), h, 'laton', 24, cierra=True)

if __name__ == '__main__':
    import json, sys
    J = lambda n: json.load(open(f'{MN.HM.AQUI}/mano/{n}.json')); g = J('gestos'); pi = J('pistola'); g['gestos'].update(pi['gestos']); g['toma'] = pi['toma']
    m = Modelo('pistola'); H = MN.suave(MN.HM.lee()); hD, hI = MN.par(m, H); h = m.hueso('arma', (0, 0, 0)); hc = m.hueso('corredera', (0, .0832, 0), h); hm = m.hueso('cargador', tuple(g_ * -.07), h); hg = m.hueso('gatillo', (0, .050, -.050), h)
    hum = {l: m.hueso('brazo' + c, (l * 1.0, 0, 0)) for l, c in ((1, 'D'), (-1, 'I'))}; MN.datos(m, H, g); PI = MN.huesospierna(m)
    for l, q in ((1, hD), (-1, hI)): q = MN.Mano(m, H, l, *q); q.hum = hum[l]; q.piel(); q.armadura(); q.manga()
    arma(m, h, hc, hm, hg); [MN.pierna(m, *q) for q in PI]
    if 'forma' in sys.argv: m.cierra(64, 1, cerca=1, lejos=0, hornea=False)
    else: m.cierra(1536, 2 if 'rapido' in sys.argv else 16, cerca=.62, lejos=.24)
