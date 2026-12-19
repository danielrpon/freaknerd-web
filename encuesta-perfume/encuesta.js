(() => {
"use strict";
if (!window.ENCUESTA || !window.IDIOMAS) return sinCarga();
const C = window.ENCUESTA || {}, app = document.getElementById("app"), atras = document.getElementById("atras"), barra = document.getElementById("avance");
const conectada = !!(C.url && C.llave);
document.getElementById("prueba").hidden = conectada;
const q = new URLSearchParams(location.search);
const canal = (q.get("c") || "directo").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30) || "directo";

/* Marcas por país. Las de Colombia vienen del cuestionario de nov-2026; las demás son borrador, por validar. */
const GLOBAL = ["Lattafa","Armaf","Victoria's Secret","Antonio Banderas","Carolina Herrera"], BELCORP = ["Ésika","L'Bel","Cyzone"];
const CAM = { GT:"Guatemala", SV:"El Salvador", HN:"Honduras", NI:"Nicaragua", CR:"Costa Rica", PA:"Panamá", DO:"República Dominicana", PR:"Puerto Rico", CU:"Cuba" };
const MARCAS_PAIS = {
  CO:[...BELCORP,"Yanbal",...GLOBAL,"Dévier","Blackoud","Mundus"], MX:[...GLOBAL,"Natura","Avon","Fuller","Jafra",...BELCORP], AR:[...GLOBAL,"Natura","Avon","Millanel","Cher","Kevin"],
  VE:[...GLOBAL,"Yanbal","Avon",...BELCORP],
  US:[...GLOBAL,"Bath & Body Works","Sol de Janeiro","Ariana Grande","Calvin Klein","Avon"], CA:[...GLOBAL,"Bath & Body Works","Sol de Janeiro","Ariana Grande","Calvin Klein","Avon"],
  BR:[...GLOBAL,"Natura","O Boticário","Avon","Eudora","Jequiti"], CL:[...GLOBAL,"Natura","Avon",...BELCORP], EC:[...GLOBAL,"Yanbal","Avon",...BELCORP], PE:[...GLOBAL,"Unique","Natura","Avon",...BELCORP], CAM:[...GLOBAL,"Avon",...BELCORP] };
const MARCAS = [...new Set(Object.values(MARCAS_PAIS).flat())];
const MONEDA = { VE:"dólares", US:"dólares", CA:"dólares canadienses", BR:"reales", MX:"pesos mexicanos", AR:"pesos argentinos", CL:"pesos chilenos", EC:"dólares", PE:"soles", GT:"quetzales", SV:"dólares", HN:"lempiras", NI:"córdobas", CR:"colones", PA:"dólares", DO:"pesos dominicanos", PR:"dólares", CU:"pesos cubanos" };
const NECES = {
  seguro:"Sentirme seguro de mí", elegante:"Sentirme elegante, que parezca costoso", atractivo:"Sentirme atractivo", momento:"Darme un momento para mí", autentico:"Que el aroma diga quién soy",
  dura:"Que dure todo el día", estela:"Que deje estela", fresco:"Que sea fresco para el calor", rinde:"Que rinda por lo que cuesta", original:"Que sea original, con garantía", probar:"Poder probarlo antes", distinto:"Que no lo use todo el mundo" };
const SITU = { diario:"Oler bien todos los días", regalo:"Un regalo que no falle", noche:"Una salida de noche o una cita", calor:"Hace calor y quiero algo fresco", gusto:"Darme un gusto sin gastar mucho", todo_dia:"Un aroma que me dure todo el día", caro:"Oler a perfume caro", diferente:"Algo que no use todo el mundo" };
const RAZON = { duracion:"La duración", estela:"La estela", aroma:"El aroma", precio:"El precio", tamano:"El tamaño por el precio", frasco:"El frasco", marca:"Una marca conocida", recomendacion:"Una recomendación", resenas:"Las reseñas", probado:"Haberlo probado antes", regalo:"Que viniera listo para regalar", original:"La garantía de que es original" };
const PERFIL = {
  1:["Fresco y listo","Buscas un aroma limpio y cómodo, que acompañe el día sin pedir atención."],
  2:["Mi momento","El perfume es un gusto que te das. Importa cómo huele y también cómo te hace sentir."],
  3:["Presencia todo el día","Quieres verte bien puesto de la mañana a la noche, con un aroma que dure y no invada."],
  4:["Que se note","Te pones perfume para que lo recuerden. La estela y la duración pesan."],
  5:["Mi firma","Tu aroma es parte de cómo te reconocen. Lo eliges para que se parezca a ti."],
  6:["Fuera de serie","Te gusta descubrir lo que pocos tienen y probar antes de decidir."],
  7:["Regalo que acierta","Compras pensando en otra persona y lo importante es acertar."] };
const li = a => a.map(x => [x, x]);
const azar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* 12 frases, 7 pantallas de 5: cada frase sale 3 veces, salvo una que sale 2. */
function disenio() {
  const n = Object.fromEntries(Object.keys(NECES).map(k => [k, 0])), s = [];
  for (let i = 0; i < 7; i++) { const p = azar(Object.keys(n)).sort((a, b) => n[a] - n[b]).slice(0, 5); p.forEach(k => n[k]++); s.push(azar(p)); }
  return s;
}
const CL = "encuesta-perfume-" + C.version;
let E;
try { E = JSON.parse(sessionStorage.getItem(CL)); } catch (_) {}
if (!E || !E.r) E = { id: crypto.randomUUID(), t0: null, i: 0, r: {}, md: disenio(), orden: { marcas: azar(MARCAS), situ: azar(Object.keys(SITU)), razon: azar(Object.keys(RAZON)) } };
const guardar = () => { try { sessionStorage.setItem(CL, JSON.stringify(E)); } catch (_) {} };

const LENG = ["es","en","pt"], DIC = window.IDIOMAS || {};
const pide = (q.get("l") || "").toLowerCase(), nav = (navigator.language || "es").slice(0, 2).toLowerCase();
if (!E.l) E.l = LENG.includes(pide) ? pide : LENG.includes(nav) ? nav : "es";
const T = (s, ...a) => { const x = E.l === "es" ? s : (DIC[s] || [])[E.l === "en" ? 0 : 1] || s; return x.replace(/\{(\d)\}/g, (_, i) => a[i]); };
const LOC = { es:"es-CO", en:"en-US", pt:"pt-BR" };
function marco() {
  document.documentElement.lang = E.l === "pt" ? "pt-BR" : E.l; document.title = T("¿Cómo compras perfume?") + " · freaknerd";
  atras.lastElementChild.textContent = T("Atrás"); barra.setAttribute("aria-label", T("Avance de la encuesta"));
  document.getElementById("prueba").textContent = T("Modo de prueba: las respuestas se quedan en este navegador.");
}
const regalo = r => r.para_quien && r.para_quien !== "mi";
const conoce = r => (r.conoce || []).filter(x => x !== "ninguna");
function espacio(r) {
  if (regalo(r)) return 7;
  const diario = r.ocasion === "diario" || r.ocasion === "trabajo";
  return { bien:[1, 2], noten:[3, 4], yo:[5, 6] }[r.motivo][diario ? 0 : 1];
}
const una = (id, t, o, x = {}) => ({ id, t, o, tipo:"una", ...x }), varias = (id, t, o, x = {}) => ({ id, t, o, tipo:"varias", ...x });
const orden = (k, o) => E.orden[k].map(x => [x, o[x]]);
function pasos() {
  const r = E.r, propias = MARCAS_PAIS[CAM[r.pais] ? "CAM" : r.pais] || MARCAS_PAIS.CO, marcas = E.orden.marcas.filter(m => propias.includes(m)), con = conoce(r), co = r.pais === "CO";
  return [
    { tipo:"inicio", id:"autoriza" },
    una("region", "¿En qué país vives?", [["CO","Colombia"],["AR","Argentina"],["BR","Brasil"],["CA","Canadá"],["CL","Chile"],["EC","Ecuador"],["US","Estados Unidos"],["MX","México"],["PE","Perú"],["VE","Venezuela"],["CAM","Centroamérica o el Caribe"],["otro","Otro país"]], { fin:v => v === "otro" && "pais" }),
    r.region === "CAM" && una("pais", "¿En cuál país?", [...Object.entries(CAM), ["otro","Otro"]], { chips:1, fin:v => v === "otro" && "pais" }),
    una("edad", "¿Cuántos años tienes?", li(["Menos de 18","18 a 24","25 a 34","35 a 44","45 a 54","55 o más"]), { fin:v => v === "Menos de 18" && "edad" }),
    una("compro", "En los últimos 12 meses, ¿compraste perfume?", [["mi","Sí, para mí"],["regalo","Sí, para regalar"],["ambas","Sí, para las dos cosas"],["no","No"]], { fin:v => v === "no" && "compra" }),
    { tipo:"veces", id:"veces", t:"¿Cuántas veces compraste en esos 12 meses?" },
    !co && { tipo:"texto", id:"ciudad", t:"¿En qué ciudad vives?" },
    co && una("ciudad", "¿En qué ciudad vives?", li(["Bogotá","Medellín y área metropolitana","Cali","Barranquilla","Cartagena","Bucaramanga","Otra"])),
    ["US","CA"].includes(r.pais) && una("origen_latino", "¿Tú o tu familia vienen de América Latina?", [["nacio","Sí, nací allá"],["familia","Sí, mi familia viene de allá"],["no","No"],["nr","Prefiero no decirlo"]], { ayuda:"Es opcional: puede revelar tu origen étnico. Lo usamos solo para entender cómo compran las comunidades latinas." }),
    una("genero", "¿Con qué género te identificas?", li(["Mujer","Hombre","Otro","Prefiero no decirlo"])),
    una("para_quien", "Piensa en tu última compra de perfume. ¿Para quién era?", [["mi","Para mí"],["pareja","Para mi pareja"],["familia","Para alguien de mi familia"],["amigo","Para un amigo o amiga"],["otro","Para otra persona"]]),
    una("ocasion", "¿Para qué momento era?", [["diario","Para usar a diario"],["trabajo","Para el trabajo o el estudio"],["especial","Para salir o una ocasión especial"],["fecha","Para regalar en una fecha"],["gusto","Sin ocasión, por gusto"]].filter(x => regalo(r) || x[0] !== "fecha")),
    !regalo(r) && una("motivo", "¿Qué buscabas, sobre todo, con esa compra?", [["bien","Sentirme bien"],["noten","Que los demás lo noten"],["yo","Expresar quién soy"]]),
    !co && { tipo:"monto", id:"precio", t:"¿Cuánto pagaste, más o menos?" },
    co && una("precio", "¿Cuánto pagaste, más o menos?", li(["Menos de $50.000","$50.000 a $100.000","$100.000 a $150.000","$150.000 a $250.000","$250.000 a $400.000","Más de $400.000","No recuerdo"])),
    una("canal_compra", "¿Dónde lo compraste?", [["perfumeria","Perfumería con varias marcas","Como SBQ o La Riviera"],["moda","Tienda de ropa con varias marcas","Como Pilatos"],["departamentos","Tienda por departamentos","Como Falabella"],["super","Supermercado o droguería","Como Éxito o Farmatodo"],["marca","Tienda de la propia marca"],["barrio","Local independiente o de barrio"],["catalogo","Catálogo o venta directa"],["marketplace",["US","CA"].includes(r.pais) ? "Amazon u otro marketplace" : "Mercado Libre u otro marketplace"],["redes","Redes sociales o WhatsApp"],["viaje","Duty free o de viaje"],["otro","Otro"]].map(o => co ? o : o.slice(0, 2))),
    ["perfumeria","moda","departamentos","super","marca","barrio"].includes(r.canal_compra) && una("medio", "¿Cómo lo compraste?", [["fisico","En la tienda física"],["linea","En línea: web, app o domicilio"]]),
    una("tipo_producto", "¿Qué tipo de producto era?", [["extracto","Extracto de perfume","Parfum o Extrait · más de 20 %"],["edp","Eau de parfum","EDP · 15 a 20 %"],["edt","Eau de toilette","EDT · 5 a 15 %"],["colonia","Colonia","EDC · 2 a 5 %"],["mist","Body mist o splash","Corporal, muy suave · hasta 3 %"],["nose","No sé"]], { ayuda:"Mira la sigla en el frasco, si lo tienes cerca. La concentración es aproximada y cambia según la marca." }),
    varias("informo", "¿Dónde te informaste antes de comprarlo?", li(["Amigos o familia","Vendedor en la tienda","Probadores","Reseñas en línea","Instagram","TikTok","WhatsApp","Google","Web de la marca"]), { ayuda:"Marca todas las que apliquen.", nada:"No busqué información" }),
    varias("conoce", "¿Cuáles de estas marcas conoces, aunque sea de nombre?", li(marcas), { ayuda:"Marca todas las que conozcas.", nada:"Ninguna de estas", chips:1 }),
    con.length && varias("compradas", "¿Cuáles compraste en los últimos 12 meses?", li(marcas.filter(m => con.includes(m))), { ayuda:"Para ti o para regalar.", nada:"Ninguna de estas", chips:1 }),
    una("marca_ultima", "Y la de tu última compra, ¿de qué marca era?", [...li(marcas.filter(m => con.includes(m))), ["otra","Otra marca"], ["nr","No recuerdo"]], { chips:1 }),
    ...E.md.map((p, i) => ({ tipo:"md", id:"md" + i, p, t:"Al elegir un perfume, ¿qué te importa más y qué menos?", ayuda:"Grupo {0} de 7. Marca una en cada lado.", n:i + 1 })),
    ...(con.length ? E.orden.situ.map(s => varias("s_" + s, SITU[s], li(marcas.filter(m => con.includes(m))), { ayuda:"¿Qué marcas se te vienen a la mente para esto?", nada:"Ninguna", chips:1 })) : []),
    varias("razones", "En tu última compra, ¿qué pesó más?", orden("razon", RAZON), { ayuda:"Elige hasta 3.", max:3, chips:1 }),
    una("control", "Para saber que estás leyendo, marca \"Casi nunca\".", li(["Siempre","Casi siempre","Casi nunca","Nunca"])),
    varias("basicos", "¿Qué das por descontado, de modo que si falta no compras?", orden("razon", RAZON), { ayuda:"Marca todas las que apliquen.", nada:"Ninguna", chips:1 }),
    { tipo:"enviar", id:"enviar" }
  ].filter(Boolean);
}
const FL = '<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M0 0H5.2L14 9L5.2 18H0L8.8 9Z"/></svg>';
const el = (t, a = {}, ...h) => { const n = document.createElement(t); for (const [k, v] of Object.entries(a)) { if (k === "on") n.onclick = v; else if (k === "html") n.innerHTML = v; else if (v === true) n.setAttribute(k, ""); else if (v !== false && v != null) n.setAttribute(k, v); } n.append(...h.filter(x => x != null && x !== false)); return n; };
function pintar(...h) { const s = el("section", { class:"pantalla" }, ...h); app.replaceChildren(s); scrollTo(0, 0); app.focus({ preventScroll:true }); }
const seguir = (f, t = "Continuar", off = false) => { const b = el("button", { class:"btn", type:"button", on:f, disabled:off }, T(t)); b.insertAdjacentHTML("beforeend", FL); return b; };
function avance(p) { barra.firstElementChild.style.transform = `scaleX(${p})`; barra.setAttribute("aria-valuenow", Math.round(p * 100)); }
function ir(d) { E.i += d; guardar(); ver(); }
function terminar(m) {
  atras.hidden = true; avance(1); sessionStorage.removeItem(CL);
  const t = { pais:["Todavía no llegamos a tu país","Por ahora estudiamos algunos países de América. No guardamos tus respuestas."], edad:["Gracias por entrar","Esta encuesta es para mayores de 18 años. No guardamos tus respuestas."], compra:["Gracias por contarnos","Buscamos a personas que compraron perfume en el último año. No guardamos tus respuestas."], no:["Está bien","Sin tu autorización no guardamos nada. Gracias por entrar."] }[m];
  pintar(el("h1", {}, T(t[0])), el("p", {}, T(t[1])));
}
function ver() {
  marco(); const P = pasos(); E.i = Math.max(0, Math.min(E.i, P.length - 1));
  const p = P[E.i], r = E.r; atras.hidden = E.i === 0; avance(E.i / (P.length - 1));
  const cab = [el("h2", {}, T(p.t || "")), p.ayuda && el("p", { class:"ayuda" }, T(p.ayuda, p.n))];
  if (p.tipo === "inicio") {
    const pol = C.politica ? el("a", { href:C.politica, target:"_blank", rel:"noopener" }, T("política de datos")) : T("política de datos");
    return pintar(el("div", { class:"lenguas" }, ...[["es","Español"],["en","English"],["pt","Português"]].map(([k, n]) => el("button", { type:"button", lang:k, "aria-pressed":String(E.l === k), on:() => { E.l = k; guardar(); ver(); } }, n))),
      el("h1", {}, T("¿Cómo compras perfume?")),
      el("p", {}, T("Somos Freaknerd, una consultoría de Medellín. Queremos entender cómo se elige y se compra perfume en América. No hay respuestas buenas ni malas.")),
      el("p", {}, T("Al final ves tu perfil de perfume.")),
      el("p", { class:"ayuda" }, T("¿Autorizas a Freaknerd a usar tus respuestas en este estudio? Se analizan en conjunto y sin tu nombre, según nuestra "), pol, "."),
      el("div", { class:"fila" }, seguir(() => { r.autoriza = true; E.t0 = E.t0 || Date.now(); ir(1); }, "Sí, autorizo"), el("button", { class:"btn sec", type:"button", on:() => terminar("no") }, T("No autorizo"))));
  }
  if (p.tipo === "una") return pintar(...cab, el("div", { class:"ops" + (p.chips ? " chips" : "") }, ...p.o.map(([v, t, nota]) => el("button", { class:"op", type:"button", "aria-pressed":String(r[p.id] === v), on:() => {
    r[p.id] = v; const f = p.fin && p.fin(v); if (f) return terminar(f);
    if (p.id === "region" || p.id === "pais") {
      const antes = E.pais; if (p.id === "region") { if (v === "CAM") { if (!CAM[r.pais]) delete r.pais; } else r.pais = v; }
      if (r.pais && antes !== r.pais) { for (const k of ["ciudad","origen_latino","precio","conoce","compradas","marca_ultima", ...Object.keys(SITU).map(s => "s_" + s)]) delete r[k]; E.pais = r.pais; }
    }
    if (p.id === "canal_compra") delete r.medio;
    if (p.id === "para_quien") { delete r.ocasion; delete r.motivo; }
    ir(1); } }, nota ? el("span", {}, T(t), el("small", {}, T(nota))) : T(t)))));
  if (p.tipo === "varias") {
    const s = new Set(r[p.id] || []), o = p.nada ? [...p.o, ["ninguna", p.nada]] : p.o, bs = [], b = seguir(() => { r[p.id] = [...s];
      if (p.id === "conoce") { const c = conoce(r); if (r.compradas) r.compradas = r.compradas.filter(x => x === "ninguna" || c.includes(x)); for (const k in SITU) if (r["s_" + k]) r["s_" + k] = r["s_" + k].filter(x => x === "ninguna" || c.includes(x)); if (MARCAS.includes(r.marca_ultima) && !c.includes(r.marca_ultima)) delete r.marca_ultima; }
      ir(1); }, "Continuar", !s.size);
    o.forEach(([v, t]) => bs.push(el("button", { class:"op", type:"button", "aria-pressed":String(s.has(v)), on:() => {
      if (s.has(v)) s.delete(v); else { if (v === "ninguna") s.clear(); else { s.delete("ninguna"); if (p.max && s.size >= p.max) return; } s.add(v); }
      bs.forEach((x, i) => x.setAttribute("aria-pressed", String(s.has(o[i][0])))); b.disabled = !s.size; } }, T(t))));
    return pintar(...cab, el("div", { class:"ops" + (p.chips ? " chips" : "") }, ...bs), el("div", { class:"pie" }, b));
  }
  if (p.tipo === "texto" || p.tipo === "monto") {
    const m = p.tipo === "monto", x = el("input", { type:"text", id:"campo", maxlength:m ? "12" : "60", inputmode:m ? "numeric" : null, autocomplete:"off" });
    x.value = m ? (r.precio && r.precio.monto ? r.precio.monto.toLocaleString(LOC[E.l]) : "") : r[p.id] || "";
    const leer = () => m ? Number(x.value.replace(/\D/g, "")) : x.value.trim(), b = seguir(() => { r[p.id] = m ? { monto:leer(), moneda:MONEDA[r.pais] } : leer(); ir(1); }, "Continuar", !leer());
    x.oninput = () => { if (m) x.value = leer() ? leer().toLocaleString(LOC[E.l]) : ""; b.disabled = !leer(); };
    x.onkeydown = e => { if (e.key === "Enter" && !b.disabled) b.click(); };
    return pintar(...cab, el("label", { for:"campo" }, m ? T("Valor en {0}, sin decimales", T(MONEDA[r.pais])) : T("Ciudad")), x, m && el("div", { class:"ops" }, el("button", { class:"op", type:"button", "aria-pressed":String(!!r.precio && !r.precio.monto), on:() => { r.precio = { monto:null, moneda:MONEDA[r.pais] }; ir(1); } }, T("No recuerdo"))), el("div", { class:"pie" }, b));
  }
  if (p.tipo === "veces") {
    const v = r.veces || (r.veces = {}), ks = [["mi","Para mí"],["regalo","Para regalar"]].filter(k => r.compro === "ambas" || r.compro === k[0]);
    for (const k of ["mi","regalo"]) if (!ks.some(x => x[0] === k)) delete v[k]; else v[k] = v[k] || 1;
    return pintar(...cab, ...ks.map(([k, t]) => { const out = el("output", { "aria-live":"polite" }, String(v[k])), mv = d => { v[k] = Math.max(1, Math.min(30, v[k] + d)); out.textContent = v[k]; guardar(); };
      return el("div", { class:"pasos" }, el("strong", {}, T(t)), el("div", {}, el("button", { type:"button", "aria-label":T("Menos, ") + T(t), on:() => mv(-1) }, "−"), out, el("button", { type:"button", "aria-label":T("Más, ") + T(t), on:() => mv(1) }, "+"))); }),
      el("div", { class:"pie" }, seguir(() => ir(1))));
  }
  if (p.tipo === "md") {
    const v = { ...(r[p.id] || {}) }, bs = [], b = seguir(() => { r[p.id] = v; ir(1); }, "Continuar", !(v.mas && v.menos));
    const ic = k => `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${k === "mas" ? "M9 2V16M2 9H16" : "M2 9H16"}"/></svg>`;
    const bt = (k, x) => { const n = el("button", { type:"button", "aria-label":T(k === "mas" ? "Me importa más: " : "Me importa menos: ") + T(NECES[x]), "aria-pressed":String(v[k] === x), html:ic(k), on:() => { const o = k === "mas" ? "menos" : "mas"; v[k] = x; if (v[o] === x) delete v[o]; bs.forEach(([m, kk, xx]) => m.setAttribute("aria-pressed", String(v[kk] === xx))); b.disabled = !(v.mas && v.menos); } }); bs.push([n, k, x]); return n; };
    return pintar(...cab, el("table", { class:"md" }, el("thead", {}, el("tr", {}, el("th", { scope:"col" }, T("Más")), el("th", {}), el("th", { scope:"col" }, T("Menos")))), el("tbody", {}, ...p.p.map(x => el("tr", {}, el("td", {}, bt("mas", x)), el("th", { scope:"row" }, T(NECES[x])), el("td", {}, bt("menos", x)))))), el("div", { class:"pie" }, b));
  }
  enviar();
}
async function mandar(tabla, fila) {
  if (!conectada) { const k = "prueba_" + tabla, a = JSON.parse(localStorage.getItem(k) || "[]"); a.push(fila); localStorage.setItem(k, JSON.stringify(a)); return; }
  const x = await fetch(`${C.url}/rest/v1/${tabla}`, { method:"POST", headers:{ apikey:C.llave, "Content-Type":"application/json", Prefer:"return=minimal" }, body:JSON.stringify(fila), signal:AbortSignal.timeout(15000) });
  if (!x.ok && x.status !== 409) throw new Error(x.status); /* 409 = ya se había guardado */
}
async function enviar() {
  atras.hidden = true; pintar(el("h2", {}, T("Guardando tus respuestas…")));
  const r = E.r, esp = espacio(r); E.seg = E.seg || Math.round((Date.now() - E.t0) / 1000); guardar();
  try { await mandar("encuesta_respuestas", { id:E.id, version:C.version, canal, pais:r.pais, idioma:E.l, espacio:esp, segundos:E.seg, control_ok:r.control === "Casi nunca", respuestas:r, disenio:E.md }); }
  catch (_) { atras.hidden = false; return pintar(el("h2", {}, T("No pudimos guardar tus respuestas")), el("p", {}, T("Siguen en esta página. Revisa tu conexión y vuelve a intentarlo.")), seguir(enviar, "Intentar de nuevo")); }
  sessionStorage.removeItem(CL); perfil(esp);
}
function perfil(n) {
  const [t, d] = PERFIL[n].map(x => T(x)), url = location.origin + location.pathname + "?c=referido&l=" + E.l, txt = T("Mi perfil de perfume es \"{0}\". ¿Cuál es el tuyo?", t) + " " + url;
  const est = el("p", { role:"status" }), mail = el("input", { type:"email", id:"correo", autocomplete:"email", maxlength:"200", placeholder:T("nombre@correo.com") });
  const b = seguir(async () => {
    est.className = ""; const v = mail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { est.className = "error"; est.textContent = T("Revisa el correo: debe verse como nombre@correo.com."); mail.focus(); return; }
    b.disabled = true;
    try { await mandar("encuesta_contactos", { correo:v, idioma:E.l, autoriza:true }); est.textContent = T("Listo. Te enviaremos el informe cuando esté terminado."); mail.disabled = true; }
    catch (_) { b.disabled = false; est.className = "error"; est.textContent = T("No se guardó el correo. Inténtalo de nuevo."); }
  }, "Quiero el informe");
  const comp = el("button", { class:"btn", type:"button", on:async () => { try { if (navigator.share) await navigator.share({ text:txt }); else { await navigator.clipboard.writeText(txt); comp.textContent = T("Texto copiado"); } } catch (_) {} } }, T("Compartir mi perfil"));
  pintar(el("div", { class:"perfil" }, el("p", {}, T("Tu perfil de perfume:")), el("h1", {}, t), el("p", {}, d)), el("div", { class:"fila" }, comp),
    el("h2", {}, T("¿Quieres el informe con los resultados?")), el("p", { class:"ayuda" }, T("Deja tu correo solo si quieres recibir el informe Cómo se compra perfume en América. Se guarda aparte de tus respuestas.")),
    el("label", { for:"correo" }, T("Correo")), mail, est, b);
}
atras.onclick = () => ir(-1);
ver();
})();
