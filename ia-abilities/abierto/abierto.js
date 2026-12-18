// IA-abilities abierto: precio por fecha, origen del anuncio y habilidades.
// Sin JavaScript la página se lee completa; aquí solo se pone al día y se mueve.

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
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

// Opción B de la propuesta: ?carro=1 muestra el carro pequeño en el cierre
if (q.get('carro') === '1') document.documentElement.classList.add('con-carro');

// ---------- Habilidades: el panel muestra la escena de la que miras ----------
const escenas = $$('#panel .esc'), bts = $$('#marchas button');
function muestra(i) {
  if (bts[i].getAttribute('aria-pressed') === 'true') return;
  bts.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); escenas.forEach((x, k) => x.classList.toggle('on', k === i));
  $('#panel-n').textContent = $('.t', bts[i]).textContent;
}
bts.forEach((b, i) => { b.addEventListener('click', () => muestra(i)); b.addEventListener('focus', () => muestra(i)); if (matchMedia('(hover: hover) and (pointer: fine)').matches) b.addEventListener('pointerenter', () => muestra(i)); });

// ---------- Barra fija en celular: aparece al pasar el botón del inicio y se quita en el cierre ----------
const fija = $('#fija');
if ('IntersectionObserver' in window) {
  const est = { b: true, c: false }, pinta = () => fija.classList.toggle('ver', !est.b && !est.c);
  new IntersectionObserver(([e]) => { est.b = e.isIntersecting || e.boundingClientRect.top > 0; pinta(); }).observe($('#hero .btn'));
  new IntersectionObserver(([e]) => { est.c = e.isIntersecting; pinta(); }).observe($('#cierre'));
}
