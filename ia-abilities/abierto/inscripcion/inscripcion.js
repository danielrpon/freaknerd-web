// Inscripción: valida, envía y muestra los datos de pago que devuelve el servidor.
const API = location.hostname === '127.0.0.1' ? '/api' : 'https://script.google.com/macros/s/AKfycby_H-yNsbYsFCwMuXg3vvvvtwUav0llKvPf-OZ5mC4Mu7qXH8PD5cOdc_5THxBTjHdaoQ/exec';
const $ = (s) => document.querySelector(s), f = $('#f'), q = new URLSearchParams(location.search);
const pesos = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const wa = (t) => 'https://wa.me/573117191394?text=' + encodeURIComponent(t);
const hoy = q.has('hoy') && !isNaN(Date.parse(q.get('hoy') + 'T12:00:00-05:00')) ? new Date(q.get('hoy') + 'T12:00:00-05:00') : new Date();

if (hoy >= new Date('2026-12-31T00:00:00-05:00')) {
  $('[data-v=Presencial]').textContent = '$749.000'; $('[data-v=Virtual]').textContent = '$674.000';
  $('#vigencia').textContent = 'Precio por persona.';
}

function aviso(texto, conWa = true) {
  const a = $('#aviso'); a.replaceChildren(texto);
  if (conWa) { const l = document.createElement('a'); l.href = wa('Hola, quiero inscribirme en IA-abilities, sábado 30 de enero.'); l.target = '_blank'; l.rel = 'noopener noreferrer'; l.textContent = 'Escríbenos por WhatsApp'; a.append(' ', l, '.'); }
  a.hidden = false;
}
if (hoy >= new Date('2027-01-30T07:30:00-05:00')) { aviso('Las inscripciones de esta edición ya cerraron.'); f.before($('#aviso')); f.hidden = true; }

const REGLAS = {
  modalidad: (v) => v ? '' : 'Elige presencial o virtual.',
  nombre: (v) => v.trim().length >= 5 ? '' : 'Escribe tu nombre y apellido.',
  correo: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Revisa el correo: debe verse como nombre@correo.com.',
  celular: (v) => /^\+?[\d\s().-]+$/.test(v.trim()) && v.replace(/\D/g, '').length >= 7 ? '' : 'Escribe tu celular solo con números.',
  profesion: (v) => v.trim().length >= 2 ? '' : 'Cuéntanos a qué te dedicas.',
  uso: (v) => v ? '' : 'Elige una opción.',
  datos: (v) => v ? '' : 'Necesitamos tu autorización para inscribirte.',
};
const valor = (k) => k === 'datos' ? f.datos.checked : f.elements[k].value;
const campos = (k) => [...f.querySelectorAll(`[name="${k}"]`)];
function revisa(k) {
  const m = REGLAS[k](valor(k)); $('#e-' + k).textContent = m;
  campos(k).forEach((c) => (m ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid')));
  return !m;
}
// El error aparece al enviar y se quita apenas la persona lo corrige
f.addEventListener('input', (e) => { const k = e.target.name; if (REGLAS[k] && $('#e-' + k).textContent) revisa(k); });

let ocupado = false;
f.addEventListener('submit', async (e) => {
  e.preventDefault(); if (ocupado) return;
  $('#aviso').hidden = true;
  const malos = Object.keys(REGLAS).filter((k) => !revisa(k));
  if (malos.length) { campos(malos[0])[0].focus(); return; }
  const b = $('#enviar'), t = b.firstElementChild, antes = t.textContent;
  ocupado = true; b.disabled = true; t.textContent = 'Enviando…';
  const d = Object.fromEntries(new FormData(f)); d.datos = f.datos.checked; d.imagen = f.imagen.checked; d.v = q.get('v') || '';
  try {
    // text/plain evita la consulta previa (CORS) que Apps Script no responde
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), signal: AbortSignal.timeout(30000) });
    const j = await r.json();
    if (!j.ok) { aviso({ cerrado: 'Las inscripciones de esta edición ya cerraron.', datos: 'Revisa los datos y vuelve a intentarlo.' }[j.error] || 'No pudimos guardar tu inscripción. Tus datos siguen aquí: intenta de nuevo en un momento.'); return; }
    muestra(j, d.nombre.trim());
  } catch { aviso('No pudimos confirmar el envío. Tus datos siguen aquí: revisa tu conexión e intenta de nuevo.'); }
  finally { ocupado = false; b.disabled = false; t.textContent = antes; }
});

function muestra(j, nombre) {
  $('#p-valor').textContent = pesos(j.valor); $('#p-numero').textContent = j.pago.numero;
  $('#p-tipo').textContent = `${j.pago.tipo} ${j.pago.banco}`; $('#p-titular').textContent = j.pago.titular;
  $('#p-modalidad').textContent = j.modalidad; $('#p-codigo').textContent = j.codigo;
  $('#wa').href = wa(`Hola, soy ${nombre}. Me inscribí en IA-abilities (${j.modalidad}, código ${j.codigo}). Adjunto el comprobante de pago por ${pesos(j.valor)}.`);
  $('#copia').onclick = async () => {
    try { await navigator.clipboard.writeText(j.pago.numero); $('#copiado').textContent = 'Número de cuenta copiado.'; }
    catch { $('#copiado').textContent = 'No se pudo copiar. Mantén presionado el número para copiarlo.'; }
  };
  $('#pide').hidden = true; $('#listo').hidden = false; $('#t-listo').focus(); scrollTo(0, 0);
}
