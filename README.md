# MC Creative Studio · web

Sitio estático (HTML/CSS/JS) de **mccreativestudio.com**. Inglés en la raíz, español en `/es`.

## Cómo editar
Todos los textos (ES/EN) y los proyectos están en `tools/build.py`. Después de editar:

```
python3 tools/build.py
```

Genera `index.html`, `es/index.html`, `work/<slug>.html` y `es/proyectos/<slug>.html`.

- Estilos: `assets/css/style.css` · Animaciones: `assets/js/main.js`
- Imágenes de proyectos: `assets/img/work/<slug>/` (`cover.webp` + `00.webp`, `01.webp`…)
- Fuentes: kit de Adobe Fonts `gts1kmc` (Coolvetica Book + Baskerville Pro Italic), habilitado para mccreativestudio.com y localhost.
- `_previews/`: capturas de referencia con las fuentes reales.

Publicada en GitHub Pages: https://maitecalise12-cmd.github.io/mc-creative-studio-web/
