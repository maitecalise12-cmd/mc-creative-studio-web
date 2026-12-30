// MC Creative Studio · web v0.4
// Header, menú, entradas al scroll, galería dispersa de proyectos, índice con imagen al cursor,
// asterisco que gira, parallax y halo del hero. Todo se apaga con prefers-reduced-motion.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

const header = document.querySelector('.site-header');
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.nav ul');
menuBtn?.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

// entradas (titulares por línea, bloques, imágenes de los casos)
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, .gi').forEach(el => io.observe(el));

document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// ---------- animaciones ligadas al scroll ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - t, 3);
const scatter = document.querySelector('.scatter');
const floats = scatter ? [...scatter.querySelectorAll('.fl')] : [];
const hint = scatter?.querySelector('.scroll-hint');
const parallax = [...document.querySelectorAll('[data-parallax]')];

function frame() {
  const y = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;
  header?.classList.toggle('scrolled', y > 40);
  if (reduce) return;
  root.style.setProperty('--spin', (y * 0.25).toFixed(1) + 'deg');

  if (scatter) {
    const r = scatter.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh));
    floats.forEach((el, k) => {
      const x = +el.style.getPropertyValue('--x'), yy = +el.style.getPropertyValue('--y');
      const d = +el.dataset.depth;
      const e = ease(clamp(p * 1.7 + 0.1 - k * 0.045));
      const tx = (50 - x) / 100 * vw * (1 - e);
      const ty = (50 - yy) / 100 * vh * (1 - e) - p * d * vh * 0.1;
      el.style.setProperty('--tx', tx.toFixed(1) + 'px');
      el.style.setProperty('--ty', ty.toFixed(1) + 'px');
      el.style.setProperty('--s', (0.3 + 0.7 * e).toFixed(3));
      el.style.setProperty('--o', clamp(e * 2.2).toFixed(3));
    });
    hint?.style.setProperty('--ho', clamp(1 - p * 5).toFixed(2));
  }

  parallax.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const off = (r.top + r.height / 2 - vh / 2) * -(+img.dataset.parallax);
    img.style.setProperty('--py', off.toFixed(1) + 'px');
  });
}
let ticking = false;
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
frame();

// ---------- índice de proyectos: la portada sigue al cursor ----------
const list = document.querySelector('.work-index');
const cur = document.querySelector('.cursor-img');
if (list && cur && !reduce && window.matchMedia('(hover: hover)').matches) {
  const img = cur.querySelector('img');
  let mx = 0, my = 0, cx = 0, cy = 0, run = false;
  const loop = () => {
    const dx = mx - cx;
    cx += dx * 0.32; cy += (my - cy) * 0.32;
    cur.style.setProperty('--cx', cx.toFixed(1) + 'px');
    cur.style.setProperty('--cy', cy.toFixed(1) + 'px');
    cur.style.setProperty('--cr', clamp(dx * 0.06, -7, 7).toFixed(2) + 'deg');
    if (run) requestAnimationFrame(loop);
  };
  const vid = cur.querySelector('video');
  // precarga las animaciones cuando el índice se acerca a la pantalla
  new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { list.querySelectorAll('a[data-video]').forEach(a => { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'video'; l.href = a.dataset.video; document.head.appendChild(l); }); o.disconnect(); } }, { rootMargin: '600px' }).observe(list);
  // la fila activa se calcula por la posición del cursor, así también cambia al scrollear con el mouse quieto
  let hot = null, inside = false;
  const activate = a => {
    if (a === hot) return;
    if (hot) hot.classList.remove('hot');
    hot = a;
    if (!a) { vid.pause(); cur.classList.remove('on'); cur.style.setProperty('--cs', '.8'); run = false; return; }
    a.classList.add('hot');
    img.src = a.dataset.img;
    if (a.dataset.video) {
      if (vid.getAttribute('src') !== a.dataset.video) { vid.src = a.dataset.video; vid.poster = a.dataset.img; }
      cur.classList.add('is-video'); vid.play().catch(() => {});
    } else { cur.classList.remove('is-video'); vid.pause(); }
    if (!run) { cx = mx; cy = my; run = true; loop(); }
    cur.classList.add('on'); cur.style.setProperty('--cs', '1');
  };
  const check = () => {
    if (!inside) return activate(null);
    const el = document.elementFromPoint(mx, my);
    const a = el && el.closest ? el.closest('.work-index a') : null;
    activate(a && list.contains(a) ? a : null);
  };
  window.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; inside = true; check(); }, { passive: true });
  document.addEventListener('pointerleave', () => { inside = false; check(); });
  window.addEventListener('scroll', () => requestAnimationFrame(check), { passive: true });
}

// ---------- halo del hero que sigue al cursor ----------
const hero = document.querySelector('.hero');
if (hero && !reduce) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    hero.style.setProperty('--mo', '1');
  });
  hero.addEventListener('pointerleave', () => hero.style.setProperty('--mo', '0'));
}

// ---------- cursor: asterisco que se pone en negativo según el fondo ----------
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const ac = document.createElement('span');
  ac.className = 'ast-cursor'; ac.textContent = '*'; ac.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ac);
  root.classList.add('has-ast');
  const BRAND = { rojo: '#FF0035', negro: '#000', crema: '#FFFEF3' };
  const parse = c => (c.match(/[\d.]+/g) || []).map(Number);
  const pick = el => {
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      if (e.matches?.('.work-index a.hot')) return getComputedStyle(e).getPropertyValue('--pi').trim() || BRAND.crema;
      const bg = getComputedStyle(e).backgroundColor, [r, g, b, a = 1] = parse(bg);
      if (bg && a > 0.5) {
        if (r > 200 && g < 80 && b < 110) return BRAND.negro;          // rojo de la marca
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return lum < 0.45 ? BRAND.rojo : BRAND.rojo;                  // negro y crema → rojo
      }
      if (e.tagName === 'IMG' || e.tagName === 'VIDEO') return BRAND.crema; // sobre fotos
    }
    return BRAND.rojo;
  };
  let px = -100, py = -100, raf = 0, later = 0;
  const update = () => {
    raf = 0;
    const el = document.elementFromPoint(px, py);
    ac.style.setProperty('--ac', pick(el));
    const link = el?.closest('a,button,[role=button],label');
    ac.style.setProperty('--ar', link ? '22.5deg' : '0deg');
  };
  const queue = () => {
    if (!raf) raf = requestAnimationFrame(update);
    clearTimeout(later); later = setTimeout(update, 350); // vuelve a mirar cuando terminan las transiciones de hover
  };
  window.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    ac.style.setProperty('--ax', px + 'px');
    ac.style.setProperty('--ay', py + 'px');
    ac.classList.add('on');
    queue();
  }, { passive: true });
  window.addEventListener('scroll', queue, { passive: true });
  document.addEventListener('pointerleave', () => ac.classList.remove('on'));
}

// ---------- Colecciones: desplegable que oscurece el fondo + palabras que se cifran al pasar ----------
(() => {
  const desp = document.querySelector('.col-desp');
  if (desp) {
    let q = false;
    const paint = () => {
      q = false;
      const r = desp.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / Math.max(1, r.height - vh * 0.4)));
      const v = Math.round(255 * (1 - p));
      desp.style.background = `rgb(${v},${v},${v})`;
    };
    const req = () => { if (!q) { q = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); paint();
  }

  // Cifrado de palabras (hover / foco / toque): 750 ms, cubic-bezier(.165,.84,.44,1), ventanas por palabra.
  const svg = document.querySelector('.col-case .col-svg');
  if (!svg) return;
  const RED = '#00FF36', DUR = 750, ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const bez = (x1, y1, x2, y2) => t => {           // cubic-bezier, resuelto por Newton
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = u => ((ax * u + bx) * u + cx) * u, Y = u => ((ay * u + by) * u + cy) * u, dX = u => (3 * ax * u + 2 * bx) * u + cx;
    let u = t; for (let i = 0; i < 8; i++) { const d = dX(u); if (Math.abs(d) < 1e-6) break; u -= (X(u) - t) / d; }
    return Y(Math.min(1, Math.max(0, u)));
  };
  const ease = bez(.165, .84, .44, 1);
  const SVGNS = 'http://www.w3.org/2000/svg';

  const prep = el => {
    if (el._sc) return el._sc;
    // posiciones originales de cada letra: se fijan para que los caracteres al azar nunca muevan el texto
    const total = el.getNumberOfChars(); const pos = [];
    for (let i = 0; i < total; i++) { try { pos.push(el.getStartPositionOfChar(i)); } catch (e) { pos.push(null); } }
    const chars = []; let idx = 0, prevY = null, newWord = true;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      for (const ch of n.data) {
        const p = pos[idx++];
        if (p && prevY !== null && Math.abs(p.y - prevY) > 1) newWord = true;   // cambio de renglón = otra palabra
        if (p) prevY = p.y;
        if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); newWord = true; continue; }
        const t = document.createElementNS(SVGNS, 'tspan');
        if (p) { t.setAttribute('x', p.x.toFixed(2)); t.setAttribute('y', p.y.toFixed(2)); }
        t.textContent = ch; frag.appendChild(t);
        chars.push({ t, ch, nw: newWord }); newWord = false;
      }
      n.parentNode.replaceChild(frag, n);
    });
    // palabras: intervalo [offset/N, (offset+largo)/N] con N = letras sin espacios
    const words = []; chars.forEach(c => { if (c.nw || !words.length) words.push([]); words[words.length - 1].push(c); });
    const N = chars.length; let off = 0;
    words.forEach(w => { w.a = off / N; w.b = (off + w.length) / N; off += w.length; });
    el.setAttribute('aria-label', chars.map(c => c.ch).join(''));
    return (el._sc = { chars, words, raf: 0, start: 0, last: 0, lastRand: 0 });
  };
  const resolve = st => { cancelAnimationFrame(st.raf); st.raf = 0; st.chars.forEach(c => { c.t.textContent = c.ch; c.t.style.fill = ''; }); };
  const frame = (el, st) => now => {
    if (rm.matches || document.hidden) return resolve(st);
    const t = Math.min(1, (now - st.start) / DUR);
    if (now - st.last >= 33 || t === 1) {                 // tope de 30 fps
      st.last = now;
      const fresh = now - st.lastRand >= 50; if (fresh) st.lastRand = now;
      const e = ease(t);
      st.words.forEach(w => {
        const L = w.length, s = Math.min(1, Math.max(0, (e - w.a) / (w.b - w.a)));
        w.forEach((c, j) => {
          const on = t < 1 && j / (2 * L - 1) < s && s < (L + j) / (2 * L - 1);
          if (on) { if (fresh || c.t.textContent === c.ch) c.t.textContent = ABC[(Math.random() * ABC.length) | 0]; c.t.style.fill = RED; }
          else if (c.t.textContent !== c.ch) { c.t.textContent = c.ch; c.t.style.fill = ''; }
        });
      });
    }
    if (t < 1) st.raf = requestAnimationFrame(frame(el, st)); else resolve(st);
  };
  const run = el => {
    const st = prep(el);
    if (rm.matches) return resolve(st);
    cancelAnimationFrame(st.raf);                          // un nuevo disparo reinicia: nunca hay dos corriendo
    st.start = performance.now(); st.last = 0; st.lastRand = 0;
    st.raf = requestAnimationFrame(frame(el, st));
  };
  const texts = [...svg.querySelectorAll('text')];
  texts.forEach(el => {
    el.style.cursor = 'default';
    el.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') run(el); });
    el.addEventListener('click', () => run(el));
    el.addEventListener('focus', () => run(el));
  });
  // títulos que son imagen: mismas ventanas y tiempos, pero con las letras recortadas del propio título
  const glyphs = [...document.querySelectorAll('.col-glyph')].map(cv => {
    const g = JSON.parse(cv.dataset.g), img = new Image();
    const mask = document.createElement('canvas');   // tinta del título en verde, fondo transparente (algunos sprites traen fondo blanco)
    img.onload = () => {
      mask.width = img.naturalWidth; mask.height = img.naturalHeight; const m = mask.getContext('2d');
      m.drawImage(img, 0, 0); const d = m.getImageData(0, 0, mask.width, mask.height), px = d.data;
      for (let i = 0; i < px.length; i += 4) {
        const ink = Math.min(1, Math.max(0, (230 - (px[i] + px[i + 1] + px[i + 2]) / 3) / 150));
        px[i + 3] = Math.round(px[i + 3] * ink); px[i] = 0; px[i + 1] = 255; px[i + 2] = 54;
      }
      m.putImageData(d, 0, 0); st.ready = true;
    };
    img.src = g.src;
    const words = g.words.map(c => { const w = []; for (let i = 0; i < c.length - 1; i++) w.push([c[i], c[i + 1]]); return w; });
    const pool = words.flat(); const N = pool.length; let off = 0;
    words.forEach(w => { w.a = off / N; w.b = (off + w.length) / N; off += w.length; });
    const st = { cv, img, words, pool, raf: 0, start: 0, last: 0, lastRand: 0, pick: new Map(), ready: false };
    const ctx = cv.getContext('2d');
    st.clear = () => { cancelAnimationFrame(st.raf); st.raf = 0; ctx.clearRect(0, 0, cv.width, cv.height); };
    st.size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d)); };
    st.draw = (cell, src) => {                 // tapa la letra original y dibuja otra del mismo título, en verde
      const k = cv.width / g.iw, H = cv.height, ih = img.naturalHeight || 1, sy = H / ih;
      const x0 = cell[0] * k - 1, cw = (cell[1] - cell[0]) * k + 2;
      ctx.fillStyle = '#fff'; ctx.fillRect(x0, 0, cw, H);
      const sw = src[1] - src[0], tw = sw * k;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, cw, H); ctx.clip();
      ctx.drawImage(mask, src[0], 0, sw, ih, x0 + 1 + ((cell[1] - cell[0]) * k - tw) / 2, 0, tw, H); ctx.restore();
    };
    st.frame = now => {
      if (rm.matches || document.hidden) return st.clear();
      const t = Math.min(1, (now - st.start) / DUR);
      if (now - st.last >= 33 || t === 1) {
        st.last = now; const fresh = now - st.lastRand >= 50; if (fresh) st.lastRand = now;
        const e = ease(t); ctx.clearRect(0, 0, cv.width, cv.height);
        st.words.forEach(w => {
          const L = w.length, s = Math.min(1, Math.max(0, (e - w.a) / (w.b - w.a)));
          w.forEach((c, j) => {
            const on = t < 1 && j / (2 * L - 1) < s && s < (L + j) / (2 * L - 1);
            if (!on) { st.pick.delete(c); return; }
            if (fresh || !st.pick.has(c)) st.pick.set(c, st.pool[(Math.random() * st.pool.length) | 0]);
            st.draw(c, st.pick.get(c));
          });
        });
      }
      if (t < 1) st.raf = requestAnimationFrame(st.frame); else st.clear();
    };
    st.run = () => {
      if (rm.matches || !st.ready) return st.clear();
      cancelAnimationFrame(st.raf); st.size(); st.pick.clear();
      st.start = performance.now(); st.last = 0; st.lastRand = 0; st.raf = requestAnimationFrame(st.frame);
    };
    cv.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') st.run(); });
    cv.addEventListener('click', st.run);
    return st;
  });
  rm.addEventListener?.('change', () => { texts.forEach(el => el._sc && resolve(el._sc)); glyphs.forEach(g => g.clear()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) glyphs.forEach(g => g.clear()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) texts.forEach(el => el._sc && resolve(el._sc)); });
})();
