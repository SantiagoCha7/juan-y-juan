const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const metros = (v) => `${v.toFixed(1).replace('.', ',')} m`;

if (CONFIG.pixel) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
  s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', CONFIG.pixel);
  fbq('track', 'PageView');
}

// ---------- Lo que va eligiendo la persona ----------

const PROYECTOS = {
  cocina: { t: 'Cocina', tipo: 'cocina', foto: 't-cocina-l' },
  placard: { t: 'Placard', tipo: 'placard', foto: 't-placard-grande' },
  vestidor: { t: 'Vestidor', tipo: 'vestidor', foto: 't-vestidor-cedro' },
  combo: { t: 'Cocina y placares', tipo: 'cocina' },
  otro: { t: 'Otro mueble completo', tipo: 'placard' },
  modulo: { t: 'Un módulo suelto', tipo: 'placard' },
  arreglo: { t: 'Un arreglo', tipo: null },
};
const MEDIDAS = { cocina: [1.8, 5, 3.2], placard: [1, 4.5, 2.6], vestidor: [1.6, 4.5, 2.8] };
const FORMAS = [
  ['recta', 'Recta', '<path d="M4 7h32v7H4z"/>'],
  ['l', 'En L', '<path d="M4 5h32v7H11v20H4z"/>'],
  ['u', 'En U', '<path d="M4 5h32v27h-7V12H11v20H4z"/>'],
];
const PUERTAS = [['corredizas', 'Corredizas'], ['abrir', 'De abrir'], ['sin', 'Sin puertas']];
const GUARDA = [['colgado', 'Ropa colgada'], ['cajones', 'Cajones'], ['estantes', 'Estantes'], ['zapatos', 'Zapatos']];
const color = (id) => CONFIG.colores.find((c) => c.id === id).t;

const inicial = Object.hasOwn(CONFIG.titulos, params.get('p')) ? params.get('p') : 'cocina';
function titular(k) {
  const o = k === 'cocina' ? 'a' : 'o';
  $('#titulo').textContent = CONFIG.titulos[k];
  $('.bajada').textContent = `L${o} ves antes de firmar. Pagás la mitad al firmar y la otra mitad cuando está colocad${o}.`;
}
titular(inicial);

const e = {
  proyecto: null, forma: inicial === 'placard' ? 'recta' : 'l', ancho: MEDIDAS[inicial][2], lado: 2.2,
  alacenas: true, torre: true, puertas: 'corredizas', guarda: ['colgado', 'cajones', 'estantes'],
  abajo: 'nogal', arriba: 'blanco', zona: null, plazo: null, mueble: '', nombre: '', localidad: '', foto: null, abierto: false,
};
// Estos dos no se arman en 3D: la persona los cuenta con sus palabras.
const seCuenta = () => ['otro', 'modulo'].includes(e.proyecto);
const tipo = () => PROYECTOS[e.proyecto || inicial].tipo || 'cocina';

let escena = null;
const pintar = () => {
  const esPlacard = tipo() === 'placard' && !seCuenta() && e.puertas !== 'sin';
  $('#abrir').hidden = !esPlacard;
  $('#abrir').setAttribute('aria-pressed', e.abierto);
  $('#abrir').textContent = e.abierto ? 'Cerrar puertas' : 'Ver por dentro';
  const s = { ...e, tipo: tipo(), forma: tipo() === 'placard' ? 'recta' : e.forma };
  if (seCuenta()) Object.assign(s, { puertas: 'sin', guarda: ['estantes'], ancho: 1.8 });
  escena?.mostrar(s);
};

// El 3D se carga aparte para que el formulario aparezca enseguida.
const cargar = (src) => new Promise((ok, mal) => {
  const s = document.createElement('script');
  s.src = src; s.onload = ok; s.onerror = () => mal(new Error(src));
  document.head.append(s);
});
cargar('lib/three.min.js').then(() => cargar('escena.js')).then(() => {
  escena = window.crearEscena($('#escena'), { ancho: $('#cota-ancho'), lado: $('#cota-lado') });
  pintar();
}).catch((err) => {
  // Sin 3D (celular viejo o WebGL apagado) queda una foto y el formulario funciona igual.
  console.warn('Sin 3D:', err);
  $('#escena').classList.add('sin-3d');
});
$('#gira-izq').addEventListener('click', () => escena?.girar(-.35));
$('#gira-der').addEventListener('click', () => escena?.girar(.35));
$('#abrir').addEventListener('click', () => { e.abierto = !e.abierto; pintar(); });

// ---------- Pasos ----------

const opcion = (name, val, txt, sel, extra = '', tipoInput = 'radio') =>
  `<label><input type="${tipoInput}" name="${name}" value="${val}" ${sel ? 'checked' : ''}><span>${extra}${txt}</span></label>`;
const rango = (name, txt, [min, max], val) =>
  `<label class="rango"><span>${txt} <output>${metros(val)}</output></span><input type="range" name="${name}" min="${min}" max="${max}" step="0.1" value="${val}"></label>`;
const muestras = (name, txt) => `<fieldset><legend>${txt}</legend><div class="muestras">${CONFIG.colores.map((c) =>
  `<label><input type="radio" name="${name}" value="${c.id}" ${e[name] === c.id ? 'checked' : ''}><i style="--c:${c.muestra}"></i><span>${c.t}</span></label>`).join('')}</div></fieldset>`;
const grupo = (txt, clase, html) => `<fieldset><legend>${txt}</legend><div class="${clase}">${html}</div></fieldset>`;

const PASOS = {
  proyecto: {
    titulo: '¿Qué querés hacer?', toque: true,
    html: () => `<div class="fotos-op">${['cocina', 'placard', 'vestidor'].map((k) => opcion('proyecto', k, PROYECTOS[k].t, e.proyecto === k, `<img src="img/${PROYECTOS[k].foto}.jpg" alt="" width="160" height="160">`)).join('')}</div>
      <div class="opciones">${['combo', 'otro', 'modulo', 'arreglo'].map((k) => opcion('proyecto', k, PROYECTOS[k].t, e.proyecto === k)).join('')}</div>`,
  },
  medidas: {
    titulo: '¿Cómo es el lugar?',
    html: () => {
      const t = tipo(); const conForma = t !== 'placard';
      return `${conForma ? grupo('Forma', 'trio', FORMAS.map(([v, n, d]) => opcion('forma', v, n, e.forma === v, `<svg viewBox="0 0 40 36" aria-hidden="true">${d}</svg>`)).join('')) : ''}
        ${rango('ancho', conForma ? 'Pared principal' : 'Ancho de la pared', MEDIDAS[t], e.ancho)}
        ${conForma ? `<div data-lado ${e.forma === 'recta' ? 'hidden' : ''}>${rango('lado', 'Pared del costado', [1.3, 4], e.lado)}</div>` : ''}
        ${t === 'cocina' ? `<div class="chips">${opcion('alacenas', 1, 'Alacenas arriba', e.alacenas, '', 'checkbox')}<div data-torre ${e.forma === 'u' ? 'hidden' : ''}>${opcion('torre', 1, 'Torre de horno', e.torre, '', 'checkbox')}</div></div>` : ''}
        ${t === 'placard' ? grupo('Puertas', 'trio', PUERTAS.map(([v, n]) => opcion('puertas', v, n, e.puertas === v)).join('')) : ''}
        <p class="chico">A ojo está bien. Las medidas finas las toma Juan en tu casa.</p>`;
    },
  },
  colores: {
    titulo: () => (tipo() === 'cocina' ? '¿Qué colores te gustan?' : '¿Qué vas a guardar?'),
    html: () => {
      const t = tipo();
      return `${t === 'cocina' ? '' : grupo('Podés marcar varios', 'chips', GUARDA.map(([v, n]) => opcion('guarda', v, n, e.guarda.includes(v), '', 'checkbox')).join(''))}
        ${t === 'cocina' ? muestras('abajo', 'Muebles de abajo') + (e.alacenas ? muestras('arriba', 'Alacenas') : '') : ''}
        ${t === 'placard' ? (e.puertas === 'sin' ? '' : muestras('abajo', 'Puertas')) + muestras('arriba', 'Interior') : ''}
        ${t === 'vestidor' ? muestras('arriba', 'Color') : ''}
        <p class="chico">Son colores de referencia. Las terminaciones las elegís con Juan.</p>`;
    },
  },
  mueble: {
    titulo: () => (e.proyecto === 'modulo' ? '¿Qué módulo necesitás?' : '¿Qué mueble es?'),
    html: () => `<label class="campo"><span>Contalo en pocas palabras</span><input name="mueble" maxlength="90" value="" placeholder="Ej: ${e.proyecto === 'modulo' ? 'bajo mesada de 80 cm' : 'rack para el living de 2 metros'}"></label>`,
    falta: () => (e.mueble.trim().length < 3 ? 'Contanos qué necesitás.' : ''),
  },
  zona: { titulo: '¿Dónde es?', toque: true, html: () => `<div class="opciones dos">${CONFIG.zonas.map((z) => opcion('zona', z.t, z.t, e.zona === z.t)).join('')}</div>${e.proyecto === 'modulo' ? '<p class="chico">Los módulos sueltos dependen de la zona. Juan te confirma por WhatsApp si llega a la tuya.</p>' : ''}` },
  plazo: { titulo: '¿Para cuándo lo necesitás?', toque: true, html: () => `<div class="opciones">${CONFIG.plazos.map((p) => opcion('plazo', p, p, e.plazo === p)).join('')}</div>` },
  datos: {
    titulo: '¿Quién le escribe a Juan?',
    html: () => `<label class="campo"><span>Tu nombre</span><input name="nombre" autocomplete="given-name" maxlength="60"></label>
      <label class="campo"><span>Barrio o localidad</span><input name="localidad" autocomplete="address-level2" maxlength="60" placeholder="Ej: Quilmes"></label>
      <p class="chico">Se abre WhatsApp con el mensaje ya escrito. Solo tenés que enviarlo.</p>`,
    falta: () => (e.nombre.trim().length < 2 ? 'Escribí tu nombre.' : e.localidad.trim().length < 2 ? 'Escribí tu barrio o localidad.' : ''),
  },
};
const orden = () => ['proyecto', ...(seCuenta() ? ['mueble'] : ['medidas', 'colores']), 'zona', 'plazo', 'datos'];

const form = $('#form');
let n = 0;
let turno = 0;

function subir() {
  // En el celu, al avanzar se vuelve a ver el mueble y las opciones juntos.
  const celu = matchMedia('(max-width: 900px)').matches;
  const y = (celu ? $('#escena') : $('#formulario')).getBoundingClientRect().top;
  if (y < 0 || (celu && n > 0)) scrollTo({ top: scrollY + y - 8 });
}

function mostrarBloque(id) {
  ['bloque-form', 'bloque-listo', 'bloque-no'].forEach((b) => { $(`#${b}`).hidden = b !== id; });
}

function irA(i, enfocar = true) {
  turno += 1; n = i;
  const lista = orden(); const id = lista[n]; const p = PASOS[id];
  const titulo = typeof p.titulo === 'function' ? p.titulo() : p.titulo;
  $('#paso').innerHTML = `<p class="preg" tabindex="-1">${titulo}</p>${p.html()}`;
  ['mueble', 'nombre', 'localidad'].forEach((k) => { if (form.elements[k]) form.elements[k].value = e[k]; });
  $('#paso-n').textContent = `Paso ${n + 1} de ${lista.length}`;
  $('#barra').style.transform = `scaleX(${(n + 1) / lista.length})`;
  $('#atras').hidden = n === 0;
  $('#enviar').textContent = id === 'datos' ? 'Seguir por WhatsApp' : 'Seguir';
  $('#enviar').classList.toggle('btn-wa', id === 'datos');
  $('#enviar').hidden = !!p.toque && !e[id];
  $('#error').textContent = '';
  if (enfocar) { subir(); $('#paso .preg').focus({ preventScroll: true }); }
}

function noPasa(titulo, texto) {
  $('#no-titulo').textContent = titulo; $('#no-texto').textContent = texto;
  mostrarBloque('bloque-no'); $('#no-titulo').focus({ preventScroll: true });
}

function avanzar() {
  const id = orden()[n]; const p = PASOS[id];
  if (p.toque && !e[id]) { $('#error').textContent = 'Elegí una opción para seguir.'; return; }
  const falta = p.falta?.();
  if (falta) { $('#error').textContent = falta; form.elements[falta.includes('nombre') ? 'nombre' : falta.includes('barrio') ? 'localidad' : 'mueble'].focus(); return; }
  if (id === 'proyecto' && e.proyecto === 'arreglo') return noPasa('No hacemos arreglos.', 'Trabajamos con muebles nuevos a medida. Si más adelante vas a hacer una cocina, un placard o un vestidor, volvé y lo vemos.');
  if (id === 'zona' && CONFIG.zonas.find((z) => z.t === e.zona).no) return noPasa('Por ahora no llegamos a tu zona.', 'Trabajamos en La Plata, CABA, Zona Sur, Zona Norte, Ezeiza y Cañuelas. Si el mueble es para alguno de esos lugares, cambiá la respuesta y seguimos.');
  if (id === 'datos') return terminar();
  irA(n + 1);
}

form.addEventListener('input', (ev) => {
  const { name, value, type, checked } = ev.target;
  if (name === 'ancho' || name === 'lado') {
    e[name] = Number(value);
    ev.target.closest('.rango').querySelector('output').textContent = metros(e[name]);
  } else if (name === 'guarda') {
    e.guarda = GUARDA.map(([v]) => v).filter((v) => (v === value ? checked : e.guarda.includes(v)));
    if (tipo() === 'placard') e.abierto = true;
  } else if (type === 'checkbox') e[name] = checked;
  else if (name === 'proyecto') {
    const antes = tipo(); e.proyecto = value;
    if (tipo() !== antes) { e.ancho = MEDIDAS[tipo()][2]; e.forma = tipo() === 'placard' ? 'recta' : 'l'; e.abierto = false; }
    if (CONFIG.titulos[value]) titular(value);
  } else e[name] = value;
  if (name === 'forma') {
    $('[data-lado]').hidden = value === 'recta';
    if ($('[data-torre]')) $('[data-torre]').hidden = value === 'u';
  }
  if (name === 'arriba' && tipo() === 'placard') e.abierto = true;
  if (name === 'abajo' && tipo() === 'placard') e.abierto = false;
  $('#error').textContent = '';
  $('#enviar').hidden = false;
  if (!['nombre', 'localidad', 'mueble', 'zona', 'plazo'].includes(name)) pintar();
});
// Con el dedo o el mouse, un toque elige y avanza. Con el teclado solo elige.
form.addEventListener('click', (ev) => {
  if (ev.target.type !== 'radio' || ev.detail === 0 || !PASOS[orden()[n]].toque) return;
  const t = turno;
  setTimeout(() => { if (t === turno) avanzar(); }, 260);
});
form.addEventListener('submit', (ev) => { ev.preventDefault(); avanzar(); });
$('#atras').addEventListener('click', () => irA(n - 1));
document.querySelectorAll('[data-reiniciar]').forEach((b) => b.addEventListener('click', () => { mostrarBloque('bloque-form'); irA(b.closest('#bloque-listo') ? 0 : n); }));

// ---------- Mensaje de WhatsApp ----------

function detalle() {
  if (seCuenta()) return [`${e.proyecto === 'modulo' ? 'Módulo suelto' : 'Mueble'}: ${e.mueble.trim()}`];
  const t = tipo(); const l = [];
  const forma = t === 'placard' ? '' : ` ${FORMAS.find(([v]) => v === e.forma)[1].replace(/^./, (x) => x.toLowerCase())}`;
  l.push(`${PROYECTOS[e.proyecto].tipo === 'cocina' ? 'Cocina' : PROYECTOS[e.proyecto].t}${forma}, ${metros(e.ancho)}${t !== 'placard' && e.forma !== 'recta' ? ` x ${metros(e.lado)}` : ''} aprox.`);
  if (t === 'cocina') {
    const torre = e.torre && e.forma !== 'u';
    l.push(`${e.alacenas ? 'Con alacenas' : 'Sin alacenas'}${torre ? `${e.alacenas ? ' y' : ', con'} torre de horno` : ''}`);
    l.push(`Abajo: ${color(e.abajo)}${e.alacenas ? `. Alacenas: ${color(e.arriba)}` : ''}`);
    if (e.proyecto === 'combo') l.push('También quiero placares');
  } else {
    if (t === 'placard') l.push(e.puertas === 'sin' ? 'Sin puertas' : `Puertas ${e.puertas === 'abrir' ? 'de abrir' : 'corredizas'}: ${color(e.abajo)}`);
    if (e.guarda.length) l.push(`Para guardar: ${GUARDA.filter(([v]) => e.guarda.includes(v)).map(([, x]) => x.toLowerCase()).join(', ')}`);
    l.push(`${t === 'placard' ? 'Interior' : 'Color'}: ${color(e.arriba)}`);
  }
  return l;
}

let medido = false;
function terminar() {
  const anuncio = params.get('utm_content');
  const mensaje = [
    `Hola Juan, soy ${e.nombre.trim()}, de ${e.localidad.trim()}. Armé esto en tu página y quiero el presupuesto:`, '',
    ...detalle(),
    `Zona: ${e.zona}`,
    `Para cuándo: ${e.plazo}`,
    ...(e.foto ? [`Me gustó esta foto: ${e.foto.t}`] : []),
    ...(anuncio ? ['', `(Anuncio: ${anuncio.slice(0, 40)})`] : []),
  ].join('\n');
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  if (window.fbq && !medido) { fbq('track', 'Lead'); medido = true; }
  $('#resumen').textContent = mensaje;
  $('#wa').href = url;
  mostrarBloque('bloque-listo'); subir(); $('#listo-titulo').focus({ preventScroll: true });
  // Con ?prueba en el link no se abre WhatsApp: sirve para revisar la página.
  if (!params.has('prueba')) setTimeout(() => { location.href = url; }, 300);
}

irA(0, false);

// ---------- Antes y después ----------

const comp = $('#comparador');
comp.querySelector('input').addEventListener('input', (ev) => comp.style.setProperty('--p', `${ev.target.value}%`));

// ---------- Trabajos: filtro, visor y "quiero algo así" ----------

const FILTROS = [['todos', 'Todos'], ['cocina', 'Cocinas'], ['placard', 'Placares'], ['interior', 'Interiores']];
let filtro = 'todos'; let todos = false; let enVisor = 0;
const visibles = () => CONFIG.trabajos.filter((t) => filtro === 'todos' || t.tipo === filtro);
$('#filtros').innerHTML = FILTROS.map(([v, t]) => `<button type="button" data-f="${v}" aria-pressed="${v === filtro}">${t}</button>`).join('');

// Reparte las fotos enteras en filas del mismo ancho, sin recortarlas ni dejar huecos.
const celuGaleria = matchMedia('(max-width: 900px)');
function filas(fotos) {
  const ideal = celuGaleria.matches ? 1.7 : 4;
  const mejor = [{ costo: 0, cortes: [] }];
  for (let fin = 1; fin <= fotos.length; fin += 1) {
    let suma = 0;
    for (let ini = fin - 1; ini >= 0; ini -= 1) {
      suma += fotos[ini].r;
      const costo = mejor[ini].costo + Math.log(suma / ideal) ** 2;
      if (!mejor[fin] || costo < mejor[fin].costo) mejor[fin] = { costo, cortes: [...mejor[ini].cortes, [ini, fin, suma]] };
    }
  }
  return mejor[fotos.length].cortes.flatMap(([ini, fin, suma]) => fotos.slice(ini, fin).map((t) =>
    `width:calc((100% - ${fin - ini - 1} * var(--g) - .5px) * ${(t.r / suma).toFixed(5)});aspect-ratio:${t.r}`));
}

function galeria() {
  const lista = visibles(); const tope = todos ? lista.length : 8;
  const fotos = lista.slice(0, tope); const medidas = filas(fotos);
  $('#galeria').innerHTML = fotos.map((t, i) => `<li style="${medidas[i]}"><button type="button" data-i="${i}"><img src="img/${t.f}.jpg" alt="${t.t}" loading="lazy"></button></li>`).join('');
  $('#ver-mas').hidden = lista.length <= tope;
}
celuGaleria.addEventListener('change', galeria);
$('#filtros').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  filtro = b.dataset.f; todos = false;
  $('#filtros').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  galeria();
});
$('#ver-mas').addEventListener('click', () => { todos = true; galeria(); $('#galeria').children[8]?.firstChild.focus({ preventScroll: true }); });

const visor = $('#visor');
function ver(i) {
  const l = visibles(); enVisor = (i + l.length) % l.length; const t = l[enVisor];
  visor.querySelector('img').src = `img/${t.f}.jpg`; visor.querySelector('img').alt = t.t;
  visor.querySelector('p').textContent = t.t;
  if (!visor.open) visor.showModal();
}
$('#galeria').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) ver(Number(b.dataset.i)); });
$('.v-ant').addEventListener('click', () => ver(enVisor - 1));
$('.v-sig').addEventListener('click', () => ver(enVisor + 1));
$('.v-cer').addEventListener('click', () => visor.close());
visor.addEventListener('click', (ev) => { if (ev.target === visor) visor.close(); });
visor.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowLeft') ver(enVisor - 1); if (ev.key === 'ArrowRight') ver(enVisor + 1); });

function fotoElegida() {
  $('#elegida').hidden = !e.foto;
  if (!e.foto) return;
  $('#elegida img').src = `img/${e.foto.f}.jpg`; $('#elegida span').textContent = `Te gustó: ${e.foto.t}`;
}
$('#quiero').addEventListener('click', () => {
  e.foto = visibles()[enVisor];
  // Si ya venía armando algo del mismo tipo, no se pierde.
  const sirve = { cocina: ['cocina', 'combo'], placard: ['placard'], interior: ['placard', 'vestidor'] }[e.foto.tipo];
  const nuevo = e.foto.tipo === 'cocina' ? 'cocina' : e.proyecto === 'vestidor' && e.foto.tipo === 'interior' ? 'vestidor' : 'placard';
  if (!sirve.includes(e.proyecto)) { e.ancho = MEDIDAS[nuevo][2]; e.forma = nuevo === 'placard' ? 'recta' : 'l'; e.proyecto = nuevo; }
  e.abierto = e.foto.tipo === 'interior';
  titular(nuevo); visor.close(); fotoElegida(); mostrarBloque('bloque-form'); pintar(); irA(1, false);
  (matchMedia('(max-width: 900px)').matches ? $('#escena') : $('#armador')).scrollIntoView();
  $('#paso .preg').focus({ preventScroll: true });
});
$('#quitar-foto').addEventListener('click', () => { e.foto = null; fotoElegida(); });
galeria();

// ---------- Revisar otro presupuesto ----------

$('#lista-comparar').innerHTML = CONFIG.comparar.map((c, i) => `<li><label><input type="checkbox" value="${i}"><span><b>${c.q}</b><small>${c.porque}</small></span></label></li>`).join('');
function resultado() {
  const marcados = [...document.querySelectorAll('#lista-comparar input:checked')].map((x) => Number(x.value));
  const faltan = CONFIG.comparar.filter((_, i) => !marcados.includes(i));
  $('#resultado').innerHTML = !faltan.length
    ? '<p><b>Tiene lo importante.</b> Ahora sí podés comparar el precio con el nuestro.</p>'
    : `<p><b>${faltan.length === 1 ? 'Te falta preguntar esto' : `Te falta preguntar ${faltan.length} cosas`}</b></p><ul>${faltan.map((f) => `<li>${f.pedir}</li>`).join('')}</ul><button type="button" class="btn btn-borde" id="copiar">Copiar las preguntas</button>`;
}
$('#lista-comparar').addEventListener('change', resultado);
$('#resultado').addEventListener('click', async (ev) => {
  if (ev.target.id !== 'copiar') return;
  const texto = [...document.querySelectorAll('#resultado li')].map((l) => l.textContent).join('\n');
  try { await navigator.clipboard.writeText(texto); ev.target.textContent = 'Copiadas'; } catch { ev.target.textContent = 'No se pudo copiar'; }
});
resultado();

// ---------- Zona ----------

const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
$('#locs').innerHTML = CONFIG.llega.map((l) => `<option value="${l}">`).join('');
const textoZona = $('#loc-res').textContent;
$('#loc').addEventListener('input', (ev) => {
  const v = plano(ev.target.value); const res = $('#loc-res');
  const si = CONFIG.llega.find((l) => plano(l) === v); const no = CONFIG.noLlega.find((l) => plano(l) === v);
  res.className = si ? 'si' : no ? 'no' : '';
  res.textContent = si ? `Sí, trabajamos en ${si}.` : no ? `Por ahora no llegamos a ${no}.` : v.length > 3 ? 'No la tenemos en la lista. Armá tu mueble y consultale a Juan.' : textoZona;
});

// ---------- Botón fijo del celular ----------

let paso = false; let cierre = false;
const mira = new IntersectionObserver((vs) => {
  vs.forEach((v) => { if (v.target.id === 'formulario') paso = !v.isIntersecting && v.boundingClientRect.top < 0; else cierre = v.isIntersecting; });
  $('#fijo').hidden = !paso || cierre;
});
mira.observe($('#formulario')); mira.observe($('.cierre'));
