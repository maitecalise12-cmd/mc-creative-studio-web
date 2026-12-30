"""Fuego Nativo: página armada a partir de la lámina de Mai (FUEGO NATIVO.pdf, 30/12/2026).
Las medidas son las de la lámina (1920 de ancho); se pasan a % para que escale completa."""
import json, pathlib

MERCH = json.loads((pathlib.Path(__file__).parent / "custom" / "fuego_merch.json").read_text())


def box(x0, y0, x1, y1, w, h):
    return f"left:{x0/w*100:.3f}%;top:{y0/h*100:.3f}%;width:{(x1-x0)/w*100:.3f}%;height:{(y1-y0)/h*100:.3f}%"


def body(p, t, a, back):
    en = t["lang"] == "en"
    L = lambda es, e: e if en else es
    d = f'{a}img/work/fuego-nativo/lamina/'
    img = lambda n, alt="", extra="": f'<img src="{d}{n}.webp" alt="{alt}" loading="lazy" decoding="async"{extra}>'

    calle = "".join(f'<figure class="fn-c{i}">{img(f"calle-{i}", alt)}</figure>' for i, alt in enumerate([
        L("Cartel de Fuego Nativo en una avenida", "Fuego Nativo street sign on an avenue"),
        L("Afiche de Fuego Nativo en la calle", "Fuego Nativo poster in a street display"),
        L("Instalación: un choripán gigante en la plaza", "Installation: a giant choripán in the square")], 1))

    # centro, tamaño y giro de cada plato, tal como están en la lámina
    iconos = "".join(f'<span class="fn-ico" style="--k:{k};--r:{g}deg;{box(x-w/2, 245.5-h/2, x+w/2, 245.5+h/2, 1920, 487)}">{img("ico-" + n)}</span>'
        for k, (n, x, w, h, g) in enumerate([
            ("choripan", 408.8, 217.5, 126.5, -14.5), ("brochette", 707.8, 309.6, 90, 11.5), ("provoleta", 1011.8, 213.1, 160.4, 0),
            ("hongos", 1266.9, 179, 118.8, 9.4), ("costillar", 1533, 186.9, 155.3, 4.6)]))

    posts = "".join(f'<span class="fn-post" style="--k:{r*3+c};--dx:{1-c};--dy:{1-r};{box(x, y, x+543, y+679, 5421, 2752)}">{img(f"post-{r*3+c+1}")}</span>'
        for r, y in enumerate((284, 1036, 1789)) for c, x in enumerate((1270, 1903, 2537)))
    car = "".join(f'<span class="fn-car" data-pos="{i-1}">{img(f"car-{i+1}")}</span>' for i in range(3))

    merch = "".join(f'<span class="fn-m fn-m-{k}" style="{box(*MERCH[k], 2197, 2055)};--k:{i}">{img("merch-" + k)}</span>'
        for i, k in enumerate(["izq", "der", "posavasos", "logo", "a", "b", "c", "d", "e", "f", "g"]))

    # programa: 4 columnas x 2 filas; se dibuja desde un solo archivo con background-position
    def pan(c, r):
        return (f'<span class="fn-pan fn-r{r}"><i class="fn-front" style="background-image:url({d}programa.webp);'
                f'background-position:{c/3*100:.3f}% {r*100}%"><b class="fn-papel" style="background-image:url({d}papel.webp);background-position:{c/3*100:.3f}% {r*100}%"></b></i>'
                f'<i class="fn-dorso"><b class="fn-papel" style="background-image:url({d}papel.webp);background-position:{c/3*100:.3f}% {r*100}%;transform:scaleX(-1)"></b></i></span>')
    col = lambda c, inner="": f'<span class="fn-col fn-col{c}">{pan(c, 1)}{pan(c, 0)}{inner}</span>'
    hoja = col(2, col(3) + col(1, col(0)))

    return f'''
  <article class="fn" aria-label="{p["title"]}">
    <h1 class="sr-only">{p["title"]}</h1>
    <section class="fn-hero">
      <a class="back fn-back" href="{back[0]}">{back[1]} {t["back"]}</a>
      <video class="fn-id" muted playsinline preload="auto" aria-hidden="true" loop data-src="{d}id.mp4" data-k4="{d}id-4k.mp4"></video>
      <div class="fn-logo"><img src="{d}logo.webp" alt="Fuego Nativo"></div>
      <canvas class="fn-brasas" aria-hidden="true"></canvas>
    </section>
    <section class="fn-viaje" data-dir="{d}"><div class="fn-calle">{calle}</div><canvas class="fn-camara" aria-hidden="true"></canvas></section>
    <section class="fn-iconos" aria-hidden="true">{iconos}<canvas class="fn-humo"></canvas></section>
    <section class="fn-chica">
      <div class="fn-chica-bg">{img("chica-fondo")}</div>
      <div class="fn-chica-fig">{img("chica", L("Ilustración: una mujer con trenzas come un choripán", "Illustration: a woman with braids eating a choripán"))}</div>
    </section>
    <section class="fn-redes" aria-label="{L("Redes sociales", "Social media")}">
      <span class="fn-sello" style="{box(277, 987, 1055, 1765, 5421, 2752)}">{img("sello")}</span>
      <div class="fn-posts">{posts}</div>
      <div class="fn-tel" style="{box(4026, 815, 4536, 1885, 5421, 2752)}">{img("telefono")}</div>
      <div class="fn-cars">{car}</div>
    </section>
    <section class="fn-stream" aria-label="Streaming">
      <div class="fn-escena">{img("stream", L("Pantallas del streaming de Fuego Nativo", "Fuego Nativo streaming screens"))}
        <span class="fn-luz"></span>
        <span class="fn-fuego" style="{box(2068, 300, 2902, 672, 3142, 2055)}"></span>
        <video class="fn-espera" muted playsinline preload="none" aria-hidden="true" src="{d}espera.mp4" style="{box(168, 435, 1708, 1314.5, 3142, 2055)}"></video>
        <span class="fn-off" style="--k:0;{box(166, 433, 1710, 1316, 3142, 2055)}"></span>
        <span class="fn-off" style="--k:1;{box(1978, 226, 2992, 803, 3142, 2055)}"></span>
        <span class="fn-off" style="--k:2;{box(1978, 1223, 2992, 1799, 3142, 2055)}"></span>
      </div>
      <div class="fn-mini" aria-hidden="true"><i style="background-image:url({d}stream.webp)"></i><i style="background-image:url({d}stream.webp)"></i></div>
    </section>
    <section class="fn-merch" aria-label="Merchandising"><div class="fn-mesa">{merch}</div></section>
    <section class="fn-impreso">
      <div class="fn-prog"><button type="button" class="fn-hoja-btn" aria-label="{L("Girar el programa para leer el otro lado", "Turn the programme to read the other side")}"><span class="fn-giro"><span class="fn-sombra"></span><span class="fn-hoja">{hoja}</span></span></button></div>
      <div class="fn-afiche"><span>{img("afiche", L("Afiche ilustrado: un parrillero sobre las brasas", "Illustrated poster: a grill master over the embers"))}</span></div>
      <p class="fn-girar" aria-hidden="true">{L("Tocá el programa para girarlo", "Tap the programme to turn it")}</p>
    </section>
  </article>
  <link rel="stylesheet" href="{a}css/fuego.css">
  <script src="{a}js/fuego.js" defer></script>'''
