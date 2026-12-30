// El mueble en 3D que arma la persona. 1 unidad = 1 metro. Solo dibuja cuando algo cambia.
(() => {
const THREE = window.THREE;

const ALTO_PLACARD = 2.4;
const sinAnimar = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Materiales ----------

function veta(base, tono) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  for (let i = 0; i < 150; i++) {
    g.strokeStyle = tono; g.globalAlpha = .05 + azar() * .2; g.lineWidth = .5 + azar() * 2.2;
    const x = azar() * 256; const d = (azar() - .5) * 14;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + d, 170, x - d, 340, x + d * .4, 512); g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

const liso = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .6, ...extra });
const madera = (a, b) => new THREE.MeshStandardMaterial({ map: veta(a, b), roughness: .65 });
const COLOR = {
  roble: madera('#c69a68', '#7b4f27'),
  nogal: madera('#70503a', '#2f1d12'),
  blanco: liso('#f4f2ee'),
  gris: liso('#8d8f90'),
  negro: liso('#2a2a2b'),
};
const M = {
  mesada: liso('#e9e5de', { roughness: .4 }),
  hueco: liso('#1c1a18'),
  acero: liso('#b9bec2', { roughness: .3, metalness: .6 }),
  vidrio: liso('#121315', { roughness: .15 }),
  pared: liso('#f8f4ed', { roughness: .95 }),
  piso: liso('#dfd2bf', { roughness: .9 }),
  ropa: ['#3f5566', '#a8563f', '#d8cdbd', '#5e6b52', '#26282b', '#b98d55'].map((c) => liso(c, { roughness: .9 })),
};

function caja(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  return m;
}

// ---------- Módulos: origen en el centro del ancho, contra la pared, frente hacia +z ----------

// Cuerpo del módulo: los costados del color del mueble, el frente oscuro para que se marquen las juntas.
const cuerpo = (w, h, d, mat, x, y, z) => caja(w, h, d, [mat, mat, mat, mat, M.hueco, M.hueco], x, y, z);

function bajoMesada(w, tipo, mat) {
  const g = new THREE.Group();
  g.add(caja(w, .1, .5, M.hueco, 0, .05, .27), cuerpo(w, .76, .56, mat, 0, .48, .29));
  g.add(caja(w, .04, .63, M.mesada, 0, .88, .315));
  const cortes = tipo === 'cajones' ? [[.1, .3], [.41, .2], [.62, .17]] : tipo === 'horno' ? [[.1, .1]] : null;
  if (cortes) cortes.forEach(([y, h]) => g.add(caja(w - .008, h - .008, .02, mat, 0, y + h / 2, .58)));
  else [-1, 1].forEach((s) => g.add(caja(w / 2 - .008, .69, .02, mat, s * w / 4, .45, .58)));
  if (tipo === 'horno') {
    g.add(caja(Math.min(w - .02, .58), .58, .03, M.vidrio, 0, .5, .58), caja(.42, .018, .03, M.acero, 0, .72, .62));
    g.add(caja(.54, .012, .46, M.vidrio, 0, .907, .31));
  }
  if (tipo === 'bacha') g.add(caja(.46, .012, .38, M.acero, 0, .903, .33), caja(.38, .014, .3, M.hueco, 0, .905, .33), caja(.025, .28, .025, M.acero, 0, 1.03, .09), caja(.025, .025, .17, M.acero, 0, 1.16, .16));
  return g;
}

function alacena(w, mat) {
  const g = new THREE.Group();
  g.add(cuerpo(w, .74, .32, mat, 0, 1.8, .16));
  [-1, 1].forEach((s) => g.add(caja(w / 2 - .008, .74, .02, mat, s * w / 4, 1.8, .33)));
  return g;
}

function campana(w) {
  const g = new THREE.Group();
  g.add(caja(Math.min(w, .6), .06, .46, M.acero, 0, 1.6, .23), caja(.24, .55, .24, M.acero, 0, 1.9, .14));
  return g;
}

function torre(w, mat) {
  const g = new THREE.Group();
  g.add(caja(w, .1, .5, M.hueco, 0, .05, .27), cuerpo(w, 2.06, .56, mat, 0, 1.13, .29));
  g.add(caja(w - .008, .52, .02, mat, 0, .37, .58), caja(w - .008, .52, .02, mat, 0, 1.9, .58));
  g.add(caja(w - .02, .56, .03, M.vidrio, 0, .92, .58), caja(w - .02, .4, .03, M.vidrio, 0, 1.42, .58), caja(.42, .018, .03, M.acero, 0, 1.14, .62));
  return g;
}

function interior(w, tipo, mat, alto = ALTO_PLACARD) {
  const g = new THREE.Group(); const e = .02; const f = .56; const z = f / 2;
  g.add(caja(w, alto, .012, mat, 0, alto / 2, .006), caja(w, .08, f, mat, 0, .04, z), caja(w, e, f, mat, 0, alto - e / 2, z));
  [-1, 1].forEach((s) => g.add(caja(e, alto, f, mat, s * (w / 2 - e / 2), alto / 2, z)));
  const estante = (y) => g.add(caja(w - .04, e, f - .03, mat, 0, y, z));
  const perchas = (y, largo) => {
    g.add(caja(w - .04, .025, .025, M.acero, 0, y, .28));
    const n = Math.floor((w - .16) / .065);
    for (let i = 0; i < n; i++) {
      const l = largo * (.8 + ((i * 37) % 20) / 100);
      g.add(caja(.03, l, .4, M.ropa[(i * 5 + 1) % M.ropa.length], -w / 2 + .1 + i * .065, y - .05 - l / 2, .28));
    }
  };
  estante(alto - .4);
  if (tipo === 'colgado') perchas(alto - .5, 1.1);
  if (tipo === 'cajones') {
    for (let i = 0; i < 4; i++) g.add(caja(w - .05, .2, .5, mat, 0, .2 + i * .215, .28), caja(.16, .015, .02, M.hueco, 0, .27 + i * .215, .54));
    estante(1); perchas(alto - .5, .62);
  }
  if (tipo === 'estantes') for (let i = 1; i < 5; i++) {
    estante(.08 + i * .385);
    for (let k = 0; k < 2; k++) g.add(caja(w * .32, .1 + ((i + k) % 3) * .04, .3, M.ropa[(i * 2 + k * 3) % 6], (k ? 1 : -1) * w * .22, .14 + (i - 1) * .385 + .02, .3));
  }
  if (tipo === 'zapatos') {
    for (let i = 0; i < 5; i++) {
      estante(.3 + i * .2);
      const n = Math.max(2, Math.floor(w / .26));
      for (let k = 0; k < n; k++) g.add(caja(.17, .08, .27, M.ropa[(i + k * 2) % 6], -w / 2 + (k + .5) * (w / n), .15 + i * .2, .32));
    }
    perchas(alto - .5, .6);
  }
  return g;
}

// ---------- Escena ----------

window.crearEscena = function crearEscena(caja3d, cotas) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  caja3d.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 80);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cbc6c0', 2.1));
  const sol = new THREE.DirectionalLight('#fffaf4', 1.9);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02;
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 });
  scene.add(sol, sol.target);

  let mueble = new THREE.Group();
  let piezas = [];
  let puertas = [];
  let marcas = [];
  let propios = []; // materiales creados para este mueble
  let foco = new THREE.Vector3(1.5, 1, .5);
  let radio = 2.5;
  let giro = .5; let giroMeta = .5;
  let abierto = 0; let abiertoMeta = 0;
  let inicio = 0;
  let pedido = 0;

  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(dibujar); };

  function vaciar() {
    scene.remove(mueble);
    mueble.traverse((o) => { if (o.isMesh) o.geometry.dispose(); });
    propios.forEach((m) => m.dispose()); propios = [];
    mueble = new THREE.Group(); piezas = []; puertas = []; marcas = [];
    scene.add(mueble);
  }

  // Pone un módulo en una pared: 'fondo' (de izquierda a derecha), 'izq' o 'der' (hacia el frente).
  function poner(g, pared, a, ancho) {
    if (pared === 'fondo') g.position.set(a, 0, 0);
    if (pared === 'izq') { g.position.set(0, 0, a); g.rotation.y = Math.PI / 2; }
    if (pared === 'der') { g.position.set(ancho, 0, a); g.rotation.y = -Math.PI / 2; }
    mueble.add(g); piezas.push(g);
  }

  const tramos = (desde, hasta, ideal) => {
    const n = Math.max(1, Math.round((hasta - desde) / ideal)); const w = (hasta - desde) / n;
    return Array.from({ length: n }, (_, i) => ({ x: desde + w * (i + .5), w }));
  };

  function armarCocina(s) {
    const abajo = COLOR[s.abajo]; const arriba = COLOR[s.arriba];
    const { ancho, lado } = s;
    const conLado = s.forma !== 'recta';
    const conTorre = s.torre && s.forma !== 'u';
    const fin = conTorre ? ancho - .6 : ancho;
    const fondo = tramos(0, fin, .7);
    const bacha = conLado ? Math.floor(fondo.length / 2) : Math.min(1, fondo.length - 1);
    const horno = conLado ? -1 : Math.max(fondo.length - 2, bacha + 1);
    fondo.forEach((t, i) => {
      poner(bajoMesada(t.w, i === bacha ? 'bacha' : i === horno ? 'horno' : i % 2 ? 'puertas' : 'cajones', abajo), 'fondo', t.x, ancho);
      if (s.alacenas) poner(i === horno ? campana(t.w) : alacena(t.w, arriba), 'fondo', t.x, ancho);
    });
    if (conTorre) poner(torre(.6, abajo), 'fondo', ancho - .3, ancho);
    if (conLado) {
      const l = tramos(.63, Math.max(lado, 1.3), .7); const h = Math.floor((l.length - 1) / 2);
      l.forEach((t, i) => {
        poner(bajoMesada(t.w, i === h ? 'horno' : i % 2 ? 'cajones' : 'puertas', abajo), 'izq', t.x, ancho);
        if (s.alacenas) poner(i === h ? campana(t.w) : alacena(t.w, arriba), 'izq', t.x, ancho);
      });
      if (s.forma === 'u') l.forEach((t, i) => poner(bajoMesada(t.w, i % 2 ? 'puertas' : 'cajones', abajo), 'der', t.x, ancho));
    }
    return conLado ? lado : .63;
  }

  function armarPlacard(s) {
    const adentro = COLOR[s.arriba]; const frente = COLOR[s.abajo];
    const { ancho } = s;
    const orden = s.guarda.length ? s.guarda : ['estantes'];
    tramos(0, ancho, .85).forEach((t, i) => poner(interior(t.w, orden[i % orden.length], adentro), 'fondo', t.x, ancho));
    if (s.puertas === 'corredizas') {
      const n = ancho > 2.6 ? 3 : 2; const w = ancho / n + .03;
      mueble.add(caja(ancho, .05, .14, M.acero, ancho / 2, ALTO_PLACARD - .02, .63), caja(ancho, .025, .14, M.acero, ancho / 2, .012, .63));
      for (let i = 0; i < n; i++) {
        const g = new THREE.Group(); const x0 = (ancho / n) * (i + .5); const z = i % 2 ? .67 : .6;
        g.add(caja(w, ALTO_PLACARD - .06, .022, frente, 0, ALTO_PLACARD / 2, 0));
        [-1, 1].forEach((k) => g.add(caja(.022, ALTO_PLACARD - .06, .034, M.acero, k * (w / 2 - .011), ALTO_PLACARD / 2, 0)));
        mueble.add(g);
        g.position.set(x0, 0, z);
        // "Ver por dentro": las hojas se vuelven transparentes, así se ve todo el interior.
        const mats = [frente, M.acero].map((m) => { const c = m.clone(); propios.push(c); return c; });
        g.children.forEach((m, k) => { m.material = mats[k ? 1 : 0]; });
        puertas.push((p) => {
          mats.forEach((m, k) => { m.transparent = p > 0; m.opacity = 1 - p * (k ? .55 : .9); m.depthWrite = p < .5; });
          g.children.forEach((m) => { m.castShadow = p < .5; });
        });
      }
    } else if (s.puertas === 'abrir') {
      tramos(0, ancho, .48).forEach((t, i) => {
        const g = new THREE.Group(); const s2 = i % 2 ? 1 : -1;
        g.add(caja(t.w - .008, ALTO_PLACARD - .1, .022, frente, -s2 * t.w / 2, ALTO_PLACARD / 2 + .04, 0));
        g.add(caja(.014, .3, .03, M.acero, -s2 * (t.w - .06), 1.1, .025));
        g.position.set(t.x + s2 * t.w / 2, 0, .6);
        mueble.add(g);
        puertas.push((p) => { g.rotation.y = s2 * p * 1.75; });
      });
    }
    return .65;
  }

  function armarVestidor(s) {
    const mat = COLOR[s.arriba]; const { ancho, lado } = s;
    const orden = s.guarda.length ? s.guarda : ['estantes'];
    let k = 0;
    const conLado = s.forma !== 'recta';
    const desde = conLado ? .58 : 0; const hasta = s.forma === 'u' ? ancho - .58 : ancho;
    tramos(desde, hasta, .85).forEach((t) => poner(interior(t.w, orden[k++ % orden.length], mat), 'fondo', t.x, ancho));
    if (conLado) tramos(0, Math.max(lado, 1.2), .85).forEach((t) => poner(interior(t.w, orden[k++ % orden.length], mat), 'izq', t.x, ancho));
    if (s.forma === 'u') tramos(0, Math.max(lado, 1.2), .85).forEach((t) => poner(interior(t.w, orden[k++ % orden.length], mat), 'der', t.x, ancho));
    return conLado ? lado : .58;
  }

  let ultimaForma = '';
  function mostrar(s) {
    vaciar();
    const fondo = s.tipo === 'cocina' ? armarCocina(s) : s.tipo === 'placard' ? armarPlacard(s) : armarVestidor(s);
    const { ancho } = s; const p = Math.max(fondo, .7);
    // Habitación: piso, pared del fondo y pared izquierda
    mueble.add(caja(ancho + 1, .04, p + .7, M.piso, ancho / 2 + (s.forma === 'recta' || s.tipo === 'placard' ? 0 : .45), -.02, (p + .7) / 2 - .05));
    mueble.add(caja(ancho + (s.forma === 'recta' || s.tipo === 'placard' ? 1 : .95), 2.6, .05, M.pared, ancho / 2 + (s.forma === 'recta' || s.tipo === 'placard' ? 0 : .47), 1.3, -.03));
    if (s.forma !== 'recta' && s.tipo !== 'placard') mueble.add(caja(.05, 2.6, p + .7, M.pared, -.03, 1.3, (p + .7) / 2));

    foco.set(ancho / 2, 1.12, p * .42);
    radio = Math.hypot(ancho / 2 + .45, 1.45, p / 2 + .45);
    sol.position.set(ancho / 2 + 3, 6.5, p + 5); sol.target.position.copy(foco);
    marcas = [[cotas.ancho, s.forma === 'recta' ? new THREE.Vector3(ancho / 2, 0, p + .3) : new THREE.Vector3(ancho / 2, 2.6, 0), ancho]];
    const verLado = s.tipo !== 'placard' && s.forma !== 'recta';
    if (verLado) marcas.push([cotas.lado, new THREE.Vector3(0, 2.6, p * .62), s.lado]);
    cotas.lado.hidden = !verLado;
    marcas.forEach(([el, , v]) => { el.textContent = `${v.toFixed(1).replace('.', ',')} m`; });

    abiertoMeta = s.abierto ? 1 : 0;
    const clave = `${s.tipo}-${s.forma}`;
    if (clave !== ultimaForma) {
      giroMeta = s.tipo === 'placard' ? .32 : s.forma === 'u' ? .12 : s.forma === 'recta' ? .38 : .5;
      if (!ultimaForma) giro = giroMeta;
      inicio = sinAnimar ? -1e6 : performance.now();
      ultimaForma = clave;
    }
    pedir();
  }

  function dibujar(ahora) {
    pedido = 0;
    let sigue = false;
    const suave = (v, meta) => { if (sinAnimar || Math.abs(meta - v) < .002) return meta; sigue = true; return v + (meta - v) * .14; };
    giro = suave(giro, giroMeta);
    abierto = suave(abierto, abiertoMeta);
    puertas.forEach((f) => f(abierto));
    piezas.forEach((g, i) => {
      const t = Math.max(0, Math.min(1, (ahora - inicio - i * 45) / 420));
      if (t < 1) sigue = true;
      const e = 1 - (1 - t) ** 3;
      g.visible = t > 0; g.position.y = (1 - e) * .5;
    });
    const { width: w, height: h } = tam;
    if (w && h) {
      const alto = .4; // cuánto mira desde arriba
      const v = THREE.MathUtils.degToRad(cam.fov / 2);
      const d = radio / Math.sin(Math.min(v, Math.atan(Math.tan(v) * (w / h)))) * .92;
      cam.position.set(foco.x + Math.sin(giro) * Math.cos(alto) * d, foco.y + Math.sin(alto) * d, foco.z + Math.cos(giro) * Math.cos(alto) * d);
      cam.lookAt(foco); cam.updateMatrixWorld();
      marcas.forEach(([el, pos]) => {
        const q = pos.clone().project(cam);
        el.style.transform = `translate(-50%, -50%) translate(${((q.x + 1) / 2) * w}px, ${Math.max(((1 - q.y) / 2) * h, 16)}px)`;
      });
      renderer.render(scene, cam);
    }
    if (sigue) pedir();
  }

  let tam = { width: 0, height: 0 };
  new ResizeObserver(([e]) => {
    tam = e.contentRect;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(tam.width, tam.height, false);
    cam.aspect = tam.width / Math.max(1, tam.height); cam.updateProjectionMatrix();
    pedir();
  }).observe(caja3d);

  // Girar arrastrando
  let x0 = null; let g0 = 0;
  const lienzo = renderer.domElement;
  lienzo.addEventListener('pointerdown', (e) => { x0 = e.clientX; g0 = giroMeta; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    giroMeta = Math.max(-.7, Math.min(1.15, g0 - (e.clientX - x0) * .006)); pedir();
  });
  ['pointerup', 'pointercancel'].forEach((n) => lienzo.addEventListener(n, () => { x0 = null; }));

  return { mostrar, girar(d) { giroMeta = Math.max(-.7, Math.min(1.15, giroMeta + d)); pedir(); } };
};
})();
