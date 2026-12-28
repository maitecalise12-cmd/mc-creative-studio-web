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
