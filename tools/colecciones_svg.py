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
    body += "\n.c-td{mix-blend-mode:multiply}\n.c-td .c-pm{mix-blend-mode:normal}\n"
    return "<style>" + body + "</style>"
src = re.sub(r"<style>(.*?)</style>", css, src, flags=re.S)
src = src.replace("<svg ", '<svg class="col-svg" preserveAspectRatio="xMidYMin meet" ', 1)
open(os.path.join(ROOT, "tools/custom/colecciones.svg"), "w", encoding="utf-8").write(src)
print("embebidas:", len(seen), "kb svg:", len(src) // 1024)
for orig, slug in sorted(linked): print("FALTA", slug, "<-", orig)
