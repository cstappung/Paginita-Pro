"""La cabeza y la mano de los pájaros de la cumbre (nivel 8), esculpidas con
distancias: una función dice a cuánto está cada punto de la superficie, se saca
la malla y se simplifica. Las plumas no están aquí: las pone nieve/plumas.js.

    pip install bpy numpy scikit-image scipy
    python esculpe_pajaro.py        -> juegos/trastienda/mod/pajaro.bin y .json

Ejes: y arriba, la cara mira hacia -z. Color por punto: r sombra de rincón,
g cuánta pelusa crece ahí, b cuánto es pico (0 piel, 1 cuerno).
"""
import json, os, numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates

SAL = os.path.join(os.path.dirname(__file__), "../../juegos/trastienda/mod/pajaro")
OJO = np.array([0.098, 0.040, -0.176]); RO = 0.037   # centro y radio del globo del ojo
su = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def une(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def quita(a, b, k): return -une(-a, b, k)
def elip(p, c, r): q = (p - np.array(c)) / np.array(r); l = np.linalg.norm(q, axis=-1); g = np.linalg.norm(q / np.array(r), axis=-1); return l * (l - 1) / np.maximum(g, 1e-6)
def cap(p, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)

# Ruido suave en tres dimensiones, de una grilla al azar
G = np.random.default_rng(8).random((40, 40, 40))
def ruido(p, f): return map_coordinates(G, np.moveaxis(p * f + 11.3, -1, 0), order=1, mode="wrap") - 0.5

# El eje del pico: sale de la cara, cae y se dobla hacia adentro en la punta
T = np.linspace(0, 1, 60)[:, None]; P0, P1, P2, P3 = [np.array(v) for v in ((0, -0.030, -0.120), (0, -0.115, -0.415), (0, -0.400, -0.520), (0, -0.775, -0.500))]
EJE = (1 - T) ** 3 * P0 + 3 * (1 - T) ** 2 * T * P1 + 3 * (1 - T) * T ** 2 * P2 + T ** 3 * P3
def alrededor(p): # a qué altura del pico está cada punto (t), de lado (x) y arriba o abajo (n)
    from scipy.spatial import cKDTree
    q = p[..., 1:]; _, i = cKDTree(EJE[:, 1:]).query(q.reshape(-1, 2)); i = np.clip(i, 1, 58).reshape(q.shape[:-1]); tan = EJE[i + 1, 1:] - EJE[i - 1, 1:]; tan /= np.linalg.norm(tan, axis=-1, keepdims=True); d = q - EJE[i, 1:]
    return i / 59 + (d * tan).sum(-1) / 0.95, p[..., 0], d[..., 0] * -tan[..., 1] + d[..., 1] * tan[..., 0], (d * tan).sum(-1)
def pico(p):
    t, x, n, _ = alrededor(p); u = np.clip(t, 0, 1); a = 0.118 * (1 - u) ** 0.80 + 0.006; b = 0.098 * (1 - u) ** 0.72 + 0.006; n = n * (1 if (EJE[30, 1] < 0) else 1)
    r = np.sqrt((x / a) ** 2 + (n / b) ** 2 + 1e-9); d = (r - 1) * np.minimum(a, b) * 0.86; d = np.maximum(d, (t - 1.0) * 0.6); return t, x, n, a, b, d

def craneo(p):
    s = np.abs(p[..., 0]); q = np.stack([s, p[..., 1], p[..., 2]], -1)
    d = elip(p, (0, 0.085, 0.020), (0.172, 0.192, 0.222)); d = une(d, elip(p, (0, -0.075, 0.055), (0.140, 0.190, 0.180)), 0.09)          # bóveda y nuca
    d = une(d, elip(q, (0.095, -0.035, -0.120), (0.075, 0.085, 0.090)), 0.05)                                                             # pómulos
    d = une(d, cap(q, (0.040, 0.105, -0.195), (0.142, 0.088, -0.135), 0.026, 0.018), 0.040)                                               # el arco sobre los ojos
    d = quita(d, elip(q, (0.128, -0.125, -0.130), (0.036, 0.070, 0.085)), 0.045)                                                          # la mejilla hundida
    return d
def cabeza(p):
    s = np.abs(p[..., 0]); q = np.stack([s, p[..., 1], p[..., 2]], -1); t, x, n, a, b, dp = pico(p)
    arriba = np.maximum(dp, -(n + b * 0.20)); arriba = arriba - 0.006 * np.exp(-(x / (a * 0.16)) ** 2) * su(0.02, 0.2, t) * su(1.0, 0.7, t) * (n > 0)       # el filo de arriba
    d = une(craneo(p), arriba, 0.055 * (1 - 0.7 * su(0.1, 0.5, t)) + 0.002)
    d = quita(d, elip(q, OJO + [0.004, 0.0, -0.022], (0.047, 0.041, 0.056)), 0.022)                                                        # la cuenca
    o = np.linalg.norm(q - OJO - [0.002, 0, 0.006], axis=-1); d = une(d, np.maximum(o - 0.0475, -(o - 0.0362)) + 0.4 * np.maximum(0, -(q[..., 2] - OJO[2]) - 0.020), 0.012)  # los párpados, un anillo
    for k in range(3): d = d - 0.0022 * np.exp(-((o - 0.074 - k * 0.013) / 0.0042) ** 2) * (1 - su(0.12, 0.3, t))                           # las arrugas alrededor
    d = quita(d, np.linalg.norm(np.stack([(s - 0.036) / 0.010, (n - b * 0.52) / 0.007, (t - 0.235) / 0.050], -1), axis=-1) * 0.007 - 0.007, 0.006)                      # narinas
    d = d + (ruido(p, 26) * 0.0045 + ruido(p, 70) * 0.0018) * (1 - 0.75 * su(0.1, 0.3, t)) + ruido(np.stack([p[..., 0] * 5, n[...] * 5, t * 0.5], -1), 18) * 0.0020 * su(0.1, 0.3, t)
    return d
def quijada(p):
    t, x, n, a, b, dp = pico(p); a2, b2 = a * 0.86, b * 0.62; d = (np.sqrt((x / a2) ** 2 + ((n + b * 0.24) / b2) ** 2 + 1e-9) - 1) * np.minimum(a2, b2) * 0.86; d = np.maximum(np.maximum(d, n + b * 0.235), (t - 0.955) * 0.6); d = np.maximum(d, -(t + 0.02) * 0.6)
    hueco = np.maximum((np.sqrt((x / (a2 * 0.74)) ** 2 + ((n + b * 0.20) / (b2 * 0.6)) ** 2 + 1e-9) - 1) * np.minimum(a2, b2) * 0.6, t - 0.86); d = quita(d, hueco, 0.004)
    return d + ruido(np.stack([p[..., 0] * 5, n * 5, t * 0.5], -1), 18) * 0.0018
# La mano: cuatro dedos larguísimos, con nudos y uña. Cuelga hacia abajo desde la muñeca.
def mano(p):
    d = cap(p, (0, 0.30, 0), (0, 0.02, 0), 0.030, 0.021); d = une(d, elip(p, (0, -0.075, -0.004), (0.046, 0.080, 0.020)), 0.03)
    for k, (x, l, ab, ad) in enumerate([(-0.034, 0.23, -0.16, 0.02), (-0.012, 0.275, -0.05, 0.05), (0.012, 0.265, 0.06, 0.05), (0.034, 0.215, 0.17, 0.02), (0.044, 0.14, 0.62, 0.05)]):
        a = np.array([x, -0.13 if k < 4 else -0.045, -0.004]); e = np.array([np.sin(ab), -np.cos(ab), -ad]); q = [a]
        for j, (f, do) in enumerate([(0.42, 0.10), (0.32, 0.32), (0.26, 0.55)]): v = e * f * l + np.array([0, 0, -do * f * l]); q.append(q[-1] + v)
        r = [0.0125, 0.0105, 0.0090, 0.0060]
        for j in range(3): d = une(d, cap(p, q[j], q[j + 1], r[j] * 0.80, r[j + 1] * 0.80), 0.007); d = une(d, np.linalg.norm(p - q[j + 1], axis=-1) - r[j + 1] * 1.06, 0.006)
        u = q[3]; d = une(d, cap(p, u, u + (q[3] - q[2]) * 0.62 + [0, 0, -0.012], 0.0052, 0.0008), 0.004)
    return d + ruido(p, 60) * 0.0016

def malla(f, mn, mx, h, tope):
    ej = [np.arange(a, b, h) for a, b in zip(mn, mx)]; p = np.stack(np.meshgrid(*ej, indexing="ij"), -1).astype(np.float32); v = np.concatenate([f(p[i:i + 16]) for i in range(0, len(p), 16)]).astype(np.float32)
    P, T, _, _ = marching_cubes(v, 0, spacing=(h, h, h)); P += np.array(mn); T = T[:, ::-1] if np.einsum("ij,ij->", np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), P[T[:, 0]]) < 0 else T
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); m = bpy.data.meshes.new("m"); m.from_pydata(P.tolist(), [], T.tolist()); o = bpy.data.objects.new("o", m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o
    k = o.modifiers.new("d", "DECIMATE"); k.ratio = min(1, tope / len(T)); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    P = np.empty(len(e.vertices) * 3); e.vertices.foreach_get("co", P); P = P.reshape(-1, 3); T = np.empty(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get("vertices", T); T = T.reshape(-1, 3)
    g = np.stack([f(P + d) - f(P - d) for d in np.eye(3) * 0.0022], -1); g /= np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
    ao = np.ones(len(P));
    for a in (0.006, 0.014, 0.03, 0.06): ao *= np.clip(0.35 + 0.65 * f(P + g * a) / a, 0.25, 1)
    return P, g, T, ao

def todo():
    par, V, Nn, C, I, v0, t0 = {}, [], [], [], [], 0, 0
    def suma(n, d, color):
        nonlocal v0, t0; P, g, T, ao = d; par[n] = [v0, len(P), t0, len(T)]; V.append(P); Nn.append(g); C.append(np.stack([ao, *color(P)], -1)); I.append(T); v0 += len(P); t0 += len(T); print(n, len(P), len(T))
    def piel(P):
        t, x, n, a, b, dp = pico(P); s = np.abs(P[:, 0]); o = np.linalg.norm(np.stack([s, P[:, 1], P[:, 2]], -1) - OJO, axis=-1); cu = su(0.10, 0.34, t + ruido(P, 40) * 0.12) * (dp < 0.03)
        pe = su(0.03, -0.10, -P[:, 2] - 0.10 + np.maximum(0, 0.02 - P[:, 1]) * 0.2) ; pe = np.maximum(pe, su(0.10, 0.19, P[:, 1])); pe *= su(0.066, 0.12, o) * (1 - cu); return pe, cu
    suma("cabeza", malla(cabeza, (-0.24, -0.82, -0.60), (0.24, 0.32, 0.29), 0.0042, 24000), piel)
    suma("quijada", malla(quijada, (-0.13, -0.80, -0.60), (0.13, 0.02, -0.08), 0.0042, 7000), lambda P: (np.zeros(len(P)), su(0.02, 0.2, pico(P)[0])))
    suma("mano", malla(mano, (-0.17, -0.50, -0.20), (0.17, 0.30, 0.06), 0.0036, 9000), lambda P: (su(0.10, 0.28, P[:, 1]), su(-0.30, -0.42, P[:, 1])))
    P, Nn, C, I = np.concatenate(V), np.concatenate(Nn), np.concatenate(C), np.concatenate(I); by = P.astype("<f4").tobytes() + np.round(Nn * 127).astype(np.int8).tobytes() + np.round(np.clip(C, 0, 1) * 255).astype(np.uint8).tobytes(); by += b"\0" * (-len(by) % 4) + I.astype("<u4").tobytes()
    open(SAL + ".bin", "wb").write(by); json.dump({"v": len(P), "t": len(I), "piezas": par, "ojo": [round(float(v), 4) for v in OJO], "ro": RO, "gozne": [0, -0.055, -0.120]}, open(SAL + ".json", "w")); print(len(by) // 1024, "kB")
if __name__ == "__main__": todo()
