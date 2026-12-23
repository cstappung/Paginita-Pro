"""Texturas de Nimbo: fotos libres (CC0) de ambientCG y Poly Haven mezcladas con
óxido, juntas y mugre propias. Uso:  python texturas.py <carpeta Textures> <salida>

Cada material son dos archivos:
  <n>_c.webp  color
  <n>_n.webp  un mosaico gris 2×2: normal x, normal y, rugosidad, cavidad
En gris porque webp guarda el color a media resolución y embarra las normales.
El juego los junta en un arreglo de texturas (ver materiales.js): el ORDEN de
CAPAS es el número de capa y no se cambia sin volver a exportar los niveles."""
import sys, os, glob, numpy as np, cv2
CAPAS = ['techo','loseta','hormigon','tabla','revoque','ladrillo','pintado','mosaico','chapa','plancha','acero','rombo','madera','lona']
# metros que cubre una repetición, y cuánto tiene de metal
METROS = dict(techo=4, loseta=2.4, hormigon=3.6, tabla=3, revoque=3.2, ladrillo=2, pintado=2, mosaico=1.3, chapa=3, plancha=3, acero=2, rombo=1.2, madera=2, lona=1)
METAL = dict(chapa=.15, plancha=.25, acero=.75, rombo=.7)

if __name__ == '__main__':
    F, SAL = sys.argv[1], sys.argv[2]; N = 1024
    rng = np.random.default_rng(7)
    fx = np.fft.fftfreq(N)[:, None]*N; fy = np.fft.fftfreq(N)[None, :]*N
    def ruido(beta=2., lo=1, hi=400, ax=1., ay=1.):
        r = np.sqrt((fx*ax)**2+(fy*ay)**2); r[0, 0] = 1
        v = np.real(np.fft.ifft2(np.fft.fft2(rng.standard_normal((N, N)))*r**(-beta/2)*(r >= lo)*(r <= hi)))
        return ((v-v.mean())/v.std()).astype(np.float32)
    def s(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
    C = lambda *c: np.array(c, np.float32)[None, None]
    mez = lambda a, b, m: a*(1-m[..., None])+b*m[..., None]
    lum = lambda c: c@np.array([.3, .6, .1], np.float32)
    def lee(d):
        """color, normal (xy en −1..1) y rugosidad de una carpeta de fotos"""
        g = lambda *k: next(f for f in sorted(glob.glob(f'{F}/{d}/*')) if any(q in f for q in k) and not f.endswith('.meta'))
        c = cv2.resize(cv2.imread(g('_Color.', '_diff_')), (N, N))[:, :, ::-1].astype(np.float32)/255
        n = cv2.resize(cv2.imread(g('NormalGL', '_nor_gl')), (N, N))[:, :, ::-1].astype(np.float32)/127.5-1
        r = 1-cv2.resize(cv2.imread(g('MetallicSmoothness', '_mask_'), -1), (N, N))[:, :, 3].astype(np.float32)/255
        return c, n[:, :, :2], r
    def nrm(h, k):  # relieve → normal
        return np.dstack([(np.roll(h, 1, 1)-np.roll(h, -1, 1))*k, (np.roll(h, -1, 0)-np.roll(h, 1, 0))*k]).astype(np.float32)
    def rep(a, k):  # repite k veces más chico
        b = cv2.resize(a, (N//k, N//k), interpolation=cv2.INTER_AREA); return np.tile(b, (k, k)+(1,)*(a.ndim-2))
    gris = lambda c, q=1.: mez(c, np.repeat(lum(c)[..., None], 3, 2), np.full((N, N), q, np.float32))
    peso = 0
    def guarda(n, c, nm, r, cav, t=768, q=74, qn=40):
        global peso
        im = (np.clip(c, 0, 1)*255).astype(np.uint8)[:, :, ::-1]
        g8 = lambda a: (np.clip(a, 0, 1)*255).astype(np.uint8)
        L = np.maximum(1, np.linalg.norm(nm, axis=2))[..., None]; nm = nm/L
        at = [g8(nm[:, :, 0]*.5+.5), g8(nm[:, :, 1]*.5+.5), g8(r), g8(cav)]
        if t != N: im, at = cv2.resize(im, (t, t), interpolation=cv2.INTER_AREA), [cv2.resize(a, (t, t), interpolation=cv2.INTER_AREA) for a in at]
        cv2.imwrite(f'{SAL}/{n}_c.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q])
        cv2.imwrite(f'{SAL}/{n}_n.webp', np.vstack([np.hstack(at[:2]), np.hstack(at[2:])]), [cv2.IMWRITE_WEBP_QUALITY, qn])
        k = sum(os.path.getsize(f'{SAL}/{n}_{e}.webp') for e in 'cn'); peso += k; print(f'{n:9} {k/1e3:.0f} KB  brillo {c.mean():.2f}')
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)/N
    g, f, ver = ruido(2.2, 1, 40), ruido(1.3, 4, 400), ruido(1.5, 5, 300, ax=9)  # nube, grano, chorreado vertical
    # --- techo: membrana asfáltica en tiras con parches y grietas
    c, n, r = lee('PolyHaven/clean_asphalt'); c, n, r = rep(c, 2), rep(n, 2), rep(r, 2); cp, npl, rp = lee('PolyHaven/plaster_grey_04')
    c = c*(1.15+.10*g[..., None])*(.55+.9*lum(cp)[..., None])
    j = np.abs(((xx*4+.012*np.roll(g, 90, 1)) % 1)-.5); solape = s(j, .485, .497); borde = nrm(s(j, .455, .47)*2., .9)
    c = mez(c, c*.45, solape); c *= (1-.16*s(j, .455, .46))[..., None]
    gr = np.abs(ruido(2.3, 2, 90)); grieta = (1-s(gr, 0, .014))*s(np.roll(g, 200, 0), .1, .7); c = mez(c, C(.02, .02, .022), grieta*.85)
    parche = np.zeros((N, N), np.float32)
    for x0, y0, w, h in ((.08, .15, .22, .3), (.58, .62, .3, .17), (.4, .1, .12, .12)): parche = np.maximum(parche, s(np.minimum(w/2-np.abs(xx-x0-w/2), h/2-np.abs(yy-y0-h/2)), 0, .004))
    c = mez(c, c*.62+.012, parche*.8); sal_ = s(ruido(2.1, 2, 200), .9, 2.2); c = mez(c, c*1.5+.035, sal_*.5)
    guarda('techo', c, n*1.1+borde+nrm(-grieta*3, .5)+nrm(parche*2.2, .5)+npl*.35, np.clip(r*.95+.05*f-.2*parche, .3, 1), np.clip(.62+.10*g+.05*f-solape*.3-grieta*.5+parche*.12, 0, 1))
    # --- losetas de terraza
    c, n, r = lee('PolyHaven/large_floor_tiles_02'); jun = s(-lum(cv2.GaussianBlur(c, (0, 0), 1.5))+.3, .02, .14)
    guarda('loseta', c*(.92+.07*g[..., None]), n, r*.85, np.clip(.62+.13*g-.3*jun, 0, 1))
    # --- hormigón de encofrado, con chorreaduras
    c, n, r = lee('ambientCG/Concrete008'); mug = s(ver*.9+.55*np.roll(g, 300, 0), .2, 2.0)
    c = c*.62*(1+.06*g)[..., None]; c = mez(c, c*C(.42, .40, .37), mug*.85); blanco = s(np.roll(ver, 170, 1), 1.5, 2.6); c = mez(c, c*1.35+.03, blanco*.5)
    guarda('hormigon', c, n*1.25, r-.25*mug, np.clip(.6+.15*f, 0, 1))
    c, n, r = lee('ambientCG/Concrete028'); c = c*.95; c = mez(c, c*.45, s(np.roll(ver, 60, 1)+.4*g, .5, 2)*.7); guarda('tabla', c, n*1.35, r-.2*s(ver, .5, 2), np.clip(.6+.15*f, 0, 1))
    # --- revoque descascarado: por debajo asoma el ladrillo
    cb, nb, rb = lee('ambientCG/Bricks051'); lad = cb*C(.62, .56, .55)*(1+.10*rep(g, 1)+.08*f)[..., None]; hol = s(ruido(1.6, 3, 200), .3, 2.2); lad = mez(lad, C(.05, .043, .04), hol*.55)
    c, n, r = cp, npl, rp; c = gris(c, .8)*1.22; c = mez(c, c*C(.40, .38, .36), s(ver+.5*g, .4, 2.1)*.7)
    q = np.roll(g, 420, 1)*.8+np.roll(ruido(1.8, 3, 120), 0, 0)*.45; cae = s(q, 1.28, 1.36); filo = s(q, 1.2, 1.28)*(1-cae)
    c = mez(c, c*1.25+.05, filo*.7); c = mez(c, rep(lad, 1), cae); guarda('revoque', c, n*(1-cae[..., None])+nb*cae[..., None]*1.1+nrm(-s(q, 1.25, 1.37)*5, .6), r*(1-cae)+.85*cae, np.clip(.66-.3*cae+.08*f, 0, 1))
    r2 = np.clip(rb+.08*f-.12*hol, .3, 1); junta = s(.42-(cb[:, :, 0]-cb[:, :, 2]), .12, .3); guarda('ladrillo', mez(lad, lad*.42, junta*.8), nb*1.3, r2, np.clip(.66-.3*junta+.08*f, 0, 1))
    c, n, r = lee('ambientCG/Bricks060'); c = gris(c, .8)*.86; sal2 = s(ruido(1.7, 5, 300)+.35*g, 1.15, 1.45); c = mez(c, C(.33, .17, .12)*(1+.2*f)[..., None], sal2*.9); c = mez(c, c*.4, s(ver+.4*g, .5, 2)*.75)
    guarda('pintado', c, n*1.2, r*.8+.15*sal2, np.clip(.62+.1*f, 0, 1))
    # --- azulejo de fachada: se le quita el celeste para teñirlo por edificio
    c, n, r = lee('ambientCG/Tiles132A'); l = lum(c); c = np.repeat(((l-l.mean())*2.0+.50)[..., None], 3, 2)
    k = 12; ix, iy = (xx*k).astype(int) % k, (yy*k).astype(int) % k; al = rng.random((k, k))[iy, ix]; c = mez(c, C(.24, .17, .12)*(1+.15*f)[..., None], (al > .955)*.85); c *= (.86+.28*al)[..., None]; c = mez(c, c*.4, s(ver+.5*g, .4, 2)*.6)
    guarda('mosaico', c, n*1.1+np.dstack([al-.5, np.roll(al, 5, 1)-.5]).astype(np.float32)*.10, np.clip(.16+r*.35+.1*s(g, 0, 2), .08, 1), np.clip(.7+.05*f, 0, 1))
    # --- metales pintados
    cm, nm_, rm = lee('ambientCG/Metal041A')
    def oxida(c, cuanto):
        m = s(g*.55+f*.35+ver*.5, 1.6-cuanto, 1.95-cuanto); ox = mez(C(.20, .085, .036), C(.40, .19, .08), s(f, -1, 1.4))*(1+.18*ruido(1., 30, 500))[..., None]
        c = mez(c, c*C(.55, .5, .46), s(ver+g*.4, .5, 2.2)*.75); c = mez(c, C(.36, .22, .13)*lum(c)[..., None]*2.2, s(np.roll(ver, 40, 1)+.3*g, 1., 2.4)*.5); b = s(m, .02, .4)*(1-s(m, .4, .95))
        return mez(mez(c, ox, m), C(.6, .57, .52), b*.3), m
    c, m = oxida(np.full((N, N, 3), .56, np.float32)*(1+.05*f+.05*g)[..., None], .42); guarda('chapa', c, nm_*.5+nrm(f*.10*(1-m)+m*(ruido(1.1, 20, 500)*.4+.5), .6), np.clip(.36+.05*f+.1*s(ver, 0, 2), .2, .9)*(1-m)+m*.9, np.clip(.62+.06*f, 0, 1), q=78)
    u, v = (xx*2) % 1, (yy*3) % 1; j = np.minimum(np.minimum(u, 1-u), np.minimum(v, 1-v)/1.5); jn = 1-s(j, .002, .006); rem = (np.minimum(np.hypot(((u*8) % 1)-.5, (np.minimum(v, 1-v)*5.3-.18)*2.4), 9) < .16).astype(np.float32); rem = cv2.GaussianBlur(rem, (0, 0), 1)
    c, m = oxida(cm*.66*(1+.05*g)[..., None], .16); tono = rng.random((3, 2))[(yy*3).astype(int) % 3, (xx*2).astype(int) % 2]; c *= (.88+.22*tono)[..., None]; c = mez(c, C(.02, .02, .02), jn*.95)
    guarda('plancha', c, nm_*.6+nrm(-jn*4+rem*2+f*.05, .6), np.clip(.34+.15*s(ver, 0, 2)+.05*f, .15, .9)*(1-m)+m*.9, np.clip(.65-jn*.5, 0, 1), q=78)
    c, n, r = lee('ambientCG/Metal032'); c, m = oxida(gris(c, .8)*.42*(1+.12*g+.05*f)[..., None], .22); guarda('acero', c, n+nrm(f*.12, .5), np.clip(.34+.12*g+.08*f, .15, .8)*(1-m)+.9*m, np.clip(.62+.06*f, 0, 1), q=76)
    c, n, r = lee('ambientCG/DiamondPlate001'); c, m = oxida(gris(c, .7)*.8, .12); guarda('rombo', c, n*1.2, np.clip(r*.8+.1*g, .15, .9)*(1-m)+m*.9, np.clip(.55+lum(c)*.3, 0, 1), t=768)
    c, n, r = lee('ambientCG/PaintedWood009C'); guarda('madera', c*.62*(1+.10*g)[..., None], n*1.2, r*.8, np.clip(.62+.06*f, 0, 1), t=768)
    c, n, r = lee('ambientCG/Fabric031'); arr = ruido(2.6, 2, 30); c = gris(c, .9)*1.35*(1+.12*arr)[..., None]; guarda('lona', c, n*.8+nrm(arr*6, .5), r*.8, np.clip(.62+.06*f, 0, 1), t=512)
    # --- ruido común: nube, chorreado, charcos y gotas. Rompe la repetición a escala de edificio
    ch = ruido(2.7, 1, 60)*.9+ruido(1.6, 4, 200)*.16; got = np.zeros((N, N), np.float32)
    for _ in range(1500): x, y, q = rng.random()*N, rng.random()*N, rng.uniform(2, 7); cv2.circle(got, (int(x), int(y)), int(q), float(q/7), -1, cv2.LINE_AA)
    e = lambda a: np.clip(a*.2+.5, 0, 1); at = [e(ruido(2., 1, 120)), e(ruido(1.7, 1, 260, ax=7)), e(ch), cv2.GaussianBlur(got, (0, 0), 1.6)]
    at = [cv2.resize((a*255).astype(np.uint8), (512, 512), interpolation=cv2.INTER_AREA) for a in at]
    cv2.imwrite(f'{SAL}/ruido.webp', np.vstack([np.hstack(at[:2]), np.hstack(at[2:])]), [cv2.IMWRITE_WEBP_QUALITY, 68]); print('total', peso/1e6, 'MB')
