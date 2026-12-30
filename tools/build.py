"""Genera la web de MC Creative Studio (EN en la raíz, ES en /es). Identidad 2026 (manual v1.0).
Uso: python3 tools/build.py  (desde la carpeta web/)
Todos los textos están acá: editarlos y volver a correr el script."""
import os
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
WA = "5491162907198"
LINKS = dict(behance="https://www.behance.net/maitecalise", instagram="https://www.instagram.com/mc.cstudio/",
             ig_handle="@mc.cstudio", email="mc.creative.st@gmail.com", wa_display="+54 9 11 6290 7198")
TYPEKIT = '<link rel="stylesheet" href="https://use.typekit.net/gts1kmc.css">'
SEARCH = ("Bilingual website for a small creative studio offering branding, web design and social media. Visitors scroll "
          "through a manifesto, a portfolio of case studies, services, a five-step process, an about section and contact links. "
          "Black, red and cream with soft red and ultramarine light halos, a calligraphic monogram, giant uppercase grotesque headlines and italic serif accents. "
          "Studio portfolio, agency landing page.")

# ---------- proyectos ----------
# images: cantidad de archivos NN.webp en assets/img/work/<slug>/
PROJECTS = [
 dict(slug="emeca", title="EMECA", images=7,
  en=dict(cat="Branding", kind="Brand identity",
   intro="Brand identity for a sports marketing agency that offers graphic design and social media strategy to players, coaches and agencies.",
   about="EMECA helps athletes improve their image and digital presence. The goal was to position the agency as a premium, high-quality service, with an identity that feels solid and professional.",
   did=["Logotype", "Colour palette and typography", "Sports iconography and graphic elements", "Stationery and apparel", "Brand voice: “Your image plays too”"]),
  es=dict(cat="Branding", kind="Identidad de marca",
   intro="Identidad de marca para una agencia de marketing deportivo que ofrece diseño gráfico y asesoramiento estratégico en redes a jugadores, entrenadores y agencias.",
   about="EMECA ayuda a deportistas a mejorar su imagen y su presencia digital. El objetivo fue posicionar a la agencia como un servicio premium y de calidad, con una identidad que proyecte solidez y profesionalismo.",
   did=["Logotipo", "Paleta cromática y tipografía", "Iconografía deportiva y elementos gráficos", "Papelería e indumentaria", "Voz de marca: “Tu imagen también juega”"])),
 dict(slug="finca-seleccion", title="Finca Selección", images=9,
  en=dict(cat="Packaging", kind="Packaging",
   intro="Visual identity and packaging system for Finca Selección, a premium filled-pasta brand.",
   about="The concept: bringing the experience of a restaurant dinner into the home, combining quality ingredients with the value of handmade craft. From there we built a gourmet, sophisticated and contemporary visual language, applied to a packaging system of three flavours.",
   did=["Visual identity", "Packaging system for three flavours", "Illustration and pattern", "Point-of-sale poster"]),
  es=dict(cat="Packaging", kind="Packaging",
   intro="Identidad visual y sistema de packaging para Finca Selección, una marca premium de pasta rellena.",
   about="El concepto: llevar la experiencia de una cena de restaurante al hogar, combinando la calidad de la materia prima con el valor de lo artesanal. A partir de ahí se construyó un lenguaje visual gourmet, sofisticado y contemporáneo, aplicado a un sistema de packaging de tres variedades.",
   did=["Identidad visual", "Sistema de packaging de tres variedades", "Ilustración y trama", "Afiche para punto de venta"])),
 dict(slug="morfograma", title="Morfograma", images=8,
  en=dict(cat="Editorial", kind="Editorial",
   intro="A 100-page encyclopedia on the laws of the universe, designed as one expanded visual narrative.",
   about="The brief was a free-format editorial piece. We built our own generative systems to organise the content, chapter by chapter, and consolidated them into a coherent and dynamic visual language.",
   did=["Editorial design (100 pages)", "Icon system per chapter", "Illustration", "Fold-outs and special pieces"]),
  es=dict(cat="Editorial", kind="Editorial",
   intro="Una enciclopedia de 100 páginas sobre las leyes del universo, pensada como una narrativa visual expandida.",
   about="La consigna era una pieza editorial de formato libre. Se construyeron sistemas de generación propios para organizar el contenido capítulo por capítulo, consolidando un lenguaje visual coherente y dinámico.",
   did=["Diseño editorial (100 páginas)", "Sistema de íconos por capítulo", "Ilustración", "Desplegables y piezas especiales"])),
 dict(slug="minujin", title="Centro Cultural Minujín", images=4,
  en=dict(cat="Posters", kind="Posters",
   intro="Identity and two posters for a cultural centre built around the rebellious spirit of Marta Minujín.",
   about="A centre that stands against all censorship and every limit: an open culture that isn't afraid of being strange or different. Not an official reference, but a territory of creative freedom. The posters had to say exactly that.",
   did=["Concept and message", "Logotype", "Two advertising posters"]),
  es=dict(cat="Afiches", kind="Afiches",
   intro="Identidad y dos afiches para un centro cultural construido a partir de la rebeldía de Marta Minujín.",
   about="Un centro que se posiciona contra toda censura y todo límite: una cultura abierta que no teme ser rara ni diferente. No busca ser un referente oficial, sino un territorio de libertad creativa. Los afiches tenían que decir exactamente eso.",
   did=["Concepto y mensaje", "Logotipo", "Dos piezas publicitarias"])),
 dict(slug="jessica-walsh", title="Jessica Walsh", images=4,
  en=dict(cat="Editorial", kind="Editorial",
   intro="A highly complex newspaper double page about designer Jessica Walsh.",
   about="Designed to hold several reading levels that invite a progressive exploration of the content. The focus: applying the right resources to each type of text and refining composition, hierarchy and legibility.",
   did=["Editorial layout", "Typographic hierarchy", "Infographics"]),
  es=dict(cat="Editorial", kind="Editorial",
   intro="Una doble página de diario de alta complejidad sobre la diseñadora Jessica Walsh.",
   about="Diseñada para contener múltiples niveles de lectura que invitan a una exploración progresiva del contenido. El foco: aplicar los recursos adecuados a cada tipo de texto y perfeccionar la composición, la jerarquía y la legibilidad.",
   did=["Diagramación editorial", "Jerarquía tipográfica", "Infografía"])),
 dict(slug="calise-maite", title="Calise Maite", images=7,
  en=dict(cat="Branding", kind="Our own brand",
   intro="The personal identity where the MC monogram was born.",
   about="We wanted a coherent visual system able to adapt to the different worlds of communication. A fine, delicate aesthetic where precision and subtlety stand out, without losing presence as a brand.",
   did=["Monogram and logo construction", "Colour palette and typography", "Graphic elements", "Applications"]),
  es=dict(cat="Branding", kind="Marca propia",
   intro="La identidad personal donde nació el monograma de MC.",
   about="Buscábamos un sistema visual coherente, capaz de adaptarse a los distintos universos de la comunicación. Una estética fina y delicada, donde se destaquen la precisión y la sutileza, sin perder presencia como marca.",
   did=["Monograma y construcción del logo", "Paleta cromática y tipografías", "Elementos gráficos", "Aplicaciones"])),
]
import fuego_lamina

FUEGO = dict(slug="fuego-nativo", title="Fuego Nativo", images=15, video=dict(after=0, src="motion.mp4", poster="motion_poster.jpg"), lamina="fuego",
  en=dict(cat="Branding · Web · Campaign", kind="Event identity",
   intro="Identity, website and campaign for Fuego Nativo, a four-day festival of food cooked over the fire in Palermo Soho.",
   about="Fuego Nativo invites people to enjoy good food, discover new combinations and spend time around the embers. We built a warm, illustrated and loud identity, and took it everywhere the festival had to be: the web, the street, social media and the merch.",
   did=["Identity and logotype", "Illustration system", "Website: desktop and mobile", "Street campaign: posters, bus shelters and billboards", "Social media and merch", "Motion identity"]),
  es=dict(cat="Branding · Web · Campaña", kind="Identidad de evento",
   intro="Identidad, sitio web y campaña para Fuego Nativo, un festival de comida a las brasas de cuatro días en Palermo Soho.",
   about="Fuego Nativo es un encuentro para disfrutar de la buena comida, descubrir nuevas combinaciones y pasarla bien alrededor de las brasas. Construimos una identidad cálida, ilustrada y con mucha presencia, y la llevamos a todos los lugares donde el festival tenía que estar: la web, la calle, las redes y el merchandising.",
   did=["Identidad y logotipo", "Sistema de ilustración", "Sitio web: desktop y celular", "Campaña en vía pública: afiches, mupis y gigantografías", "Redes sociales y merchandising", "Identidad en movimiento"]))
CANIGGIA = dict(slug="claudio-caniggia", title="Claudio Caniggia", images=6,
  en=dict(cat="Branding", kind="Personal brand",
   intro="A personal brand for Claudio Caniggia, “El hijo del viento” (the son of the wind).",
   about="The starting point was speed: the C7 monogram, slanted strokes that cut across the layout like a sprint, and a palette of black, electric blue and white. A strong slab typeface for the name and a calligraphic script for the nickname complete a system with movement and attitude.",
   did=["C7 monogram and logotype", "Colour palette", "Typography: Centrifuge and DM Sans", "Graphic elements and iconography"]),
  es=dict(cat="Branding", kind="Marca personal",
   intro="Una marca personal para Claudio Caniggia, “El hijo del viento”.",
   about="El punto de partida fue la velocidad: el monograma C7, trazos inclinados que atraviesan la composición como una corrida y una paleta de negro, azul eléctrico y blanco. Una tipografía de remates rectos para el nombre y una caligráfica para el apodo completan un sistema con movimiento y actitud.",
   did=["Monograma C7 y logotipo", "Paleta cromática", "Tipografía: Centrifuge y DM Sans", "Elementos gráficos e iconografía"]))
MEMORIA = dict(slug="colecciones", title="Colecciones", images=8, custom="colecciones",
  en=dict(cat="Editorial", kind="Editorial collection",
   intro="An A1 editorial collection about the last civic-military dictatorship in Argentina (1976–1983).",
   about="The pieces borrow the language of the state itself (registries, official records, ID documents, classified files) to turn it against forgetting. A cold, bureaucratic typographic system, black and white with acid green and magenta, organises the timeline, the clandestine detention centres, Malvinas, the 1978 World Cup and cultural censorship.",
   did=["Concept and editorial system", "Layout of 35 A1 pieces", "Infographics and maps", "Typographic hierarchy across reading levels"]),
  es=dict(cat="Editorial", kind="Colección editorial",
   intro="Una colección editorial en formato A1 sobre la última dictadura cívico-militar argentina (1976–1983).",
   about="Las piezas toman el lenguaje del propio Estado (registros, actas, documentos de identidad, expedientes) para volverlo en contra del olvido. Un sistema tipográfico frío y burocrático, en blanco y negro con verde ácido y magenta, ordena la cronología, los centros clandestinos de detención, Malvinas, el Mundial 78 y la censura cultural.",
   did=["Concepto y sistema editorial", "Diagramación de 35 piezas A1", "Infografías y mapas", "Jerarquía tipográfica en varios niveles de lectura"]))
_by = {p["slug"]: p for p in PROJECTS}
TRASTES = dict(slug="trastes", title="Trastes", images=1,
  en=dict(cat="Web design", kind="Web design",
   intro="Website for Trastes, a luthier workshop building one-of-a-kind, handmade instruments.",
   about="The site had to feel as crafted as the instruments: a dark, bold layout with torn-paper textures and red accents, built around the idea of “against the prefabricated”, with an interactive configurator for custom builds.",
   did=["UX and visual design", "Desktop and mobile", "Interactive instrument configurator", "Development"]),
  es=dict(cat="Diseño web", kind="Diseño web",
   intro="Sitio web para Trastes, un taller de luthería que construye instrumentos únicos, hechos a mano.",
   about="La web tenía que sentirse tan artesanal como los instrumentos: una composición oscura y contundente, con texturas de papel rasgado y acentos en rojo, construida alrededor de la idea de ir “contra lo prefabricado”, con un configurador interactivo para encargos a medida.",
   did=["Diseño UX y visual", "Desktop y celular", "Configurador interactivo de instrumentos", "Desarrollo"]))
TYPEZINE = dict(slug="typezine", title="Typezine", images=1,
  en=dict(cat="Editorial", kind="Editorial",
   intro="An astral glossary designed as a typographic zine.",
   about="Typography as the main material: terms from astrology and astronomy organised like a star chart, with orbits, coordinates and a precise, airy layout.",
   did=["Concept", "Typographic composition", "Editorial system"]),
  es=dict(cat="Editorial", kind="Editorial",
   intro="Un glosario astral diseñado como fanzine tipográfico.",
   about="La tipografía como material principal: términos de astrología y astronomía organizados como una carta estelar, con órbitas, coordenadas y una diagramación precisa y aireada.",
   did=["Concepto", "Composición tipográfica", "Sistema editorial"]))
# color distintivo de cada proyecto (fondo de la fila al pasar el cursor) y color del texto encima
TONE = {"emeca": ("#BCD4E6", "#000"), "fuego-nativo": ("#5E0251", "#FFFEF3"), "trastes": ("#D90012", "#FFFEF3"),
        "finca-seleccion": ("#26265E", "#FFFEF3"), "claudio-caniggia": ("#0055FD", "#FFFEF3"), "morfograma": ("#F0702A", "#000"),
        "colecciones": ("#3BFF2E", "#000"), "typezine": ("#111111", "#FFFEF3")}
PROJECTS = [_by["emeca"], FUEGO, TRASTES, _by["finca-seleccion"], CANIGGIA, _by["morfograma"], MEMORIA, TYPEZINE]

C = {
 "en": dict(
  lang="en", title="MC Creative Studio · Branding, web & social media",
  desc="MC Creative Studio is a creative studio from Buenos Aires. Branding, web design and social media for brands that want to look as good as what they offer.",
  nav=["Work", "Services", "Process", "Studio"], cta="Start a project", menu="Menu",
  h1="Nothing left<br>to chance",
  sub="MC Creative Studio is a creative studio from Buenos Aires. We design brands, websites and social content for businesses that want to look as good as what they offer.",
  see="See the work",
  m_label="how we think",
  manifesto="Design isn't just about making things look good. It's about thinking, making decisions and building a visual answer with intent. <em>Every detail communicates.</em>",
  s_label="services", s_title="What we do",
  s_lead="We're not a supplier of graphic pieces. We're a creative partner: we understand your context first, then design what your brand actually needs.",
  services=[
   ("Branding", "Strategy and identity systems that make your brand recognizable and consistent wherever it shows up.",
    ["Brand strategy", "Creative direction", "Visual identity", "Graphic systems", "Brand guidelines"]),
   ("Web design", "Websites designed and built around your brand: clear, fast and easy to navigate, so visits turn into conversations.",
    ["UX & visual design", "Development", "Landing pages", "Content structure"]),
   ("Social media", "Content design and account management that keeps your brand consistent, one post at a time.",
    ["Content strategy", "Post & story design", "Account management", "Templates"]),
  ],
  also="Also: creative direction, editorial and print design, packaging and promotional pieces.",
  w_label="selected work", w_title="Selected work",
  w_lead="Every project starts with a question, not a template.",
  view="View project",
  p_label="process", p_title="How we work",
  steps=[("Listen before designing", "A first call and a brief to really understand your brand, your audience and your goals."),
         ("Agree on the plan", "Scope, deliverables, timeline and review rounds, all in writing before we start."),
         ("Propose with reasons", "Creative direction and moodboards that set the path, explained decision by decision."),
         ("Keep you in the loop", "Clear communication and the deadlines we agreed on. No surprises."),
         ("Deliver a complete system", "Every file you need, plus a guide so your brand stays consistent after we hand it over.")],
  st_label="the studio", st_title="The studio",
  studio=["MC Creative Studio is led by Maite Calise, a graphic designer based in Buenos Aires. Mai is in every project: you talk directly to the person making the creative decisions.",
          "We work with businesses that see design as a tool to communicate, build an identity and stand out, and we stay with them as they grow. We treat every brand as if it were our own."],
  values=["Criteria", "Rigor", "Intent", "Applied creativity", "Versatility"],
  c_label="contact", c_title="Shall we talk?",
  c_lead="Tell us about your brand and where you want to take it. We'll get back to you within two business days.",
  write="Message us on WhatsApp",
  wa_text="Hi! I have a project in mind and I'd love to know more about MC Creative Studio.",
  foot="Buenos Aires, Argentina · Working worldwide",
  about_h="About the project", did_h="What we did", next_h="Next project", back="All work",
  case_cta="Have a project like this in mind?",
  work_dir="work",
 ),
 "es": dict(
  lang="es", title="MC Creative Studio · Branding, web y redes",
  desc="MC Creative Studio es un estudio creativo de Buenos Aires. Branding, diseño web y redes sociales para marcas que quieren estar a la altura de lo que ofrecen.",
  nav=["Proyectos", "Servicios", "Proceso", "Estudio"], cta="Empezar un proyecto", menu="Menú",
  h1="Nada<br>al azar",
  sub="MC Creative Studio es un estudio creativo de Buenos Aires. Diseñamos marcas, sitios web y contenido para redes para negocios que quieren estar a la altura de lo que ofrecen.",
  see="Ver proyectos",
  m_label="cómo pensamos",
  manifesto="El diseño no es solamente hacer que algo se vea bien. Es pensar, tomar decisiones y construir una respuesta visual con intención. <em>Cada detalle comunica.</em>",
  s_label="servicios", s_title="Servicios",
  s_lead="No somos un proveedor de piezas gráficas. Somos un socio creativo: primero entendemos tu contexto y después diseñamos lo que tu marca necesita de verdad.",
  services=[
   ("Branding", "Estrategia y sistemas de identidad para que tu marca sea reconocible y coherente en cada lugar donde aparece.",
    ["Estrategia de marca", "Dirección creativa", "Identidad visual", "Sistemas gráficos", "Manual de marca"]),
   ("Diseño web", "Sitios diseñados y desarrollados a partir de tu marca: claros, rápidos y fáciles de recorrer, para que las visitas se conviertan en consultas.",
    ["Diseño UX y visual", "Desarrollo", "Landing pages", "Estructura de contenidos"]),
   ("Redes sociales", "Diseño de contenido y manejo de cuentas para que tu marca se vea consistente, posteo a posteo.",
    ["Estrategia de contenido", "Diseño de posteos e historias", "Manejo de cuentas", "Plantillas"]),
  ],
  also="También: dirección creativa, diseño editorial e impreso, packaging y piezas promocionales.",
  w_label="proyectos", w_title="Proyectos",
  w_lead="Cada proyecto arranca con una pregunta, no con una plantilla.",
  view="Ver proyecto",
  p_label="proceso", p_title="El proceso",
  steps=[("Escuchar antes de diseñar", "Una primera charla y un brief para entender de verdad tu marca, tu público y tus objetivos."),
         ("Acordar el plan", "Alcance, entregables, tiempos y rondas de revisión, todo por escrito antes de empezar."),
         ("Proponer con fundamento", "Dirección creativa y moodboards que marcan el camino, explicados decisión por decisión."),
         ("Comunicar y cumplir", "Comunicación clara y los plazos que acordamos. Sin sorpresas."),
         ("Entregar un sistema completo", "Todos los archivos que necesitás y una guía para que tu marca siga siendo coherente después de la entrega.")],
  st_label="el estudio", st_title="El estudio",
  studio=["MC Creative Studio está dirigido por Maite Calise, diseñadora gráfica de Buenos Aires. Mai está en cada proyecto: hablás directamente con quien toma las decisiones creativas.",
          "Trabajamos con negocios que ven el diseño como una herramienta para comunicar, construir identidad y diferenciarse, y los acompañamos mientras crecen. Trabajamos cada marca como si fuera nuestra."],
  values=["Criterio", "Exigencia", "Intención", "Creatividad aplicada", "Versatilidad"],
  c_label="contacto", c_title="¿Hablamos?",
  c_lead="Contanos sobre tu marca y hacia dónde querés llevarla. Te respondemos en dos días hábiles.",
  write="Escribinos por WhatsApp",
  wa_text="¡Hola! Tengo un proyecto en mente y me gustaría saber más sobre MC Creative Studio.",
  foot="Buenos Aires, Argentina · Trabajamos con marcas de todo el mundo",
  about_h="Sobre el proyecto", did_h="Qué hicimos", next_h="Siguiente proyecto", back="Todos los proyectos",
  case_cta="¿Tenés un proyecto así en mente?",
  work_dir="proyectos",
 ),
}

# ---------- identidad 2026: textos nuevos ----------
C["en"].update(
  h1a="We make it", h1b="look better", hero_bajada="A brand that lives up to what you offer.",
  hero_tag="Creative studio<br>Branding · Web · Social", cta="Start a project",
  m_label='<span class="lnum">(.01)</span>How<span class="l2">we think<span class="ast">*</span></span>',
  manifesto="Design isn't just about making things look good. It's about thinking, making decisions and building a visual answer with intent.",
  pillars=[("Criteria", "Visual decisions answer to an intent and a goal."), ("Rigor", "Care in the process and in every delivery."),
           ("Intent", "Every element has a reason to be there."), ("Applied creativity", "Ideas turned into relevant solutions.")],
  w_label='<span class="lnum">(.02)</span>Work', w_title="Selected<br>work", w_bajada="Every project starts with a question, not a template.",
  s_label='<span class="lnum">(.03)</span>Services', s_title="What<br>we do",
  s_bajada="A creative partner, not a supplier.",
  formula='(Branding) + (Web) + (Social)<span class="ast">*</span>',
  band="Every detail<br>speaks", band_it="Nothing left to chance.",
  p_label='<span class="lnum">(.04)</span>Process', p_title="How<br>we work",
  st_label='<span class="lnum">(.05)</span>Studio', st_title="The<br>studio",
  st_bajada="We treat every brand as our own.",
  c_label='<span class="lnum">(.06)</span>Contact', c_bajada="Tell us about your brand and where you want to take it. We'll get back to you within two business days.",
  nav=["Work", "Services", "Process", "Studio", "Contact"], email_pending="Coming soon",
  photo_credit="Photography: Adobe Stock",
)
C["es"].update(
  h1a="Hacemos que", h1b="se vea mejor", hero_bajada="Que tu marca esté a la altura.",
  hero_tag="Estudio creativo<br>Branding · Web · Redes", cta="Empezar un proyecto",
  m_label='<span class="lnum">(.01)</span>Cómo<span class="l2">pensamos<span class="ast">*</span></span>',
  manifesto="El diseño no es solamente hacer que algo se vea bien. Es pensar, tomar decisiones y construir una respuesta visual con intención.",
  pillars=[("Criterio", "Las decisiones visuales responden a una intención y a un objetivo."), ("Exigencia", "Cuidado en el proceso y en cada entrega."),
           ("Intención", "Cada elemento tiene una razón de ser."), ("Creatividad aplicada", "Ideas convertidas en soluciones relevantes.")],
  w_label='<span class="lnum">(.02)</span>Proyectos', w_title="Proyectos<br>elegidos", w_bajada="Cada proyecto arranca con una pregunta, no con una plantilla.",
  s_label='<span class="lnum">(.03)</span>Servicios', s_title="Qué<br>hacemos",
  s_bajada="Socio creativo, no proveedor.",
  formula='(Branding) + (Web) + (Redes)<span class="ast">*</span>',
  band="Cada detalle<br>comunica", band_it="Nada al azar.",
  p_label='<span class="lnum">(.04)</span>Proceso', p_title="Cómo<br>trabajamos",
  st_label='<span class="lnum">(.05)</span>Estudio', st_title="El<br>estudio",
  st_bajada="Trabajamos como si fuera nuestra propia marca.",
  c_label='<span class="lnum">(.06)</span>Contacto', c_bajada="Contanos sobre tu marca y hacia dónde querés llevarla. Te respondemos en dos días hábiles.",
  nav=["Proyectos", "Servicios", "Proceso", "Estudio", "Contacto"], email_pending="Muy pronto",
  photo_credit="Fotografía: Adobe Stock",
)
C["en"].update(w_title="Selected work", idx_h="Index", idx_cols=["", "Project", "Type"], scroll="Scroll")
C["es"].update(w_title="Proyectos", idx_h="Índice", idx_cols=["", "Proyecto", "Tipo"], scroll="Scroll")
C["en"]["c_title"] = 'Shall we<br>talk?'
C["es"]["c_title"] = '¿Hablamos?'

TYPEKIT = ('<link rel="preconnect" href="https://use.typekit.net" crossorigin>\n'
           '<link rel="stylesheet" href="https://use.typekit.net/gts1kmc.css">\n'
           '<!-- respaldo si Adobe Fonts no carga -->\n'
           '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400&family=Libre+Baskerville:ital@1&display=swap">')
IDS = ["work", "services", "process", "studio", "contact"]
def _arrow(d):
    """Flecha diagonal del sistema: trazo fino con punta en escuadra. d = ne (↗), se (↘), nw (↖), sw (↙)."""
    rot = {"ne": 0, "se": 90, "sw": 180, "nw": 270}[d]
    return (f'<svg class="arrow {d}" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate({rot} 12 12)" fill="none" stroke="currentColor" '
            'stroke-width="1.5" stroke-linecap="square" vector-effect="non-scaling-stroke">'
            '<path d="M5 19 L19 5" vector-effect="non-scaling-stroke"/><path d="M8 5 H19 V16" vector-effect="non-scaling-stroke"/></g></svg>')


ARROW = _arrow("ne")
ARROW_SE = _arrow("se")
ARROW_NW = _arrow("nw")
TEXTURES = [("01_rojo_croco", "001"), ("03_azul_terciopelo", "002"), ("04_crema_lino", "003"), ("05_negro_saten", "004")]


def split(html):
    """Divide un titular en líneas (por <br>) para la animación de entrada con máscara."""
    parts = html.split("<br>")
    return "".join(f'<span class="ln"><span style="--i:{i}">{x}</span></span>' for i, x in enumerate(parts))


_TRAZO = (ROOT / "assets/img/brand/monograma_lineal_rojo.svg").read_text(encoding="utf-8")
_VB = re.search(r'viewBox="([^"]+)"', _TRAZO).group(1)
_PATHS = "".join(re.sub(r'style="[^"]*"', 'pathLength="1"', m) for m in re.findall(r'<path[^>]*/>', _TRAZO, re.S))
TRAZO = f'<svg class="trazo" viewBox="{_VB}" aria-hidden="true" fill="none" stroke="#FF0035" stroke-width="1.5">{_PATHS}</svg>'

# galería dispersa: x, y (centro, % de pantalla), ancho (vw), profundidad (parallax)
SCATTER = [(13, 24, 16, 1.0), (85, 22, 15, .7), (25, 80, 14, 1.2), (79, 79, 17, .9), (55, 15, 10, 1.4),
           (4, 56, 9, .8), (61, 87, 12, 1.1), (35, 14, 9, 1.5), (96, 50, 9, 1.2)]


def marquee(t):
    tags = [x for _, _, tg in t["services"] for x in tg] + t["also"].split(":")[1].strip(" .").split(", ")
    pills = "".join(f'<span class="pill{" on" if i % 5 == 2 else ""}">{x}</span><span class="pill sign">+</span>' for i, x in enumerate(tags))
    return f'<div class="marquee" aria-hidden="true"><div class="row"><div class="track">{pills}{pills}</div></div><div class="row rev"><div class="track">{pills}{pills}</div></div></div>'



def hover_video(p, a):
    """Animación del índice: si existe assets/video/<slug>.mp4 se muestra en lugar de la portada al pasar el cursor."""
    return f' data-video="{a}video/{p["slug"]}.mp4"' if (ROOT / "assets/video" / f'{p["slug"]}.mp4').exists() else ""


def wa_link(t):
    return f"https://wa.me/{WA}?text={quote(t['wa_text'])}"


def head(t, a, title, desc, alt_en, alt_es):
    return f'''<!DOCTYPE html>
<html lang="{t["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="claude:search" content="{SEARCH}">
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#000000">
<link rel="alternate" hreflang="en" href="{alt_en}">
<link rel="alternate" hreflang="es" href="{alt_es}">
<link rel="icon" href="{a}img/favicon.png">
{TYPEKIT}
<link rel="stylesheet" href="{a}css/style.css">
</head>'''


def header(t, a, home, alt_en, alt_es, solid=False):
    nav = "".join(f'<li><a href="{home}#{i}">{n}</a></li>' for i, n in zip(IDS, t["nav"]))
    en_cur = ' aria-current="true"' if t["lang"] == "en" else ""
    es_cur = ' aria-current="true"' if t["lang"] == "es" else ""
    return f'''<header class="site-header{' solid' if solid else ''}">
  <nav class="nav wrap" aria-label="Main">
    <a class="studio" href="{home}#top">MC Creative Studio</a>
    <a class="mono" href="{home}#top" aria-label="MC Creative Studio"><img src="{a}img/brand/MC_monograma_crema.svg" alt=""></a>
    <button class="menu-btn" aria-expanded="false">{t["menu"]}</button>
    <ul>
      {nav}
      <li class="lang"><a href="{alt_en}"{en_cur}>EN</a> / <a href="{alt_es}"{es_cur}>ES</a></li>
    </ul>
  </nav>
</header>'''


def contact(t):
    wa = wa_link(t)
    return f'''<section id="contact" class="contact rojo halo sec">
    <div class="wrap">
      <span class="label">{t["c_label"]}</span>
      <h2 class="split reveal">{split(t["c_title"] + '<span class="ast spin" style="color:var(--negro)">*</span>')}</h2>
      <p class="bajada">{t["c_bajada"]}</p>
      <a class="btn cream" href="{wa}" target="_blank" rel="noopener">{t["write"]} {ARROW}</a>
      <div class="contact-grid">
        <div><small>WhatsApp</small><a href="{wa}" target="_blank" rel="noopener">{LINKS["wa_display"]}</a></div>
        <div><small>Instagram</small><a href="{LINKS["instagram"]}" target="_blank" rel="noopener">{LINKS["ig_handle"]}</a></div>
        <div><small>Behance</small><a href="{LINKS["behance"]}" target="_blank" rel="noopener">behance.net/maitecalise</a></div>
        <div><small>Email</small><a href="mailto:{LINKS["email"]}">{LINKS["email"]}</a></div>
      </div>
    </div>
  </section>'''


def footer(t, a):
    return f'''<footer class="negro">
  <div class="wrap">
    <img class="firma" src="{a}img/brand/MC_firma_crema.svg" alt="MC Creative Studio">
    <p class="bajada" style="justify-self:end">{t["band_it"]}</p>
    <div class="rot"><span>© <span data-year>2026</span> MC Creative Studio</span><span>{t["foot"]}</span><span class="credit">{t["photo_credit"]}</span></div>
  </div>
</footer>
<script src="{a}js/main.js" defer></script>
</body>
</html>
'''


def home(t):
    en = t["lang"] == "en"
    a = "assets/" if en else "../assets/"
    alt_en = "index.html" if en else "../index.html"
    alt_es = "es/index.html" if en else "index.html"
    services = "".join(f'''
      <article class="service reveal">
        <span class="n">( 00{k+1} )</span>
        <h3>{name}</h3>
        <div><p>{txt}</p><ul>{"".join(f"<li>{x}</li>" for x in tags)}</ul></div>
      </article>''' for k, (name, txt, tags) in enumerate(t["services"]))
    n = len(PROJECTS)
    scatter = "".join(f'''
        <a class="fl" href="{t["work_dir"]}/{p["slug"]}.html" style="--x:{x};--y:{y};--w:{w};--d:{d}" data-depth="{d}" tabindex="-1" aria-hidden="true"><img src="{a}img/work/{p["slug"]}/cover.webp" alt="" loading="lazy"><span>( {k+1:03d} )</span></a>''' for k, (p, (x, y, w, d)) in enumerate(zip(PROJECTS, SCATTER)))
    rows = "".join(f'''
        <li class="reveal"><a href="{t["work_dir"]}/{p["slug"]}.html" style="--pc:{TONE[p["slug"]][0]};--pi:{TONE[p["slug"]][1]}" data-img="{a}img/work/{p["slug"]}/cover.webp"{hover_video(p, a)}>
          <span class="n">( {k+1:03d} )</span><span class="t">{p["title"]}</span><span class="k">{p[t["lang"]]["kind"]}</span>{ARROW}
          <img class="m-thumb" src="{a}img/work/{p["slug"]}/cover.webp" alt="" loading="lazy"></a></li>''' for k, p in enumerate(PROJECTS))
    projects = f'''
  <section id="work" class="work">
    <div class="scatter">
      <div class="scatter-stage">
        <div class="scatter-title">
          <span class="label">{t["w_label"]}</span>
          <h2 class="split reveal">{split(t["w_title"])}<sup>({n:02d})</sup></h2>
          <p class="bajada">{t["w_bajada"]}</p>
        </div>{scatter}
        <span class="rot scroll-hint">( {t["scroll"]} ) {ARROW_SE}</span>
      </div>
    </div>
    <div class="wrap">
      <div class="index-head rot"><span>{t["idx_h"]}</span>{"".join(f"<span>{c}</span>" for c in t["idx_cols"][1:])}<span>(.02)</span></div>
      <ol class="work-index">{rows}
      </ol>
    </div>
    <div class="cursor-img" aria-hidden="true"><img alt=""><video muted loop playsinline preload="none"></video></div>
  </section>'''
    steps = "".join(f'<li class="reveal"><span class="n">( 0{k+1} )</span><b>{h}</b><p>{p}</p></li>' for k, (h, p) in enumerate(t["steps"]))
    studio = "".join(f'<p class="expl">{p}</p>' for p in t["studio"])
    values = "".join(f"<span>{v}</span>" for v in t["values"])
    pillars = "".join(f"<div><b>{h}</b>{p}</div>" for h, p in t["pillars"])
    textures = "".join(f'<figure><img src="{a}img/photo/{f}.webp" alt="" loading="lazy"><figcaption>( {n} )</figcaption></figure>' for f, n in TEXTURES)
    return head(t, a, t["title"], t["desc"], alt_en, alt_es) + f'''
<body>
{header(t, a, "", alt_en, alt_es)}

<main id="top">
  <section class="hero negro halo">
    {TRAZO}
    <div class="wrap">
      <h1 class="split reveal"><span class="ln"><span style="--i:0">{t["h1a"]}</span></span><span class="ln l2"><span style="--i:1">{t["h1b"]}<span class="ast spin">*</span></span></span></h1>
      <p class="bajada fade">{t["hero_bajada"]}</p>
    </div>
    <div class="hero-foot">
      <div class="wrap"><span class="rot">{t["hero_tag"]}</span><span class="rot mid">( 01 )</span><a class="btn" href="#contact">{t["cta"]} {ARROW}</a></div>
    </div>
  </section>

  <section class="manifesto rojo sec">
    <div class="wrap">
      <span class="label">{t["m_label"]}</span>
      <p class="expl manif reveal">{t["manifesto"]}</p>
      <div class="pillars">{pillars}</div>
    </div>
  </section>

  {projects}

  <section id="services" class="negro halo azul sec">
    <div class="wrap">
      <div class="sec-head"><div><span class="label">{t["s_label"]}</span><h2 class="split reveal">{split(t["s_title"])}</h2><p class="bajada">{t["s_bajada"]}</p></div><span class="num">(.03)</span></div>
      <p class="expl reveal" style="max-width:520px;margin-bottom:50px">{t["s_lead"]}</p>
      <div class="services-list">{services}
      </div>
      <p class="formula">{t["formula"]}</p>
      <p class="also">{t["also"]}</p>
    </div>
    {marquee(t)}
  </section>

  <section class="photo-band" aria-label="{t["band_it"]}">
    <img src="{a}img/photo/13_auto_espejo_ventanilla.webp" alt="" loading="lazy" data-parallax=".18">
    <div class="wrap"><p class="display split reveal">{split(t["band"] + '<span class="ast spin">*</span>')}</p><p class="bajada">{t["band_it"]}</p></div>
  </section>

  <section id="process" class="negro halo rojo-luz sec">
    <div class="wrap">
      <div class="sec-head"><div><span class="label">{t["p_label"]}</span><h2 class="split reveal">{split(t["p_title"])}</h2></div><span class="num">(.04)</span></div>
      <ol class="steps">{steps}</ol>
    </div>
  </section>

  <section id="studio" class="studio sec">
    <div class="wrap studio-grid">
      <div>
        <span class="label">{t["st_label"]}</span>
        <h2 class="split reveal">{split(t["st_title"])}</h2>
        <p class="bajada" style="margin:18px 0 40px">{t["st_bajada"]}</p>
        <div class="reveal">{studio}</div>
        <div class="values">{values}</div>
      </div>
      <div class="textures reveal">{textures}</div>
    </div>
  </section>

  {contact(t)}
</main>
''' + footer(t, a)


def glyph_titles(a, top_h):
    """Títulos de Colecciones que son imagen (tipografías sucias): se animan con el cifrado usando sus propias letras."""
    import json as _j
    titles = [
        # sprite, caja en el SVG (x, y, ancho, alto), letras por palabra (px del sprite)
        ("e21.webp", (362.9985, 3693.8381, 3451 * .2532, 226 * .2532), 1747,
         [[18, 107, 180, 277, 360, 430, 469, 552], [619, 690, 763, 841, 927, 999, 1079], [1124, 1187],
          [1233, 1290, 1370, 1443, 1515, 1542, 1621, 1649, 1729]], "Memoria, verdad y justicia"),
        ("e31.webp", (366.6705, 3336.9417, 1819 * .2641, 192 * .2641), 960,
         [[33, 71, 113, 152, 198, 238, 283, 327], [376, 409, 454, 495, 539, 582], [628, 666, 706, 750, 792, 837, 881, 922]],
         "Primera junta militar"),
    ]
    out = []
    for f, (x, y, w, h), iw, words, label in titles:
        data = _j.dumps({"src": f"{a}img/work/colecciones/svg/{f}", "iw": iw, "words": words})
        out.append(f'<canvas class="col-glyph" role="img" aria-label="{label}" data-g=\'{data}\' '
                   f'style="left:{x/1920*100:.4f}%;top:{y/top_h*100:.4f}%;width:{w/1920*100:.4f}%;height:{h/top_h*100:.4f}%"></canvas>')
    return "".join(out)


def dni_books(a, top_h):
    """Colecciones: los tres DNI en abanico (como en la lámina); cada uno se hojea (pase de página por tiras, ver main.js)."""
    import json as _j
    books = [("mundial", "Mundial 1978", 8, 969), ("censura", "Censura cultural", 8, 1205), ("malvinas", "Malvinas", 8, 1104)]
    X, Y, W, H, BW = 969, 5645, 776, 377, 540     # caja del abanico y ancho de cada pliego abierto (unidades del SVG)
    tabs = "".join(f'<button type="button" class="dni-tab" data-book="{i}" aria-pressed="{str(i == 0).lower()}">{n}</button>'
                   for i, (_, n, _, _) in enumerate(books))
    stack = ""
    for i in (1, 2, 0):                              # orden de apilado de la lámina: Censura atrás, Malvinas, Mundial adelante
        k, n, c, x = books[i]
        pages = _j.dumps([f"{a}img/work/colecciones/dni/{k}-{j:02d}.webp" for j in range(c)])
        stack += (f'<div class="dni-book" data-i="{i}" data-pages=\'{pages}\' data-name="{n}" tabindex="0" role="group" '
                  f'aria-roledescription="libro" aria-label="DNI {n}" data-slot="{(x - X) / W * 100:.3f}" data-mid="{(W - BW) / 2 / W * 100:.3f}" style="left:{(x - X) / W * 100:.3f}%;width:{BW / W * 100:.3f}%">'
                  f'<div class="dni-move"><div class="dni-page dni-l"></div><div class="dni-page dni-r"></div>'
                  f'<div class="dni-leaf" aria-hidden="true"></div></div></div>')
    cw, ch = 1000 * .4558 * .8, 1400 * .4558 * .8                     # tapa de la lámina, 80% (pedido de Mai), mismo centro
    cx, cy = 275.304 + 1000 * .4558 / 2 - cw / 2, 5514.4982 + 1400 * .4558 / 2 - ch / 2
    covers = "".join(f'<img src="{a}img/work/colecciones/dni/{k}-00.webp" alt="" width="886" height="1240" decoding="async"'
                     f'{" class=\'on\'" if i == 0 else ""}>' for i, (k, _, _, _) in enumerate(books))
    cover = (f'<div class="dni-cover" aria-hidden="true" style="left:{cx/1920*100:.4f}%;top:{cy/top_h*100:.4f}%;'
             f'width:{cw/1920*100:.4f}%;height:{ch/top_h*100:.4f}%">{covers}</div>')
    return cover + (f'<div class="dni" style="--l:{X/1920*100:.4f}%;--t:{Y/top_h*100:.4f}%;--w:{W/1920*100:.4f}%">'
            f'<div class="dni-fan" style="aspect-ratio:{W}/{H}">{stack}</div>'
            f'<div class="dni-bar"><div class="dni-tabs">{tabs}</div>'
            f'<div class="dni-nav"><button type="button" class="dni-prev" aria-label="Página anterior">&larr;</button>'
            f'<span class="dni-count" aria-live="polite">01 / 05</span>'
            f'<button type="button" class="dni-next" aria-label="Página siguiente">&rarr;</button></div></div></div>')


def custom_body(p, t, a, homeh):
    """Página de proyecto armada a partir del SVG de Mai (tools/custom/<slug>.svg)."""
    import re as _re, math as _m
    svg = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "custom", p["custom"] + ".svg"), encoding="utf-8").read()
    imgdir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets/img/work/colecciones/svg")
    # las imágenes vinculadas que todavía no están se ocultan (no mostrar íconos rotos)
    svg = _re.sub(r'<image\b[^>]*xlink:href="\{A\}img/work/colecciones/svg/([^"]+)"[^>]*/>',
                  lambda m: m.group(0) if os.path.exists(os.path.join(imgdir, m.group(1))) else "", svg)
    svg = svg.replace("{A}", a)
    svg = _re.sub(r'<text[^>]*><tspan[^>]*>DESPLEGABLE NOMBRES</tspan></text>', "", svg)
    VW, VH = 1920, 11696
    # El diseño se corta en dos: arriba hasta los documentos, abajo desde el registro de nombres.
    # En el medio va el desplegable entero, que se recorre con el scroll de la página (sin scroll propio).
    TOP, BOT = 6230, 9600
    # los DNI estáticos (tapa Mundial + 3 pliegos en abanico) se reemplazan por el libro que se hojea
    svg = re.sub(r'<image[^>]*/svg/e(?:17|18|20|38)\.webp"\s*/>', '', svg)
    svg_top = svg.replace('viewBox="0 0 1920 11696"', f'viewBox="0 0 {VW} {TOP}"', 1)
    svg_bot = (f'<svg class="col-svg" viewBox="0 {BOT} {VW} {VH - BOT}" preserveAspectRatio="xMidYMin meet" '
               f'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">'
               f'<use href="#c-b" xlink:href="#c-b"/></svg>')
    tiles = "".join(f'<img src="{a}img/work/colecciones/svg/desplegable-{i:02d}.webp" alt="" loading="lazy" width="1263" height="1800">' for i in range(10))
    return f'''
  <section class="col-case" aria-label="{p["title"]}">
    <h1 class="sr-only">{p["title"]}</h1>
    <a class="back col-back" href="{homeh}#work">{ARROW_NW} {t["back"]}</a>
    <div class="col-stage">{svg_top}{glyph_titles(a, TOP)}{dni_books(a, TOP)}</div>
    <div class="col-desp" aria-label="Registro nacional de personas desaparecidas (desplegable)">
      <div class="col-desp-paper">{tiles}</div>
    </div>
    <div class="col-stage">{svg_bot}</div>
  </section>'''


def case(t, k):
    p = PROJECTS[k]
    c = p[t["lang"]]
    en = t["lang"] == "en"
    a = "../assets/" if en else "../../assets/"
    homeh = "../index.html"
    alt_en = f"{p['slug']}.html" if en else f"../../work/{p['slug']}.html"
    alt_es = f"../es/proyectos/{p['slug']}.html" if en else f"{p['slug']}.html"
    nxt = PROJECTS[(k + 1) % len(PROJECTS)]
    imgs = [f'<img class="gi" src="{a}img/work/{p["slug"]}/{i:02d}.webp" alt="{p["title"]} · {i+1}" loading="{"eager" if i < 2 else "lazy"}">' for i in range(p["images"])]
    v = p.get("video")
    if v:
        imgs.insert(v["after"], f'<video class="gi" src="{a}img/work/{p["slug"]}/{v["src"]}" poster="{a}img/work/{p["slug"]}/{v["poster"]}" autoplay muted loop playsinline aria-label="{p["title"]} · motion"></video>')
    imgs = "".join(imgs)
    did = "".join(f"<li><span>( 0{i+1} )</span>{d}</li>" for i, d in enumerate(c["did"]))
    std_body = f'''
  <section class="case-hero negro halo">
    <div class="wrap">
      <a class="back" href="{homeh}#work">{ARROW_NW} {t["back"]}</a>
      <span class="label">( {k+1:03d} ) · {c["cat"]}{"" if c["kind"] == c["cat"] else " · " + c["kind"]}</span>
      <h1 class="split reveal">{split(p["title"] + '<span class="ast spin">*</span>')}</h1>
      <p class="bajada fade">{c["intro"]}</p>
    </div>
  </section>

  <section class="sec" style="padding-block:clamp(60px,8vw,110px)">
    <div class="wrap case-grid">
      <div><span class="label">{t["about_h"]}</span><p class="expl">{c["about"]}</p></div>
      <div><span class="label">{t["did_h"]}</span><ul class="did">{did}</ul></div>
    </div>
  </section>

  <section class="case-gallery">{imgs}</section>
'''
    return head(t, a, f'{p["title"]} · MC Creative Studio', c["intro"], alt_en, alt_es) + f'''
<body class="case-page">
{header(t, a, homeh, alt_en, alt_es, solid=True)}

<main id="top">
{fuego_lamina.body(p, t, a, (homeh + "#work", ARROW_NW)) if p.get("lamina") else custom_body(p, t, a, homeh) if p.get("custom") else std_body}

  <section class="rojo halo sec">
    <div class="wrap">
      <span class="label">{t["next_h"]}</span>
      <a class="next-link" href="{nxt["slug"]}.html"><span class="display">{nxt["title"]}</span> {ARROW}</a>
      <p class="case-cta">{t["case_cta"]} <a href="{wa_link(t)}" target="_blank" rel="noopener">{t["write"]}</a></p>
    </div>
  </section>
</main>
''' + footer(t, a)


def write(path, html):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding="utf-8")


write(ROOT / "index.html", home(C["en"]))
write(ROOT / "es" / "index.html", home(C["es"]))
for k, p in enumerate(PROJECTS):
    write(ROOT / "work" / f"{p['slug']}.html", case(C["en"], k))
    write(ROOT / "es" / "proyectos" / f"{p['slug']}.html", case(C["es"], k))
print("ok", 2 + 2 * len(PROJECTS), "páginas")
