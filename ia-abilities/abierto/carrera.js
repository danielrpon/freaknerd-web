// La misma pista, dos conductores. Todo se calcula a partir del tiempo: se puede repetir,
// pintar en cualquier instante y dejar quieta en el cuadro final.
import { drawCar } from '../../assets/carro3d.js';

const EL = .43, SE = Math.sin(EL), CE = Math.cos(EL), BORDE = 2.9, ALTO = 4.3, CENTRO = 2.75;   // unidades del carro (mide 4,5 de largo)
const C = { via: '#656A66', linea: '#F4EFE6', osc: '#2C312E', medio: '#4A504C', nar: '#FF4A1C', tinte: '#FBD9CC', caja: ['#F4EFE6', '#CFC8BA', '#AEA798'] };
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sua = (k) => k * k * (3 - 2 * k);
/** Interpola una lista [tiempo, valor] con frenada suave en cada punto. */
function clave(l, t) {
  if (t <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++) if (t < l[i][0]) { const [a, va] = l[i - 1], [b, vb] = l[i]; return va + (vb - va) * sua((t - a) / (b - a)); }
  return l[l.length - 1][1];
}

// ---------- La pista, igual para los dos ----------
function pista(ancho) {
  const corta = ancho < 560, largo = corta ? 23 : 31, s = 2.7, meta = largo - 3.5;
  const tipos = corta ? ['cono', 'hueco', 'cajas'] : ['cono', 'hueco', 'cono', 'cajas'];
  const paso = (meta - s) / (tipos.length + .95);
  const obs = tipos.map((tipo, i) => ({ tipo, x: s + paso * (i + 1) + .2, y: i % 2 ? .95 : -.8 }));
  return { largo, s, meta, obs, U: ancho / largo };
}

// ---------- Conductor 1: derecho, despacio y contra todo ----------
function torpe(p) {
  const [a, h] = p.obs, b = p.obs[p.obs.length - 1], c = p.obs.length > 3 ? p.obs[2] : null;
  const x = [[0, p.s], [.45, p.s + .5], [.8, p.s + .5], [1.7, a.x - 2.45], [1.9, a.x - 2.8], [2.3, a.x - 2.8], [3.2, h.x - 1.25], [3.9, h.x - 1.25], [4.3, h.x - .3], [4.9, h.x + 1.25], [5.4, h.x + 1.25]];
  const golpe = [[a, 1.66]];
  if (c) { x.push([5.9, c.x - 2.4], [6.1, c.x - 2.65], [6.4, c.x - 2.65]); golpe.push([c, 5.84]); }
  x.push([7.2, b.x - 2.75], [7.4, b.x - 3.1]); golpe.push([b, 7.1]);
  const cab = [[0, 0], [.3, -.05], [.5, .045], [.75, 0], [1.6, 0], [1.75, .06], [2, 0], [3.1, 0], [3.28, .13], [3.45, .09], [3.6, .13], [3.75, .09], [3.9, .13], [4.2, -.04], [4.45, 0], [4.8, 0], [4.95, -.12], [5.15, -.07], [5.35, -.11], [5.6, .03], [5.75, 0], [5.9, c ? .05 : 0], [6.1, 0], [7.05, 0], [7.2, .1], [7.45, -.02], [7.6, 0]];
  const baja = [[0, 0], [3.1, 0], [3.28, .14], [3.9, .14], [4.2, 0], [4.8, 0], [4.95, .14], [5.35, .14], [5.6, 0]];
  const rumbo = [[0, 0], [.9, .1], [1.5, -.1], [2.3, .06], [2.8, -.1], [3.2, 0], [4.4, .1], [5.2, -.06], [5.8, .08], [6.6, -.12], [7.1, .05], [7.4, .14]];
  return { fin: 8.6, golpe, choque: 7.1, en: (t) => ({ x: clave(x, t), y: .12 * Math.sin(t * 1.7) * lim((7.1 - t) * 3), yaw: clave(rumbo, t), cab: clave(cab, t), z: -clave(baja, t), v: 0 }) };
}

// ---------- Conductor 2: lee la pista, esquiva y se parquea ----------
function piloto(p) {
  const ruta = [[p.s, 0], ...p.obs.map((o) => [o.x, o.y < 0 ? 1.35 : -1.35]), [p.meta, 0]], D = p.meta - p.s, T = p.largo > 25 ? 3.1 : 2.6;
  const A = .14, F = .26, V = 1 / (1 - A / 2 - F / 2);               // acelera, sostiene y frena
  const avance = (k) => (k < A ? V * k * k / (2 * A) : k < 1 - F ? V * (k - A / 2) : 1 - V * (1 - k) ** 2 / (2 * F));
  const lado = (x) => clave(ruta, x), rumbo = (x) => Math.atan((lado(x + .55) - lado(x + .15)) / .4) * .8;
  const en = (t) => {
    const k = lim(t / T), x = p.s + D * avance(k), f = lim((k - .76) / .24);
    return { x, y: lado(x), yaw: rumbo(x) * (1 - f) + .5 * Math.sin(Math.PI * f) * (1 - f * .4), cab: k < A ? -.035 * Math.sin(Math.PI * k / A) : .03 * Math.sin(Math.PI * f), z: 0, v: k < A ? k / A : k < 1 - F ? 1 : (1 - k) / F };
  };
  return { fin: T + .4, llega: T, en, lado, rumbo, golpe: [] };
}

// ---------- Dibujo ----------
function escena(cv, modo) {
  const g = cv.getContext('2d'); let p, yo, U, W, H, dpr;
  const P = (x, y, z = 0) => [x * U, (CENTRO + y * SE - z * CE) * U];
  const pol = (l, f) => { g.fillStyle = f; g.beginPath(); l.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
  const raya = (a, b, c, w) => { g.strokeStyle = c; g.lineWidth = w * U; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  function mide() {
    dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; p = pista(W); U = p.U; H = Math.round(ALTO * U);
    cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr; yo = modo === 1 ? torpe(p) : piloto(p);
  }
  function suelo(listo) {
    pol([P(0, -BORDE), P(p.largo, -BORDE), P(p.largo, BORDE), P(0, BORDE)], C.via);
    for (const y of [-BORDE + .22, BORDE - .22]) raya(P(0, y), P(p.largo, y), C.linea, .07);
    for (let x = .4; x < p.meta - 3; x += 2) raya(P(x, 0), P(x + 1, 0), 'rgba(244,239,230,.45)', .07);
    const a = p.meta - 2.75, b = p.meta + 2.75, m = 1.75;
    if (listo) pol([P(a, -m), P(b, -m), P(b, m), P(a, m)], C.tinte);
    g.strokeStyle = C.nar; g.lineWidth = .16 * U; g.lineJoin = 'miter'; g.beginPath(); [P(a, -m), P(b, -m), P(b, m), P(a, m)].forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.stroke();
  }
  function hueco(o) {
    const aro = (r, dy) => [[-1, .1], [-.7, -.62], [-.1, -.9], [.55, -.7], [1, -.1], [.75, .6], [.1, .85], [-.6, .7]].map(([x, y]) => P(o.x + x * r, o.y + y * r * .62 + dy));
    pol(aro(.98, 0), C.medio); pol(aro(.78, .06), C.osc);
  }
  function cono(o, d) {
    // d: segundos desde el golpe (negativo = en pie)
    const k = d > 0 ? lim(d / .75) : 0, x = o.x + 2.6 * k * (2 - k), y = o.y + 3.1 * k, z = 1.5 * 4 * k * (1 - k), giro = k * (Math.PI * 1.5 + .12);
    const [sx, sy] = P(x, y); g.globalAlpha = .28; g.fillStyle = C.osc; g.beginPath(); g.ellipse(sx, sy, .5 * U, .24 * U, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.save(); g.translate(sx, sy - (z + .3 * Math.sin(Math.PI * Math.min(1, k) / 2)) * CE * U); g.rotate(giro); g.scale(U, U);
    pol([[-.48, .1], [.48, .1], [.4, -.08], [-.4, -.08]], C.nar); pol([[-.3, -.04], [.3, -.04], [.07, -1.05], [-.07, -1.05]], C.linea); pol([[-.235, -.33], [.235, -.33], [.165, -.62], [-.165, -.62]], C.nar);
    g.restore();
  }
  function caja(x, y, z, l, giro = 0) {
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * Math.cos(giro) - b * Math.sin(giro)) * l / 2, y + (a * Math.sin(giro) + b * Math.cos(giro)) * l / 2]);
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], ny = -(b[0] - a[0]); if (ny <= .001) continue; pol([P(...a, z), P(...b, z), P(...b, z + l), P(...a, z + l)], b[1] > a[1] ? C.caja[2] : C.caja[1]); }
    pol(q.map((v) => P(...v, z + l)), C.caja[0]);
    const m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    pol([m(q[0], q[1], .42), m(q[0], q[1], .58), m(q[3], q[2], .58), m(q[3], q[2], .42)].map((v) => P(...v, z + l)), C.nar);
  }
  function cajas(o, d) {
    const k = d > 0 ? lim(d / .6) : 0, s = k * (2 - k), y = o.y + .2;
    const l = [[o.x - .05 + .9 * s, y - 1.3 * s, 0, .95, .35 - .7 * s], [o.x + 1.1 + .5 * s, y + .5 * s, 0, .95, .2 + .5 * s],
      [o.x + .5 + 2.1 * s, y - .7 * s, (1 - k * k) * .95 + 1.3 * k * (1 - k), .9, .5 + 1.2 * s]];
    l.sort((a, b) => a[1] + a[2] * 3 - b[1] - b[2] * 3).forEach((c) => caja(...c));
  }
  function carro(e) {
    const [sx, sy] = P(e.x, e.y), c = Math.cos(e.yaw), s = Math.sin(e.yaw);
    const r = (a, b) => P(e.x + a * c - b * s, e.y + a * s + b * c);
    g.globalAlpha = .34; pol([r(-2.35, -1.12), r(2.4, -1.12), r(2.4, 1.12), r(-2.35, 1.12)], C.osc); g.globalAlpha = 1;
    g.save(); g.translate(sx, sy - e.z * CE * U); g.rotate(e.cab);
    drawCar(g, { x: 0, y: 0, U, yaw: e.yaw, az: Math.PI / 2, el: EL, F: 1e7, spin: -(e.x - p.s) / .36, sinSombra: true }); g.restore();
  }
  function huellas(hasta) {           // marcas de llanta donde el carro va cruzado
    g.strokeStyle = C.osc; g.globalAlpha = .4; g.lineWidth = .17 * U; g.lineCap = 'butt';
    for (const b of [-.9, .9]) { let abierta = false; g.beginPath();
      for (let x = p.s; x < hasta; x += .12) { const w = yo.rumbo(x), q = P(x - 1.25 * Math.cos(w) - b * Math.sin(w), yo.lado(x) - 1.25 * Math.sin(w) + b * Math.cos(w));
        if (Math.abs(w) < .2) { abierta = false; continue; } abierta ? g.lineTo(...q) : g.moveTo(...q); abierta = true; }
      g.stroke(); }
    g.globalAlpha = 1;
  }
  function pinta(t) {
    const e = yo.en(t), listo = modo === 2 && t >= yo.llega;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); suelo(listo);
    p.obs.forEach((o) => o.tipo === 'hueco' && hueco(o));
    if (modo === 2) {
      huellas(e.x);
      if (e.v > .3) [[-.75, 3.4], [-.1, 4.6], [.6, 2.8]].forEach(([b, l], i) => { const x = e.x - 2.7 - i * .25; g.globalAlpha = .75 * e.v; raya(P(x - l * e.v, e.y + b, .45), P(x, e.y + b, .45), C.linea, .07); g.globalAlpha = 1; });
    }
    const cosas = p.obs.filter((o) => o.tipo !== 'hueco').map((o) => { const h = yo.golpe.find((q) => q[0] === o), d = h ? t - h[1] : -1; return { y: o.y + (o.tipo === 'cono' && d > 0 ? 3.1 : 0), f: () => (o.tipo === 'cono' ? cono(o, d) : cajas(o, d)) }; });
    cosas.push({ y: e.y, f: () => carro(e) }); cosas.sort((a, b) => a.y - b.y).forEach((c) => c.f());
    if (modo === 1) {                  // golpe: cuadritos que saltan; después, humo del capó
      yo.golpe.forEach(([o, t0]) => { const d = t - t0; if (d > 0 && d < .45) for (let i = 0; i < 6; i++) { const a = -.3 - i * .48, r = .5 + d * 3.4, q = P(o.x - .35 + Math.cos(a) * r, .6, .7 - Math.sin(a) * r * .8), l = .2 * U * (1 - d / .45); g.fillStyle = C.linea; g.fillRect(q[0] - l / 2, q[1] - l / 2, l, l); } });
      const d = t - yo.choque; if (d > .1) for (let i = 0; i < 5; i++) { const k = (d - .1 - i * .22) / .9; if (k <= 0 || k >= 1) continue; const q = P(e.x + 1.5 + .25 * Math.sin(i * 2.4 + k * 3), e.y, .8 + k * 1.5), l = (.18 + .3 * k) * U; g.globalAlpha = .7 * (1 - k); g.fillStyle = C.linea; g.fillRect(q[0] - l / 2, q[1] - l / 2, l, l); g.globalAlpha = 1; }
    }
  }
  mide();
  return { pinta, mide, get fin() { return yo.fin; } };
}

export function carrera(caja, boton, quieto) {
  const l = [...caja.querySelectorAll('canvas')].map((c, i) => escena(c, i + 1)), fin = () => Math.max(...l.map((e) => e.fin));
  let t = 0, raf = 0, antes = 0, visible = false, vista = false;
  const pinta = () => l.forEach((e) => e.pinta(Math.min(t, e.fin)));
  function cuadro(ahora) { t += Math.min(.05, (ahora - antes) / 1000); antes = ahora; pinta(); raf = 0; if (t < fin()) sigue(); else boton.hidden = false; }
  const sigue = () => { if (!raf && visible) raf = requestAnimationFrame(cuadro); };
  const corre = () => { antes = performance.now(); sigue(); };
  if (quieto || !('IntersectionObserver' in window)) t = 99;
  else {
    boton.addEventListener('click', () => { t = 0; corre(); });
    // arranca cuando las dos pistas se ven y se detiene si salen de la pantalla
    new IntersectionObserver((es) => { const e = es[es.length - 1]; visible = e.isIntersecting; if (e.intersectionRatio >= .6 || (visible && e.intersectionRect.height > innerHeight * .6)) vista = true; if (vista && visible && t < fin()) corre(); if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: [0, .2, .4, .6, .8] }).observe(caja);
  }
  pinta();
  return { ajusta() { l.forEach((e) => e.mide()); pinta(); }, en(s) { t = s; pinta(); } };
}
