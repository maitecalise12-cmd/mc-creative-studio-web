"""Convierte el SVG de Colecciones (export de Illustrator) en un SVG liviano para incrustar en la página del proyecto.
Uso: python3 tools/colecciones_svg.py <ruta al svg original>
- Extrae las imágenes base64 a assets/img/work/colecciones/svg/ (webp)
- Las imágenes vinculadas (archivos locales de Mai) apuntan a assets/img/work/colecciones/svg/<nombre>.webp
- Prefija clases e ids con "c-" para que no choquen con el CSS de la web
- Fuentes: Typeka y Myriad Pro desde el kit de Adobe Fonts
"""
import re, sys, base64, io, os, hashlib
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets/img/work/colecciones/svg")
src = open(sys.argv[1], encoding="utf-8").read()
src = re.sub(r"<metadata>.*?</metadata>", "", src, flags=re.S)
src = re.sub(r"<\?xml[^>]*>\s*", "", src)

def save(img, name, maxd=2400):
    if max(img.size) > maxd:
        r = maxd / max(img.size); img = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    if img.mode not in ("RGB", "RGBA"): img = img.convert("RGBA")
    img.save(os.path.join(OUT, name), "WEBP", quality=82, method=4)

seen = {}
def embed(m):
    data = m.group(1)
    h = hashlib.md5(data.encode()).hexdigest()[:10]
    if h not in seen:
        name = f"e{len(seen):02d}.webp"; seen[h] = name
        save(Image.open(io.BytesIO(base64.b64decode(data))), name)
    return f'xlink:href="{{A}}img/work/colecciones/svg/{seen[h]}"'
src = re.sub(r'xlink:href="data:image/[a-z]+;base64,([^"]+)"', embed, src)

linked = set()
def link(m):
    fn = m.group(1).split("/")[-1]
    slug = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(fn)[0].lower()).strip("-") + ".webp"
    linked.add((m.group(1), slug))
    return f'xlink:href="{{A}}img/work/colecciones/svg/{slug}"'
src = re.sub(r'xlink:href="(\.\./[^"]+)"', link, src)

# prefijo de clases e ids
src = re.sub(r'class="([^"]+)"', lambda m: 'class="' + " ".join("c-" + c for c in m.group(1).split()) + '"', src)
src = re.sub(r'\bid="([^"]+)"', r'id="c-\1"', src)
src = re.sub(r'(xlink:href|href)="#([^"]+)"', r'\1="#c-\2"', src)
src = re.sub(r'url\(#([^)]+)\)', r'url(#c-\1)', src)
def css(m):
    body = m.group(1)
    body = re.sub(r'(?<![\w-])\.([a-zA-Z][\w-]*)(?=[\s,{.:])', r'.c-\1', body)
    body = body.replace("font-family: Typeka-Regular, Typeka", "font-family: typeka, monospace; font-weight: 400")
    body = body.replace("font-family: Typeka-Mix, Typeka", "font-family: typeka, monospace; font-weight: 500")
    body = body.replace("font-family: Typeka-Bold, Typeka", "font-family: typeka, monospace; font-weight: 700")
    body = body.replace("font-family: MyriadPro-Regular, 'Myriad Pro'", "font-family: myriad-pro, sans-serif; font-weight: 400")
    # Illustrator no aísla los grupos de recorte: la textura en multiplicar va en el grupo, no en la imagen recortada
    body += "\n.c-td{mix-blend-mode:multiply}\n.c-td .c-pm{mix-blend-mode:normal}\n.c-qc{mix-blend-mode:normal}\n"
    return "<style>" + body + "</style>"
src = re.sub(r"<style>(.*?)</style>", css, src, flags=re.S)
# Illustrator exporta sombras con filtros en espacio de usuario sobre imágenes escaladas: el navegador las recorta.
# Se envuelve la imagen en un grupo con esa clase para que el filtro use las coordenadas de la mesa de trabajo.
_st = re.search(r"<style>(.*?)</style>", src, re.S).group(1)
_fcls = set()
for _m in re.finditer(r"([^{}]+)\{([^}]*filter:[^}]*)\}", _st):
    _fcls |= set(re.findall(r"\.(c-[\w-]+)", _m.group(1)))
def _wrap(m):
    cls = m.group(1).split()
    f = [c for c in cls if c in _fcls]
    if not f: return m.group(0)
    rest = " ".join(c for c in cls if c not in _fcls)
    img = m.group(0).replace(f'class="{m.group(1)}"', f'class="{rest}"' if rest else "")
    return f'<g class="{" ".join(f)}">{img}</g>'
src = re.sub(r'<image class="([^"]+)"[^>]*/>', _wrap, src)
src = src.replace("<svg ", '<svg class="col-svg" preserveAspectRatio="xMidYMin meet" ', 1)
# el afiche (ploteo) se reemplaza por el PDF en alta calidad que pasó Mai (ploteo.webp, 2400 px)
src = re.sub(r'<image ([^>]*)transform="translate\(485 1230\) scale\(\.5\)"[^>]*/>',
             lambda m: '<image ' + re.sub(r'(width|height)="[^"]*"\s*', '', m.group(1)) +
             'x="492.78" y="1238.41" width="920.54" height="1314.18" preserveAspectRatio="xMidYMid meet" xlink:href="{A}img/work/colecciones/svg/ploteo.webp"/>', src)

# achicar cada imagen al tamaño en que se ve (x2 para pantallas retina): la página carga mucho más rápido
def _scale(tr):
    m = re.search(r"scale\(([\d.]+)(?:\s+([\d.]+))?\)", tr or "")
    return float(m.group(1)) if m else 1.0
disp = {}
defs = {}
for m in re.finditer(r"<image\b([^>]*)/?>", src):
    at = m.group(1)
    w = float(re.search(r'width="([\d.]+)"', at).group(1))
    f = re.search(r'svg/([^"]+)"', at).group(1)
    if f in ("ploteo.webp", "bsas.webp"): continue
    i = re.search(r'id="([^"]+)"', at)
    tr = re.search(r'transform="([^"]+)"', at)
    if i: defs[i.group(1)] = (f, w)
    if tr or not i: disp[f] = max(disp.get(f, 0), w * _scale(tr.group(1) if tr else ""))
for m in re.finditer(r"<use\b([^>]*)>", src):
    at = m.group(1)
    h = re.search(r'href="#([^"]+)"', at); tr = re.search(r'transform="([^"]+)"', at)
    if h and h.group(1) in defs:
        f, w = defs[h.group(1)]
        disp[f] = max(disp.get(f, 0), w * _scale(tr.group(1) if tr else ""))
for f, d in disp.items():
    path = os.path.join(OUT, f)
    im = Image.open(path); target = max(96, int(d * 2))
    if im.width > target * 1.15:
        im.resize((target, max(1, round(im.height * target / im.width))), Image.LANCZOS).save(path, "WEBP", quality=82, method=4)
# bloque Buenos Aires (mapa, Primera Junta, Operación Cóndor): Mai pidió usar su bsas.pdf en alta.
# Se borran los elementos del SVG que caen enteros dentro del rectángulo y se coloca bsas.webp (3976 px) encima.
BX, BY, BW, BH = -35, 2687, 1987.82, 1187.68
if os.path.exists(os.path.join(OUT, "bsas.webp")) and not os.environ.get("SKIP_BSAS"):
    from playwright.sync_api import sync_playwright
    LEAF = r'<text\b.*?</text>|<(?:path|line|rect|polyline|polygon|image|use|circle|ellipse)\b[^>]*?/>'
    html = "<html><body style='margin:0'>" + src.replace("{A}", "file://" + ROOT + "/assets/").replace('class="col-svg"', 'class="col-svg" width="1920"') + "</body></html>"
    tmp = "/tmp/_col_measure.html"; open(tmp, "w", encoding="utf-8").write(html)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = b.new_page(viewport={"width": 1920, "height": 1000})
        pg.goto("file://" + tmp); pg.wait_for_timeout(1500)
        hide = pg.evaluate("""([x,y,w,h]) => {
          const svg=document.querySelector('svg'); const r0=svg.getBoundingClientRect(); const k=r0.width/1920;
          const els=[...svg.querySelectorAll('text,path,line,rect,polyline,polygon,image,use,circle,ellipse')];
          const out=[];
          els.forEach((e,i)=>{ if(e.closest('defs,clipPath,mask,filter,symbol,pattern')) return;
            const r=e.getBoundingClientRect(); if(!r.width&&!r.height) return;
            const ex=(r.left-r0.left)/k, ey=(r.top-r0.top)/k, ew=r.width/k, eh=r.height/k;
            if(ex>=x-2&&ey>=y-2&&ex+ew<=x+w+2&&ey+eh<=y+h+2) out.push(i); });
          return out; }""", [BX, BY, BW, BH])
        b.close()
    hide = set(hide); cnt = [-1]
    def _h(m):
        cnt[0] += 1
        return "" if cnt[0] in hide else m.group(0)
    src = re.sub(LEAF, _h, src, flags=re.S)
    src = src.replace("</svg>", f'<image class="c-bsas" x="{BX}" y="{BY}" width="{BW}" height="{BH}" xlink:href="{{A}}img/work/colecciones/svg/bsas.webp"/></svg>')
    print("bsas: ocultos", len(hide))
open(os.environ.get("SVG_OUT") or os.path.join(ROOT, "tools/custom/colecciones.svg"), "w", encoding="utf-8").write(src)
print("embebidas:", len(seen), "kb svg:", len(src) // 1024)
for orig, slug in sorted(linked): print("FALTA", slug, "<-", orig)
