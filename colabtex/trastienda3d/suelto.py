"""Trastienda en un solo .html que se abre con doble clic (para probar sin
   publicar).  python3 suelto.py <salida.html>   — compilar antes."""
import base64, os, re, sys
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); F = R + '/juegos/trastienda/'
rd = lambda p: open(p, encoding='utf8').read()
esc = lambda s: s.replace('</script', '<\\/script')
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
t = rd(F + 'index.html')
MT = {'webp': 'image/webp', 'json': 'application/json', 'mp3': 'audio/mpeg'}
fs = [(d + '/' + f, F + d + '/' + f) for d in ('tex', 'mod', 'audio') for f in sorted(os.listdir(F + d)) if f.endswith(('.webp', '.json', '.mp3', '.bin'))]
datos = ''.join('<script type="text/plain" data-f="%s" data-t="%s">%s</script>\n' % (n, MT.get(n.rsplit('.', 1)[1], 'application/octet-stream'), b64(p)) for n, p in fs)
sirve = '''<script>(()=>{window.TRASTIENDA_SUELTA=true;const M={};document.querySelectorAll('script[data-f]').forEach(s=>{const b=atob(s.textContent),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);M[s.dataset.f]=new Blob([a],{type:s.dataset.t});s.remove()});
const cual=u=>{const m=/(?:^|\\/)((?:tex|mod|audio)\\/[^?#]+)/.exec(String(u&&u.url||u));return m&&M[m[1]]},f0=window.fetch;
window.fetch=function(u,o){const b=cual(u);return b?Promise.resolve(new Response(b,{status:200})):f0.call(this,u,o)};
const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{...d,set(v){const b=cual(v);d.set.call(this,b?URL.createObjectURL(b):v)}})})();</script>'''
def js(m):
    s = m.group(1).split('?')[0]
    if s.endswith('i18n.js'): return ''   # sin traductor: sus diccionarios no viajan en el archivo
    return (datos + sirve if s == 'trastienda.js' else '') + '<script>' + esc(rd(os.path.normpath(F + s))) + '</script>'
t = re.sub(r'<script src="([^"]+)"></script>', js, t)
css = rd(F + 'estilo.css').replace('url(letra/nora.woff2)', 'url(data:font/woff2;base64,' + b64(F + 'letra/nora.woff2') + ')')
t = re.sub(r'<link rel="stylesheet"[^>]*>', lambda m: '<style>' + css + '</style>', t)
open(sys.argv[1], 'w', encoding='utf8').write(t); print(sys.argv[1], round(os.path.getsize(sys.argv[1]) / 1e6, 1), 'MB', len(fs), 'archivos')
