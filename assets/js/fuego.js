// Fuego Nativo · animaciones de la página de proyecto. Sin movimiento si el sistema lo pide.
(() => {
  const fn = document.querySelector('.fn');
  if (!fn) return;
  const $ = s => fn.querySelector(s), $$ = s => [...fn.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // programa: girar para leer el otro lado (funciona siempre)
  const giro = $('.fn-giro');
  $('.fn-hoja-btn').addEventListener('click', () => giro.classList.toggle('vuelta'));
  if (quieto) return;
  fn.classList.add('js');

  // ---- visibilidad: entradas (una vez) y estado "en pantalla" (para pausar lo que no se ve)
  const enPantalla = new Map();
  const alVer = (el, cb) => enPantalla.set(el, cb);
  const vis = new IntersectionObserver(es => es.forEach(e => enPantalla.get(e.target)?.(e.isIntersecting)));
  const entra = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on'); entra.unobserve(e.target);
    if (e.target.matches('.fn-redes')) setTimeout(() => e.target.classList.add('listo'), 1700);
  }), { threshold: 0.3 });
  $$('.fn-calle,.fn-iconos,.fn-redes,.fn-stream,.fn-merch,.fn-afiche').forEach(el => entra.observe(el));

  // ---- 1 · logo: corre la animación de identidad y termina en el logo de la lámina
  const hero = $('.fn-hero'), id = $('.fn-id');
  const FIN = 3.9; // logo blanco quieto
  let heroVe = true;
  const cierra = () => hero.classList.remove('video');
  const arranca = () => {
    if (hero.classList.contains('video')) return;
    try { id.currentTime = 0; } catch (e) {}
    hero.classList.add('video');
    id.play().catch(cierra);
  };
  id.addEventListener('timeupdate', () => { if (id.currentTime >= FIN) cierra(); });
  id.addEventListener('ended', cierra);
  id.addEventListener('error', cierra);
  arranca();
  hero.addEventListener('click', e => { if (!e.target.closest('a')) arranca(); });

  // brasas: chispas que suben; el cursor las aviva
  const cv = $('.fn-brasas'), cx = cv.getContext('2d');
  const COL = ['#FFE06B', '#FF9A2E', '#FF4A0A', '#FDADF6'];
  let P = [], W = 0, H = 0, corre = false;
  const mide = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  };
  const chispa = (x, y, f = 1) => { if (P.length < 160) P.push({ x, y, vx: (Math.random() - .5) * .8 * f, vy: -(.5 + Math.random() * 1.4) * f, r: 1 + Math.random() * 2.6, t: 0, v: 110 + Math.random() * 130, c: COL[Math.random() * 4 | 0], s: Math.random() * 6 }); };
  const pinta = () => {
    if (!heroVe) { corre = false; return; }
    cx.clearRect(0, 0, W, H);
    if (!hero.classList.contains('video') && Math.random() < .32) chispa(Math.random() * W, H + 6, 1.5);
    P = P.filter(p => ++p.t < p.v && p.y > -10);
    for (const p of P) {
      p.x += p.vx + Math.sin(p.t * .05 + p.s) * .5; p.y += p.vy;
      const k = p.t / p.v; cx.globalAlpha = Math.min(1, p.t / 12) * (1 - k); cx.fillStyle = p.c;
      cx.beginPath(); cx.arc(p.x, p.y, p.r * (1 - k * .6), 0, 7); cx.fill();
    }
    cx.globalAlpha = 1; requestAnimationFrame(pinta);
  };
  const prende = () => { if (!corre) { corre = true; requestAnimationFrame(pinta); } };
  mide(); addEventListener('resize', mide); prende();
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); for (let i = 0; i < 2; i++) chispa(e.clientX - r.left + (Math.random() - .5) * 20, e.clientY - r.top, 1.2); });
  alVer(hero, v => { heroVe = v; if (v) prende(); });

  // ---- 3 · los platos saltan al pasar por encima (o tocarlos)
  $$('.fn-ico').forEach(el => {
    const salta = () => el.classList.add('salta');
    el.addEventListener('pointerenter', salta); el.addEventListener('click', salta);
    el.addEventListener('animationend', e => { if (e.animationName === 'fn-salta') el.classList.remove('salta'); });
  });

  // ---- 5 · carrusel que pasa por el teléfono
  const redes = $('.fn-redes'), cars = $$('.fn-car');
  let reloj = 0, ocupado = false;
  const pasa = dir => {            // dir 1: avanza (todo se corre a la izquierda)
    if (ocupado) return; ocupado = true;
    cars.forEach(c => {
      const p = +c.dataset.pos, n = p - dir;
      if (Math.abs(n) <= 1) { c.dataset.pos = n; return; }
      // la que sale se va apagando y vuelve a entrar por el otro lado
      c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 35}%)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished.then(a => {
        c.style.transition = 'none'; c.dataset.pos = -p; c.offsetWidth; c.style.transition = '';
        a.cancel();
        c.animate([{ opacity: 0, transform: `translateX(${dir * 35}%)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'ease-out' });
      });
    });
    setTimeout(() => { ocupado = false; }, 950);
  };
  const marcha = v => { clearInterval(reloj); if (v) reloj = setInterval(() => pasa(1), 3000); };
  let x0 = null;
  cars.forEach(c => {
    c.addEventListener('pointerdown', e => { x0 = e.clientX; });
    c.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      const p = +c.dataset.pos;
      const dir = Math.abs(dx) > 24 ? (dx < 0 ? 1 : -1) : (p || 1);
      pasa(dir); marcha(true);
    });
  });
  alVer(redes, marcha);

  // ---- 6 · el monitor grande pasa del "por comenzar" a la transmisión, y vuelve
  const stream = $('.fn-stream'), esp = $('.fn-espera');
  let tv = 0, ve = false;
  const emite = ms => { clearTimeout(tv); tv = setTimeout(() => {
    if (!ve) return;
    esp.currentTime = 0; esp.play().then(() => esp.classList.add('ve')).catch(() => {});
  }, ms); };
  esp.addEventListener('ended', () => { esp.classList.remove('ve'); emite(3200); });
  alVer(stream, v => {
    ve = v; clearTimeout(tv);
    if (v) { if (esp.classList.contains('ve')) esp.play().catch(() => {}); else emite(3000); } else esp.pause();
  });

  // ---- 7 · merch: profundidad con el cursor
  const merch = $('.fn-merch'), mesa = $('.fn-mesa');
  merch.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = merch.getBoundingClientRect();
    mesa.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * -16 + 'px');
    mesa.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * -16 + 'px');
  });
  merch.addEventListener('pointerleave', () => { mesa.style.setProperty('--mx', '0px'); mesa.style.setProperty('--my', '0px'); });

  // ---- 8 · afiche que se inclina
  const af = $('.fn-afiche'), afs = $('.fn-afiche span');
  af.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = af.getBoundingClientRect();
    afs.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg');
    afs.style.setProperty('--rx', ((e.clientY - r.top) / r.height - .5) * -12 + 'deg');
  });
  af.addEventListener('pointerleave', () => { afs.style.setProperty('--ry', '0deg'); afs.style.setProperty('--rx', '0deg'); });

  enPantalla.forEach((_, el) => vis.observe(el));

  // ---- ligado al scroll: calle, chica y programa
  const calle = $('.fn-calle'), chica = $('.fn-chica'), prog = $('.fn-prog'), hoja = $('.fn-hoja');
  const suave = t => t * t * (3 - 2 * t);
  let q = false;
  const cuadro = () => {
    q = false;
    const vh = innerHeight;
    let r = calle.getBoundingClientRect();
    if (r.bottom > 0 && r.top < vh) calle.style.setProperty('--z', (1 + .12 * lim((r.top + r.height * .2) / vh)).toFixed(4));
    r = chica.getBoundingClientRect();
    if (r.bottom > -vh * .3 && r.top < vh) {
      const p = lim((vh - r.top) / Math.min(r.height, vh));        // 0 asoma, 1 entera en pantalla
      chica.style.setProperty('--gy', ((1 - suave(p)) * 34).toFixed(2) + '%');
      chica.style.setProperty('--bz', (1.08 - .08 * p).toFixed(4));
    }
    r = prog.getBoundingClientRect();
    if (r.bottom > -vh && r.top < vh * 1.2) {
      const p = lim((vh * .92 - r.top) / Math.min(r.height * .95, vh * .62));
      hoja.style.setProperty('--c', (1 - suave(lim(p / .62))).toFixed(4));      // primero se abren las columnas
      hoja.style.setProperty('--f', (1 - suave(lim((p - .5) / .5))).toFixed(4)); // después la fila de arriba
    }
  };
  const pide = () => { if (!q) { q = true; requestAnimationFrame(cuadro); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); cuadro();
})();
