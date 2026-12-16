// Deportivo 3D de facetas (genérico, sin marca) con la paleta Freaknerd. Proyección isométrica de la escalera.
const C30 = Math.cos(Math.PI / 6);
const SEC = [ // x, ancho a la cintura, altura de cintura, ancho arriba, altura arriba
  [0.0, 0.94, 0.74, 0.78, 0.82], [0.55, 1.0, 0.8, 0.8, 0.9], [1.4, 1.02, 0.84, 0.6, 1.12],
  [2.35, 1.02, 0.8, 0.58, 1.14], [3.05, 1.0, 0.76, 0.76, 0.82], [3.95, 0.96, 0.66, 0.74, 0.7], [4.5, 0.84, 0.42, 0.64, 0.45]];
const Z0 = 0.2, CX = 2.2;
const ring = ([x, w, zb, wt, zt]) => [[x, -w, Z0], [x, -w, zb], [x, -wt, zt], [x, wt, zt], [x, w, zb], [x, w, Z0]];
const R = SEC.map(ring);
const faces = [];
for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 5; k++) {
  let m = "body";
  if (k === 0 || k === 4) m = i === 1 ? "dark" : "body";
  if ((k === 1 || k === 3) && (i === 2 || i === 3)) m = "glass";
  if (k === 2 && i === 3) m = "glass";
  if (k === 2 && i === 1) m = "vent";
  faces.push({ p: [R[i][k], R[i][k + 1], R[i + 1][k + 1], R[i + 1][k]], m, c: [(SEC[i][0] + SEC[i + 1][0]) / 2, 0, 0.6] });
}
faces.push({ p: [...R[R.length - 1]].reverse(), m: "body", c: [3, 0, 0.3] });
faces.push({ p: R[0], m: "dark", c: [1, 0, 0.6] });
[[0.18, 0.6], [-0.6, -0.18]].forEach(([a, b]) => faces.push({ p: [[4.52, a, 0.31], [4.52, b, 0.31], [4.52, b, 0.39], [4.52, a, 0.39]], m: "light", c: [4, 0, 0] }));
faces.push({ p: [[4.52, -0.5, 0.21], [4.52, 0.5, 0.21], [4.52, 0.5, 0.27], [4.52, -0.5, 0.27]], m: "vent", c: [4, 0, 0], e: 1 });
const PAL = { body: ["#B83A12", "#FF4A1C", "#FF9C7A"], dark: ["#2C312E", "#4A504C", "#656A66"], glass: ["#2C312E", "#2C312E", "#4A504C"], vent: ["#2C312E", "#2C312E", "#4A504C"], light: ["#FBD9CC", "#F4EFE6", "#FFFFFF"], wing: ["#2C312E", "#4A504C", "#656A66"] };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`; };
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const L = norm([0.35, 0.7, 1]);

function cam(o) {
  const { yaw = 0, dx = 0, az = 1.05, el = 0.3, F = 14 } = o;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const V = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], RT = [Math.sin(az), -Math.cos(az), 0], UP = cross(RT, V);
  const T = ([x, y, z]) => { const a = x - CX; return [a * cy - y * sy + dx, a * sy + y * cy, z]; };
  const Q = (p) => { const k = F / (F - dot(p, V)); return [dot(p, RT) * k, -dot(p, UP) * k]; };
  return { T, Q, V };
}
/** Caja del carro proyectado (U = 1, origen 0). */
export function carBox(o = {}) {
  const { T, Q } = cam(o); const pts = [];
  faces.forEach((f) => f.p.forEach((p) => pts.push(Q(T(p)))));
  [0.95, 3.45].forEach((wx) => [-1.22, 1.22].forEach((y) => [0, 0.72].forEach((z) => [-0.36, 0.36].forEach((d) => pts.push(Q(T([wx + d, y, z])))))));
  [[-0.25, -1.15, 0], [4.7, 1.1, 0]].forEach((p) => pts.push(Q(T(p))));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}
export const VISTA = { yaw: 0.1, az: 1.3, el: 0.25 };
export const ASPECT = (() => { const b = carBox(VISTA); return (b.x1 - b.x0) / (b.y1 - b.y0); })();
/** Pinta el carro ajustado a todo el lienzo. */
export function paintCar(cv, spin = 0, lights = 0) {
  const g = cv.getContext("2d"), b = carBox(VISTA), U = cv.width / (b.x1 - b.x0);
  g.clearRect(0, 0, cv.width, cv.height);
  drawCar(g, { ...VISTA, x: -b.x0 * U, y: -b.y0 * U, U, spin, lights });
}
/** Dibuja el carro. o: { x, y (pantalla del centro del piso), U (escala), yaw (rad), dx (avance en x), lights (0..1), spin (giro de ruedas) } */
export function drawCar(g, o) {
  const { x: ox, y: oy, U = 160, lights = 0, spin = 0 } = o;
  const { T, Q, V } = cam(o);
  const P = (p) => { const q = Q(p); return [ox + q[0] * U, oy + q[1] * U]; };
  const poly = (pts, f) => { g.fillStyle = f; g.strokeStyle = f; g.lineWidth = 1.2; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke(); };
  // Sombra en el piso
  if (!o.sinSombra) { g.globalAlpha = 0.3; poly([[-0.25, -1.15, 0], [4.7, -1.1, 0], [4.7, 1.1, 0], [-0.25, 1.15, 0]].map((p) => P(T(p))), "#2C312E"); g.globalAlpha = 1; }
  const wheel = (wx, side) => {
    const y = side * 1.0, r = 0.36, n = 18, ctr = T([wx, y, 0.36]);
    const ring = (rr, yy) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return P(T([wx + rr * Math.cos(a), yy, 0.36 + rr * Math.sin(a)])); });
    poly(ring(r, y - side * 0.22), "#1E2220"); poly(ring(r, y), "#2C312E"); poly(ring(r * 0.62, y + side * 0.01), "#CFCABF");
    for (let s = 0; s < 5; s++) { const a = spin + (s / 5) * 6.283; const q = (rr) => P(T([wx + rr * Math.cos(a), y + side * 0.02, 0.36 + rr * Math.sin(a)])); g.strokeStyle = "#656A66"; g.lineWidth = 0.06 * U; g.beginPath(); g.moveTo(...q(0.05)); g.lineTo(...q(0.2)); g.stroke(); }
    return ctr;
  };
  [0.95, 3.45].forEach((wx) => wheel(wx, -1));
  const list = faces.map((f) => {
    const p = f.p.map(T), n0 = norm(cross(sub(p[1], p[0]), sub(p[p.length - 1], p[0])));
    const cen = p.reduce((a, q) => a.map((v, i) => v + q[i] / p.length), [0, 0, 0]);
    const mid = T([f.c[0], 0, 0.3]); let n = n0; if (f.m !== "wing" && dot(n, sub(cen, mid)) < 0) n = n.map((v) => -v);
    if (f.m === "wing" && n[2] < 0) n = n.map((v) => -v);
    return { p, n, d: dot(cen, V) + (f.m === "light" || f.e ? 2 : 0), m: f.m };
  }).filter((f) => dot(f.n, V) > 0).sort((a, b) => a.d - b.d);
  list.forEach((f) => {
    const k = Math.max(0, dot(f.n, L)), pal = PAL[f.m];
    let col = k < 0.5 ? mix(pal[0], pal[1], k * 2) : mix(pal[1], pal[2], (k - 0.5) * 2);
    if (f.m === "light" && lights > 0) col = mix("#FBD9CC", "#FFFFFF", lights);
    poly(f.p.map(P), col);
  });
  [0.95, 3.45].forEach((wx) => wheel(wx, 1));
  if (lights > 0) { const c = P(T([4.45, 0.55, 0.42])), c2 = P(T([4.45, -0.55, 0.42])); [c, c2].forEach((q) => { const gr = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], U * 0.9); gr.addColorStop(0, `rgba(255,250,235,${0.7 * lights})`); gr.addColorStop(1, "rgba(255,250,235,0)"); g.fillStyle = gr; g.fillRect(q[0] - U, q[1] - U, 2 * U, 2 * U); }); }
}
