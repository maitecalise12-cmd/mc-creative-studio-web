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
  // sin cifrado en el bloque del expediente "Operación de encubrimiento" (pedido de Mai): CLASIFICADO, título, caso, exp., sellos
  const vb = svg.viewBox.baseVal;
  const inDossier = el => { const r = el.getBoundingClientRect(), s = svg.getBoundingClientRect(), y = (r.top - s.top) * vb.height / s.height + vb.y; return y > 4000 && y < 4600; };
  const texts = [...svg.querySelectorAll('text')].filter(el => !inDossier(el));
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
  // loop: cada texto visible se vuelve a cifrar solo, cada ~3 s y desfasado; el cursor lo dispara igual
  const loopers = [...texts.map(el => ({ el, play: () => run(el) })), ...glyphs.map(g => ({ el: g.cv, play: () => g.run() }))];
  const seen = new Set();
  const lio = new IntersectionObserver(es => es.forEach(e => {
    const L = loopers.find(x => x.el === e.target);
    if (e.isIntersecting) { L.next = performance.now() + Math.random() * 1800; seen.add(L); } else seen.delete(L);
  }));
  loopers.forEach(L => lio.observe(L.el));
  setInterval(() => {
    if (rm.matches || document.hidden) return;
    const now = performance.now();
    seen.forEach(L => { if (now >= L.next) { L.play(); L.next = now + 2600 + Math.random() * 1600; } });
  }, 120);
  rm.addEventListener?.('change', () => { texts.forEach(el => el._sc && resolve(el._sc)); glyphs.forEach(g => g.clear()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) glyphs.forEach(g => g.clear()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) texts.forEach(el => el._sc && resolve(el._sc)); });
})();

/* Colecciones: los DNI se hojean. La hoja que gira se parte en 24 tiras verticales; cada tira lleva el frente
   y el dorso de su franja, y su ángulo sale de  a = -πt − .88·sin(πt)·sin(πs) + .22·sin(πt)·sin(2πs)  */
(() => {
  const root = document.querySelector('.dni');
  if (!root) return;
  const prev = root.querySelector('.dni-prev'), next = root.querySelector('.dni-next'), count = root.querySelector('.dni-count');
  const tabs = [...root.querySelectorAll('.dni-tab')];
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const N = 24, TURN = 690, COMMIT = .22, PI = Math.PI;
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const preload = list => list.forEach(u => { const i = new Image(); i.decoding = 'async'; i.src = u; });
  let active = null;

  function Book(book) {
    const P = JSON.parse(book.dataset.pages), name = book.dataset.name;
    const move = book.querySelector('.dni-move'), L = book.querySelector('.dni-l'), R = book.querySelector('.dni-r'), leaf = book.querySelector('.dni-leaf');
    const strips = [];
    for (let j = 0; j < N; j++) {
      const s = document.createElement('div'); s.className = 'dni-s';
      s.innerHTML = '<div class="dni-f"><i></i><b></b></div><div class="dni-f dni-b"><i></i><b></b></div>';
      leaf.appendChild(s); strips.push({ el: s, f: s.children[0], bk: s.children[1] });
    }
    const B = { i: +book.dataset.i, el: book, P, k: 0, anim: null, drag: null, open: false };
    const maxK = () => (P.length % 2 ? (P.length - 1) / 2 : P.length / 2);
    const leftOf = q => (q > 0 ? P[2 * q - 1] : null);
    const rightOf = q => (2 * q < P.length ? P[2 * q] : null);
    const shift = q => (!leftOf(q) ? -.25 : !rightOf(q) ? .25 : 0);     // libro cerrado: centrado en su lugar
    const setPage = (el, src) => { el.classList.toggle('off', !src); el.style.backgroundImage = src ? `url("${src}")` : ''; };
    B.maxK = maxK;
    B.label = () => book.setAttribute('aria-label', `DNI ${name}, vista ${B.k + 1} de ${maxK() + 1}`);
    B.rest = () => {                                   // estado quieto: solo imágenes, sin tiras ni bucle
      leaf.style.display = 'none';
      setPage(L, leftOf(B.k)); setPage(R, rightOf(B.k));
      move.style.transform = `translateX(${shift(B.k) * 100}%)`;
      B.label(); if (B === active) ui();
    };
    const begin = dir => {
      const from = B.k, to = B.k + dir;
      const front = dir > 0 ? P[2 * from] : P[2 * to], back = dir > 0 ? P[2 * from + 1] : P[2 * to + 1];
      setPage(L, dir > 0 ? leftOf(from) : leftOf(to)); setPage(R, dir > 0 ? rightOf(to) : rightOf(from));
      const W = book.getBoundingClientRect().width / 2, w = W / N;
      strips.forEach((s, j) => {
        s.el.style.width = `${w + .7}px`;
        s.f.style.backgroundImage = `url("${front}")`; s.f.style.backgroundSize = `${W}px 100%`; s.f.style.backgroundPosition = `${-j * w}px 0`;
        s.bk.style.backgroundImage = back ? `url("${back}")` : 'none'; s.bk.style.backgroundSize = `${W}px 100%`;
        s.bk.style.backgroundPosition = `${-(W - (j + 1) * w)}px 0`;
      });
      leaf.style.display = '';
      return { dir, from, to, W, w, u: 0 };
    };
    const draw = (st, u) => {
      st.u = u;
      const sinT = Math.sin(PI * u);
      let x = 0, z = 0;
      strips.forEach((s, j) => {
        const sc = (j + .5) / N;
        let a = -PI * u - .88 * sinT * Math.sin(PI * sc) + .22 * sinT * Math.sin(2 * PI * sc);
        if (st.dir < 0) a = -PI - a;                  // vuelta hacia atrás: el mismo gesto, espejado
        s.el.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${a}rad)`;
        x += st.w * Math.cos(a); z -= st.w * Math.sin(a);   // la próxima bisagra va donde termina esta tira
        const c = Math.abs(Math.cos(a)), shade = (1 - c) * .5, gloss = .3 * Math.pow(Math.max(0, Math.sin(-a) * c * 2), 4);
        s.f.firstChild.style.opacity = s.bk.firstChild.style.opacity = shade.toFixed(3);
        s.f.lastChild.style.opacity = s.bk.lastChild.style.opacity = gloss.toFixed(3);
      });
      const s0 = shift(st.from), s1 = shift(st.to);
      move.style.transform = `translateX(${(s0 + (s1 - s0) * easeIO(u)) * 100}%)`;
    };
    const animate = (st, target, ms, done) => {
      cancelAnimationFrame(B.anim?.raf || 0);
      const u0 = st.u, t0 = performance.now();
      B.anim = { st, raf: 0 };
      const step = now => {
        const p = Math.min(1, (now - t0) / ms), u = u0 + (target - u0) * easeIO(p);
        draw(st, u);
        if (p < 1) B.anim.raf = requestAnimationFrame(step); else { B.anim = null; done(); }
      };
      B.anim.raf = requestAnimationFrame(step);
    };
    B.finishNow = () => { if (B.anim) { cancelAnimationFrame(B.anim.raf); const st = B.anim.st; B.anim = null; B.k = st.to; B.rest(); } };
    B.go = dir => {
      if (!B.open) { if (dir > 0) openBook(B); return; }
      B.finishNow();
      if (dir < 0 && B.k === 0) return closeBook(B);   // en la tapa, volver = cerrarlo y devolverlo al abanico
      const to = B.k + dir;
      if (to < 0 || to > maxK()) return;
      if (rm.matches) { B.k = to; return B.rest(); }   // movimiento reducido: cambia la página directo
      const st = begin(dir); draw(st, 0);
      animate(st, 1, TURN, () => { B.k = to; B.rest(); });
    };
    book.addEventListener('keydown', e => {
      if (!B.open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openBook(B); }
      else if (e.key === 'Escape' && B.open) { e.preventDefault(); closeBook(B); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); B.go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); B.go(-1); }
    });
    book.addEventListener('focus', () => activate(B));
    // arrastrar (mouse o dedo): la hoja sigue al gesto; pasado .22 se completa, si no vuelve
    book.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      if (!B.open) return;                            // cerrado: el clic lo lleva al medio y lo abre
      activate(B); B.finishNow();
      B.drag = { x0: e.clientX, y0: e.clientY, st: null, id: e.pointerId };
    });
    book.addEventListener('pointermove', e => {
      const d = B.drag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.st) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) B.drag = null; return; }
        const dir = dx < 0 ? 1 : -1, to = B.k + dir;
        if (to < 0 || to > maxK() || rm.matches) { B.drag = null; return; }
        book.setPointerCapture(e.pointerId);
        d.st = begin(dir);
      }
      draw(d.st, Math.max(0, Math.min(1, (-dx * d.st.dir) / (d.st.W * 1.4))));
    });
    const release = e => {
      const d = B.drag; if (!d || e.pointerId !== d.id) return;
      B.drag = null; const st = d.st; if (!st) return;
      const ok = st.u > COMMIT;
      animate(st, ok ? 1 : 0, Math.max(160, TURN * (ok ? 1 - st.u : st.u)), () => { if (ok) B.k = st.to; B.rest(); });
    };
    book.addEventListener('pointerup', release);
    book.addEventListener('pointercancel', release);
    book.addEventListener('dragstart', e => e.preventDefault());
    book.addEventListener('click', () => { if (!B.open) openBook(B); });
    return B;
  }

  const all = [...root.querySelectorAll('.dni-book')].map(Book).sort((x, y) => x.i - y.i);
  function ui() {
    const B = active, m = B.maxK();
    prev.disabled = !B.open; next.disabled = B.k >= m;
    count.textContent = `${String(B.k + 1).padStart(2, '0')} / ${String(m + 1).padStart(2, '0')}`;
  }
  function activate(B) {                              // el DNI elegido pasa adelante del abanico
    if (active === B) return;
    active = B;
    all.forEach(x => x.el.classList.toggle('on', x === B));
    tabs.forEach((t, j) => t.setAttribute('aria-pressed', String(j === B.i)));
    covers.forEach((c, j) => c.classList.toggle('on', j === B.i));
    ui();
  }
  // el DNI que toca el cursor pasa adelante y la tapa grande muestra la suya (también al scrollear con el mouse quieto)
  const covers = [...document.querySelectorAll('.dni-cover img')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let px = -1, py = -1;
  const under = () => {
    if (px < 0 || !fine.matches || all.some(B => B.drag || B.anim || B.open)) return;   // con uno abierto, el resto no se mueve
    const el = document.elementFromPoint(px, py)?.closest('.dni-book');
    if (el) activate(all.find(B => B.el === el));
  };
  root.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; under(); } });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; } }, { passive: true });
  addEventListener('scroll', () => requestAnimationFrame(under), { passive: true });
  // armado (unidades del SVG, relativas a la caja del abanico X 969, Y 5645, 776 x 377):
  //  sin abrir: abanico de la lámina. Abierto: el elegido va al medio más grande, los otros cerrados a la derecha
  //  y la tapa grande se achica a miniatura a la izquierda (pedido de Mai, 30/12)
  const FX = 969, FY = 5645, FW = 776, FH = 377, AR = 912 / 638;
  const box = (x, y, w) => ({ left: (x - FX) / FW * 100, top: (y - FY) / FH * 100, width: w / FW * 100, height: w / AR / FH * 100 });
  const OPEN = box(666, 5620, 641), REST = [box(1211, 5627, 600), box(1247, 5627, 600)];
  const small = matchMedia('(max-width: 650px)');
  const coverEl = document.querySelector('.dni-cover'), coverHome = coverEl?.getAttribute('style');
  const coverMini = 'left:2.6042%;top:91.97%;width:7.8125%;height:3.371%';   // x 50, y 5730, 150 x 210
  const place = (el, r) => Object.assign(el.style, { left: r.left + '%', top: r.top + '%', width: r.width + '%', height: r.height + '%' });
  function layout() {
    const open = all.find(x => x.open);
    let n = 0;
    all.forEach(x => {
      if (small.matches) { x.el.style.top = '0'; x.el.style.height = '100%'; x.el.style.width = '69.588%'; x.el.style.left = (x.open ? x.el.dataset.mid : x.el.dataset.slot) + '%'; return; }
      if (x.open) place(x.el, OPEN);
      else if (open) place(x.el, REST[n++]);
      else { place(x.el, { left: +x.el.dataset.slot, top: 0, width: 540 / FW * 100, height: 100 }); }
    });
    if (coverEl) coverEl.setAttribute('style', open && !small.matches ? coverMini : coverHome);
    root.classList.toggle('is-open', !!open && !small.matches);
  }
  function closeBook(x) {
    x.finishNow(); clearTimeout(x.wait); x.open = false; x.k = 0; x.el.classList.remove('open'); x.rest();
    layout(); if (x === active) ui();
  }
  function openBook(B) {                              // va al medio, crece y, ya quieto, se abre en la página que sigue
    all.forEach(x => { if (x !== B && x.open) { x.finishNow(); clearTimeout(x.wait); x.open = false; x.k = 0; x.el.classList.remove('open'); x.rest(); } });
    activate(B);
    if (B.open) return;
    B.open = true; B.el.classList.add('open'); layout(); ui();
    clearTimeout(B.wait);
    B.wait = setTimeout(() => { if (B.open && B.k === 0) { B.k = 0; B.go(1); } }, rm.matches ? 0 : 620);
  }
  small.addEventListener?.('change', layout);
  prev.addEventListener('click', () => active.go(-1));
  next.addEventListener('click', () => active.go(1));
  tabs.forEach((t, j) => t.addEventListener('click', () => openBook(all[j])));
  rm.addEventListener?.('change', () => all.forEach(B => { B.finishNow(); B.rest(); }));
  addEventListener('resize', () => all.forEach(B => { if (!B.anim && !B.drag) B.rest(); }));
  const io = new IntersectionObserver(es => {
    if (es.some(x => x.isIntersecting)) { io.disconnect(); all.forEach(B => preload(B.P)); }
  }, { rootMargin: '900px 0px' });
  io.observe(root);
  activate(all[0]); all.forEach(B => B.rest()); layout();
})();
