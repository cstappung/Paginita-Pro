# Recorta del arte grande del juego solo lo que usa el prototipo (carpeta arte/).
# POR QUÉ: así carga poco. Se corre desde juegos/club/eclipse: python3 prototipo/recortar-arte.py
from PIL import Image

def abrir(f):                      # abre una imagen con transparencia
    return Image.open(f).convert('RGBA')

def guardar(im, nombre):           # guarda comprimida en la carpeta arte/
    im.save('prototipo/arte/' + nombre + '.webp', quality=88)

def tira(celdas, lado):            # pega varias imágenes en una fila de cuadros iguales
    s = Image.new('RGBA', (lado * len(celdas), lado))
    for i, c in enumerate(celdas):
        s.alpha_composite(c.resize((lado, lado), Image.LANCZOS), (i * lado, 0))
    return s

# Iconos: "g5,2,0" = grabados5 fila 2 columna 0; "a" = reliquias; "b" = reliquias2.
# El ORDEN es el mismo de ICONOS en datos.js.
ICONOS = ['g5,2,0', 'g5,2,1', 'g5,2,2', 'g5,2,3', 'g5,3,0', 'g5,3,1', 'g5,3,2', 'g5,3,3', 'a,0,1', 'g3,1,0', 'a,0,6', 'a,3,5', 'a,2,4', 'g1,2,2', 'a,2,5', 'g3,1,1', 'g0,2,1', 'a,5,8', 'b,4,7', 'g5,0,2', 'g5,2,3', 'g4,0,2', 'g3,2,2', 'a,5,7', 'g0,1,2', 'g1,1,2', 'a,1,6', 'g5,3,0', 'b,1,5', 'g5,3,1', 'a,0,8', 'a,1,2', 'a,3,0', 'g0,0,3', 'a,3,1', 'a,3,2', 'b,3,5', 'a,5,1', 'g3,3,1', 'a,5,2', 'g3,1,0', 'g1,0,1', 'g1,3,3', 'g1,2,2', 'g1,1,2', 'a,0,0', 'g3,3,0', 'g0,0,1', 'g4,2,1', 'g2,1,0', 'g3,2,3']
hojas = {f'g{n}': (abrir(f'grabados{n}.webp'), 4, 4) for n in range(6)}
hojas['a'] = (abrir('reliquias.webp'), 9, 6)
hojas['b'] = (abrir('reliquias2.webp'), 9, 6)
def celda(im, f, c, cols, filas):  # recorta la casilla (fila f, columna c)
    w, h = im.width / cols, im.height / filas
    return im.crop((round(c*w), round(f*h), round((c+1)*w), round((f+1)*h)))
def icono(clave):                  # recorta el dibujo y lo centra ajustado a su contorno
    n, f, c = clave.split(',')
    im, cols, filas = hojas[n]
    x = celda(im, int(f), int(c), cols, filas)
    x = x.crop(x.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    lado = max(x.size) + 6
    s = Image.new('RGBA', (lado, lado))
    s.alpha_composite(x, ((lado - x.width) // 2, (lado - x.height) // 2))
    return s
guardar(tira([icono(k) for k in ICONOS], 128), 'iconos')

# Suelos: la primera columna de materiales es el piso de cada mundo.
mat = abrir('materiales.webp')
guardar(tira([celda(mat, m, 0, 3, 3) for m in range(3)], 256), 'suelos')

# Adornos: 4 por mundo (cerezo, torii, farol, zorro, etc.).
bio = abrir('biomas.webp')
guardar(tira([celda(bio, f, c, 4, 3) for f in range(3) for c in range(4)], 160), 'adornos')

# Jefes finales, retratos de los 8 héroes, cofre y fondos de menú.
tit = abrir('titanes.webp')
guardar(tira([celda(tit, 0, c, 3, 1) for c in range(3)], 300), 'titanes')
ele = abrir('elenco.webp')
guardar(tira([celda(ele, i // 4, i % 4, 4, 4) for i in range(8)], 128), 'retratos')
guardar(celda(abrir('legendarias2.webp'), 1, 1, 4, 3).resize((96, 85)), 'cofre')
for m in range(3):
    guardar(Image.open(f'vista{m}.webp').convert('RGB').resize((960, 640)), f'fondo{m}')
