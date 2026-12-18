// IA-abilities abierto: precio por fecha, origen del anuncio, garaje, pistas y caja de cambios.
// Sin JavaScript la página se lee completa; aquí solo se pone al día y se mueve.
import { ASPECT, paintCar } from '../../assets/carro3d.js';
import { carrera } from './carrera.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search);

// ---------- Fechas (hora de Colombia). ?hoy=2026-12-31 permite revisar cada estado ----------
const hoy = q.has('hoy') && !isNaN(Date.parse(q.get('hoy') + 'T12:00:00-05:00')) ? new Date(q.get('hoy') + 'T12:00:00-05:00') : new Date();
const finPreventa = new Date('2026-12-31T00:00:00-05:00'), finCurso = new Date('2027-01-30T15:00:00-05:00');
let mensaje = 'Hola, tengo una pregunta sobre IA-abilities, sábado 30 de enero.';
if (hoy >= finPreventa) {
  $('#p-pre').classList.remove('act'); $('#p-pre').classList.add('fue'); $('#p-full').classList.add('act');
  $('#p-pre p:last-child').textContent = 'Terminó el 30 de diciembre';
  const b = document.createElement('b'); b.textContent = '$749.000 presencial o $674.000 virtual'; $('[data-precio]').replaceChildren(b, ', por persona.');
  const c = document.createElement('b'); c.textContent = 'Desde $674.000'; $('[data-corto]').replaceChildren(c, 'Sábado 30 de enero');
}
if (hoy >= finCurso) {
  mensaje = 'Hola, quiero saber cuándo es la próxima edición de IA-abilities.';
  $$('[data-cta]').forEach((e) => (e.textContent = 'Pregunta por la próxima edición'));
  $('[data-precio]').textContent = 'La edición del 30 de enero ya pasó.'; $('#fija').hidden = true; $('#fija').style.display = 'none';
}
// ---------- De qué anuncio llega: ?v=naranja o ?v=solo. Solo valores de esta lista ----------
const ORIGEN = { naranja: ' Vi el anuncio del carro naranja.', solo: ' Vi el anuncio del carro que anda solo.' };
if (Object.hasOwn(ORIGEN, q.get('v') ?? '')) mensaje += ORIGEN[q.get('v')];
const wa = 'https://wa.me/573117191394?text=' + encodeURIComponent(mensaje);
$$('[data-wa]').forEach((a) => (a.href = wa));
// El botón principal lleva al formulario y conserva el anuncio de origen; pasado el curso, vuelve a WhatsApp
$$('[data-ins]').forEach((a) => { a.href = hoy >= finCurso ? wa : 'inscripcion/' + (Object.hasOwn(ORIGEN, q.get('v') ?? '') ? '?v=' + q.get('v') : ''); });

// ---------- Carros ----------
const ease = (k) => 1 - Math.pow(1 - k, 4), suave = (k) => (k < .5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);
function prepara(c) {
  const cv = $('canvas', c), w = Math.round(c.clientWidth * Math.min(2, devicePixelRatio || 1));
  cv.width = w; cv.height = Math.round(w / ASPECT); paintCar(cv, 0); c.classList.add('vivo');
  return (px) => paintCar(cv, -px / (c.clientWidth * .07));   // el giro sale de lo que avanza
}
function anima(ms, paso) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); paso(k); if (k < 1) requestAnimationFrame(f); })(t0); }

const hero = $('#c-hero'), puerta = $('#puerta'), rueda = prepara(hero);
if (!quieto) {
  const ancho = hero.clientWidth;
  const pon = (k) => { puerta.style.transform = `translateY(${-88 * suave(Math.min(1, k / .55))}%)`; const x = -ancho * .16 * (1 - ease(Math.max(0, (k - .3) / .7))); hero.style.transform = `translateX(${x}px)`; rueda(x); };
  pon(0); setTimeout(() => anima(1500, pon), 250);
}

// ---------- La misma pista, dos conductores ----------
const pistas = carrera($('#vias'), $('#otra'), quieto);
let r, ancho0 = innerWidth;
addEventListener('resize', () => { if (innerWidth === ancho0) return; ancho0 = innerWidth; clearTimeout(r); r = setTimeout(() => { prepara(hero); pistas.ajusta(); }, 150); });

// ---------- Caja de cambios ----------
const POS = [[99, 88], [99, 264], [209, 88], [209, 264]], N = 176, pomo = $('#pomo'), bts = $$('#marchas button'), nums = $$('#reja text');
let cur = 0, an = null;
const tr = ([x, y]) => `translate(${x}px, ${y}px)`;
function mete(i) {
  if (i === cur) return;
  const a = POS[cur], b = POS[i], desde = getComputedStyle(pomo).transform, quieta = !an || an.playState === 'finished';
  bts.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); nums.forEach((x, k) => x.classList.toggle('on', k === i));
  const via = a[0] === b[0] ? [tr(a), tr(b)] : [tr(a), tr([a[0], N]), tr([b[0], N]), tr(b)];
  if (!quieta) via.splice(0, via.length, desde, tr(b));   // si interrumpen, sale desde donde va
  pomo.style.transform = tr(b); cur = i; an?.cancel();
  if (!quieto) an = pomo.animate(via.map((t) => ({ transform: t })), { duration: 280, easing: 'cubic-bezier(.77,0,.175,1)' });
}
bts.forEach((b, i) => { b.addEventListener('click', () => mete(i)); b.addEventListener('focus', () => mete(i)); if (matchMedia('(hover: hover) and (pointer: fine)').matches) b.addEventListener('pointerenter', () => mete(i)); });

// ---------- Barra fija en celular: aparece al pasar el botón del inicio y se quita en el cierre ----------
const fija = $('#fija');
if ('IntersectionObserver' in window) {
  const est = { b: true, c: false }, pinta = () => fija.classList.toggle('ver', !est.b && !est.c);
  new IntersectionObserver(([e]) => { est.b = e.isIntersecting || e.boundingClientRect.top > 0; pinta(); }).observe($('#hero .btn'));
  new IntersectionObserver(([e]) => { est.c = e.isIntersecting; pinta(); }).observe($('#cierre'));
}
