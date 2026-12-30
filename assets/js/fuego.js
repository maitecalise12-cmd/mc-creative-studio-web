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
  $$('.fn-iconos,.fn-redes,.fn-stream,.fn-merch,.fn-afiche').forEach(el => entra.observe(el));

  // ---- 1 · motion de identidad en loop: el logo entra y sale en el mismo video, así que empalma solo
  const hero = $('.fn-hero'), id = $('.fn-id');
  let heroVe = true;
  const nitido = innerWidth * (devicePixelRatio || 1) > 1500 && !navigator.connection?.saveData;
  hero.classList.add('video');
  id.addEventListener('error', () => { if (id.src.endsWith('id-4k.mp4')) { id.src = id.dataset.src; id.play().catch(() => {}); } else hero.classList.remove('video'); });
  id.src = nitido ? id.dataset.k4 : id.dataset.src;
  id.play().catch(() => hero.classList.remove('video'));     // si el navegador no deja reproducir, queda el logo quieto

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
  alVer(hero, v => { heroVe = v; if (v) { prende(); if (hero.classList.contains('video')) id.play().catch(() => {}); } else id.pause(); });

  // ---- 2 · recorrido por la vía pública
  // Una foto por vez. La cámara se acerca al logo del cartel hasta que queda el logo solo sobre el violeta;
  // en ese punto exacto cambia el lugar y la cámara sale desde el mismo logo, que ya es el del cartel siguiente.
  const viaje = $('.fn-viaje'), cam = $('.fn-camara'), g2 = cam.getContext('2d'), dir = viaje.dataset.dir;
  const carga = n => { const i = new Image(); i.decoding = 'async'; i.src = dir + n + '.webp'; return i; };
  // logo: centro, ancho y alto dentro de cada foto · giro: inclinación del cartel · foco: qué parte se ve quieta
  const LUGARES = [
    { img: 'viaje-1', w: 5600, h: 2990, frente: [2015, 562], logo: [3107.9, 1386.9, 541.7, 394.7], giro: 0, foco: [.5, .5] },
    { img: 'viaje-2', w: 6800, h: 3600, frente: [2911, 771], logo: [3366.5, 1335.4, 427.2, 424.6], giro: .0555, marca: [1.07143, 1.09804], foco: [.5, .5] },
    { img: 'viaje-3', w: 3600, h: 1956, frente: [1103, 172], logo: [1444.5, 538.1, 169, 123.3], giro: 0, foco: [.5, .6] },
  ];
  const ASP = 1120 / 816, logoImg = carga('logo');
  let listas = false;
  const traeFotos = () => {
    if (listas) return; listas = true;
    LUGARES.forEach(l => { l.i = carga(l.img); if (l.frente) l.f = carga(l.img + '-frente'); if (l.marca) l.m = carga('logo-' + l.img); [l.i, l.f].forEach(x => x && (x.onload = () => { pos.v = -1; })); });
  };
  const ok = i => i && i.complete && i.naturalWidth;
  let CW = 0, CH = 0;
  const pos = { v: -1, meta: 0 };                       // v: dónde está la cámara · meta: dónde la pide el scroll
  const midecam = () => {
    const d = Math.min(2, devicePixelRatio || 1);
    CW = cam.clientWidth; CH = cam.clientHeight; cam.width = Math.round(CW * d); cam.height = Math.round(CH * d);
    g2.setTransform(d, 0, 0, d, 0, 0); g2.imageSmoothingQuality = 'high'; pos.v = -1;
  };
  const curva = t => t * t * t * (t * (t * 6 - 15) + 10);
  // dibuja un lugar; t = 0 foto quieta, t = 1 logo a pantalla
  const lugar = (l, t) => {
    if (!ok(l.i)) return null;
    const c = Math.max(CW / l.w, CH / l.h);
    const ox = (CW - l.w * c) * l.foco[0], oy = (CH - l.h * c) * l.foco[1];
    const [lx, ly, lw, lh] = l.logo;
    const PICO = Math.min(CW * (CW < 760 ? .7 : .46), CH * .62 * ASP);     // ancho del logo en el punto de cruce
    const ax = ASP / (lw / lh);                           // endereza el cartel que está en ángulo
    const Sp = PICO / (lw * c * ax), s = Math.exp(Math.log(Sp) * t);
    const p0 = [ox + lx * c, oy + ly * c];
    const capa = (img, sc, dx, dy) => {
      const k = (sc - 1) / (Sp - 1), kx = 1 + (ax - 1) * k, sh = l.giro * k;
      const x = p0[0] + (CW / 2 - p0[0]) * k, y = p0[1] + (CH / 2 - p0[1]) * k;
      g2.save(); g2.translate(x, y); g2.transform(sc * c * kx, sh * sc * c, 0, sc * c, 0, 0);
      g2.drawImage(img, dx - lx, dy - ly, (img === l.i ? l.w : img.naturalWidth), (img === l.i ? l.h : img.naturalHeight)); g2.restore();
      return [x, y, lw * c * sc * kx, lh * c * sc, (sh - l.giro) * lw * c * sc];
    };
    // el fondo avanza más lento que el cartel: ahí aparece la profundidad
    const hondo = l.f && ok(l.f);
    if (hondo) capa(l.i, Math.exp(Math.log(Sp) * t * .7), 0, 0);
    return capa(hondo ? l.f : l.i, s, ...(hondo ? l.frente : [0, 0]));
  };
  const dibuja = v => {                                   // v: 0 a 2, un entero por lugar
    const n = LUGARES.length, i = Math.min(n - 1, Math.round(v)), t = curva(lim(Math.abs(v - i) * 2));
    g2.fillStyle = '#5E0252'; g2.fillRect(0, 0, CW, CH);
    const r = lugar(LUGARES[i], t);
    if (!r) return;
    const velo = lim((t - .72) / .22), marca = lim((t - .6) / .2);
    if (velo) { g2.globalAlpha = velo; g2.fillRect(0, 0, CW, CH); }
    if (marca && ok(logoImg)) {
      // el logo vectorial calza sobre el de la foto; si el cartel está en perspectiva, arranca con esa perspectiva y se endereza
      const l = LUGARES[i], recto = ok(l.m) ? lim((t - .94) / .05) : 1;
      const pone = (img, a, w, h) => { if (a) { g2.globalAlpha = a; g2.drawImage(img, -w / 2, -h / 2, w, h); } };
      g2.save(); g2.transform(r[2], r[4], 0, r[3], r[0], r[1]);
      if (recto < 1) pone(l.m, marca, ...l.marca);
      pone(logoImg, marca * recto, 1, 1);
      g2.restore();
    }
    g2.globalAlpha = 1;
  };
  // el scroll reparte: quieto en cada foto, viaje, quieto…
  const QUIETO = .5, VIAJE = 1.15;
  const reparte = p => {
    const n = LUGARES.length; let x = p * (n * QUIETO + (n - 1) * VIAJE);
    for (let i = 0; i < n; i++) {
      if (x <= QUIETO || i === n - 1) return i; x -= QUIETO;
      if (x <= VIAJE) return i + x / VIAJE; x -= VIAJE;
    }
    return n - 1;
  };
  const navH = () => parseFloat(getComputedStyle(cam).top) || 0; let tope = navH(); addEventListener('resize', () => { tope = navH(); });
  let andando = false, viajeVe = false;
  const anda = () => {
    if (!viajeVe) { andando = false; return; }
    const r = viaje.getBoundingClientRect(), alto = r.height - CH;
    pos.meta = reparte(lim((tope - r.top) / alto));
    const antes = pos.v;
    pos.v = antes < 0 ? pos.meta : antes + (pos.meta - antes) * .14;   // inercia corta: suaviza la rueda del mouse
    if (Math.abs(pos.meta - pos.v) < .0004) pos.v = pos.meta;
    if (pos.v !== antes) dibuja(pos.v);
    requestAnimationFrame(anda);
  };
  midecam(); addEventListener('resize', midecam);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { traeFotos(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(viaje);
  alVer(viaje, v => { viajeVe = v; if (v && !andando) { andando = true; requestAnimationFrame(anda); } });

  // ---- 3 · humo que sale de la comida (WebGL). Se enciende en el plato donde está el cursor
  const plancha = $('.fn-iconos'), hu = $('.fn-humo'), gl = hu.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (gl) {
    const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    const FS = `precision highp float;
      uniform vec2 R;uniform float T;uniform vec4 F[5];uniform float I[5];uniform float G[5];
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
      // x,y en alturas de columna; y=0 en la comida
      vec2 col(vec2 p,float w,float k,float f,float g){
        float y=p.y;if(y<-.05||y>1.25)return vec2(0.);
        float t=T*.32+k*7.3;
        float sube=y*1.5-t;
        float vaiv=(n(vec2(sube*1.15,k*3.1))-.5)*.62*smoothstep(0.,.75,y)+(n(vec2(sube*2.7,k*9.7))-.5)*.2*smoothstep(.05,.6,y);
        float x=p.x-vaiv;
        float an=mix(w,.13+.2*y,smoothstep(0.,.45,y));
        if(abs(x)>an*1.9)return vec2(0.);
        vec2 q=vec2(x*4.2,y*2.6-t*1.75);
        vec2 u=vec2(fbm(q+k),fbm(q+vec2(5.2,1.3)+k))-.5;
        float d=fbm(q*1.15+u*2.4);
        float hilo=1.-abs(fbm(vec2(x*7.,y*2.1-t*1.5)+u*3.1+k*2.)*2.-1.);   // hebras
        float forma=exp(-pow(abs(x)/an,2.)*1.9);
        float a=forma*(smoothstep(.24,.62,d)*1.05+pow(hilo,4.)*.6);
        a*=smoothstep(-.03,.16,y)*(1.-smoothstep(.5,1.18,y));
        float luz=smoothstep(.28,.7,fbm(q*1.15+u*2.4+vec2(-.16,.2)));
        a*=1.-smoothstep(g-.45,g,y);                   // sube desde el plato al encenderse
          return vec2(a*f*.42,luz);
      }
      void main(){
        vec2 px=gl_FragCoord.xy;vec4 o=vec4(0.);
        for(int i=0;i<5;i++){
          if(I[i]<.004)continue;
          vec4 f=F[i];vec2 p=(px-f.xy)/f.w;
          vec2 s=col(p,f.z/f.w,float(i)+1.,I[i],G[i]);
          float a=clamp(s.x,0.,.94);
          vec3 c=mix(vec3(.86,.64,.74),vec3(1.),s.y);   // sombra rosada, luz blanca
          o=o+vec4(c*a,a)*(1.-o.a);
        }
        o*=smoothstep(R.y,R.y*.9,px.y);
        gl_FragColor=o;
      }`;
    const sh = (t, x) => { const s = gl.createShader(t); gl.shaderSource(s, x); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
      const U = n => gl.getUniformLocation(pr, n), uR = U('R'), uT = U('T'), uF = U('F'), uI = U('I'), uG = U('G');
      const platos = $$('.fn-ico'), F = new Float32Array(20), fuerza = new Float32Array(5), sube = new Float32Array(5), pide5 = [0, 0, 0, 0, 0], corre5 = [0, 0, 0, 0, 0], caja = [];
      const midehumo = () => {
        const d = Math.min(1.25, devicePixelRatio || 1), W = plancha.clientWidth, H = plancha.clientHeight;
        hu.width = Math.round(W * d); hu.height = Math.round(H * d); gl.viewport(0, 0, hu.width, hu.height); gl.uniform2f(uR, hu.width, hu.height);
        platos.forEach((el, i) => {
          const x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight * .42, chico = W < 760;
          const alto = chico ? el.offsetWidth * 1.15 : W * .125;
          caja[i] = [x, el.offsetTop + el.offsetHeight / 2, el.offsetWidth, el.offsetHeight, d];
          F.set([x * d, (H - y) * d, el.offsetWidth * .3 * d, alto * d], i * 4);
        });
        gl.uniform4fv(uF, F);
      };
      // cuánto se enciende cada plato según la distancia al cursor; el humo sale del punto por donde pasa
      const apunta = (x, y) => caja.forEach(([cx, cy, w, h], i) => {
        const k = Math.hypot((x - cx) / (w * .62), (y - cy) / (Math.max(h, w * .55) * .8));
        pide5[i] = lim((1.25 - k) / .45); if (pide5[i]) corre5[i] = lim((x - cx) / w, -.26, .26) * w;
      });
      const apaga = () => pide5.fill(0);
      plancha.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = plancha.getBoundingClientRect(); apunta(e.clientX - r.left, e.clientY - r.top); });
      plancha.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') apaga(); });
      // sin cursor (celular): se enciende el plato que va pasando por el centro de la pantalla, o el que se toca
      const tactil = matchMedia('(hover: none)').matches;
      let tocado = 0;
      const alCentro = () => { if (performance.now() < tocado) return; const r = plancha.getBoundingClientRect(), y = innerHeight * .5 - r.top;
        const cerca = caja.map(c => Math.abs(y - c[1]) / (c[3] * .9)); pide5.forEach((_, i) => { pide5[i] = lim(1.5 - cerca[i]); corre5[i] = 0; }); };
      if (tactil) plancha.addEventListener('pointerdown', e => { const r = plancha.getBoundingClientRect(); apunta(e.clientX - r.left, e.clientY - r.top); tocado = performance.now() + 2500; });
      let humoVe = false, humea = false, limpio = false;
      const humo = ms => {
        if (!humoVe) { humea = false; return; }
        if (tactil) alCentro();
        let algo = false;
        for (let i = 0; i < 5; i++) {
          fuerza[i] += (pide5[i] - fuerza[i]) * (pide5[i] > fuerza[i] ? .07 : .03);
          if (fuerza[i] < .004) { fuerza[i] = 0; sube[i] = .1; } else { algo = true; sube[i] += (1.7 - sube[i]) * .022; }
          const [x, , , , d] = caja[i], q = (x + corre5[i]) * d; F[i * 4] += (q - F[i * 4]) * (fuerza[i] < .05 ? 1 : .05);
        }
        if (algo || !limpio) { gl.uniform1f(uT, ms / 1000); gl.uniform1fv(uI, fuerza); gl.uniform1fv(uG, sube); gl.uniform4fv(uF, F); gl.drawArrays(gl.TRIANGLES, 0, 3); limpio = !algo; }
        requestAnimationFrame(humo);
      };
      midehumo(); addEventListener('resize', midehumo); addEventListener('load', midehumo);
      alVer(plancha, v => { humoVe = v; if (v) { midehumo(); limpio = false; if (!humea) { humea = true; requestAnimationFrame(humo); } } else apaga(); });
    }
  }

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

  // ---- ligado al scroll: chica
  const chica = $('.fn-chica'), prog = $('.fn-hoja-btn'), hoja = $('.fn-hoja');
  const suave = t => t * t * (3 - 2 * t);
  let q = false;
  const cuadro = () => {
    q = false;
    const vh = innerHeight;
    let r = chica.getBoundingClientRect();
    if (r.bottom > -vh * .3 && r.top < vh) {
      const p = lim((vh - r.top) / Math.min(r.height, vh));        // 0 asoma, 1 entera en pantalla
      chica.style.setProperty('--gy', ((1 - suave(p)) * 34).toFixed(2) + '%');
      chica.style.setProperty('--bz', (1.08 - .08 * p).toFixed(4));
    }
  };
  const pide = () => { if (!q) { q = true; requestAnimationFrame(cuadro); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); cuadro();

  // ---- 8 · programa: espera plegado hasta estar bien a la vista y ahí se desdobla. Si se va de pantalla, se vuelve a plegar
  const AIRE = .03;                                      // abierto no queda planchado: conserva los pliegues
  const sombra = $('.fn-sombra'), cosg = g => Math.max(-1, Math.cos(g * Math.PI / 180));
  const pliega = (c, f) => {
    c = AIRE + c * (1 - AIRE); f = AIRE + f * (1 - AIRE);
    hoja.style.setProperty('--c', c.toFixed(4)); hoja.style.setProperty('--f', f.toFixed(4));
    // la sombra acompaña el contorno de la hoja a medida que se abre
    const m = 1.2 + 5.5 * Math.sin(Math.PI * c) + 2.5 * Math.sin(Math.PI * f), x = 12.5 * c, pon = (k, v) => sombra.style.setProperty(k, (v + m).toFixed(2) + '%');
    pon('--sl', 50 - x - Math.max(0, 25 * cosg(177 * c) + 25)); pon('--sr', 25 + x - Math.max(0, 25 * cosg(178.5 * c)));
    pon('--st', 50 - 25 * f - Math.max(0, 50 * cosg(179.6 * f))); pon('--sb', 25 * f);
  };
  let abre = 0, t0 = 0;                                  // abre: 0 plegado · 1 abriendo · 2 abierto
  const tramo = (t, a, b) => { const k = lim((t - a) / (b - a)); return k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; };
  const desdobla = ms => {
    if (abre !== 1) return;
    if (!t0) t0 = ms;
    const t = (ms - t0) / 1000;
    pliega(1 - tramo(t, .35, 2.15), 1 - tramo(t, 1.75, 3.05));
    if (t < 3.05) requestAnimationFrame(desdobla); else abre = 2;
  };
  const miraprog = () => {
    const r = prog.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) { if (abre) { abre = 0; pliega(1, 1); } return; }
    const visto = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (!abre && visto >= Math.min(r.height, vh * .8) * .92) { abre = 1; t0 = 0; requestAnimationFrame(desdobla); }
  };
  pliega(1, 1); addEventListener('scroll', miraprog, { passive: true }); addEventListener('resize', miraprog); miraprog();
})();
