// Lo que se cambia seguido en la landing de Juan: WhatsApp, píxel, títulos, zonas y fotos.
const CONFIG = {
  whatsapp: '5492215961001',

  // ID del píxel de Meta de Juan. Vacío = no se carga ni se mide nada.
  pixel: '',

  // Título según el anuncio: ?p=placard o ?p=vestidor en el link. Sin nada, cocina.
  titulos: {
    cocina: 'Armá tu cocina a medida y pedile el presupuesto a Juan',
    placard: 'Armá tu placard a medida y pedile el presupuesto a Juan',
    vestidor: 'Armá tu vestidor a medida y pedile el presupuesto a Juan',
  },

  colores: [
    { id: 'roble', t: 'Roble', muestra: '#c69a68' },
    { id: 'nogal', t: 'Nogal', muestra: '#70503a' },
    { id: 'blanco', t: 'Blanco', muestra: '#f4f2ee' },
    { id: 'gris', t: 'Gris', muestra: '#8d8f90' },
    { id: 'negro', t: 'Negro', muestra: '#2a2a2b' },
  ],

  // `no: true` = no pasa a WhatsApp.
  zonas: [
    { t: 'La Plata' }, { t: 'CABA' }, { t: 'Zona Sur' }, { t: 'Zona Norte' }, { t: 'Ezeiza o Cañuelas' }, { t: 'Otra zona', no: true },
  ],
  plazos: ['Lo antes posible', 'En 2 o 3 meses', 'Más adelante', 'Todavía no sé'],

  // Buscador de zona. Lo que no está en ninguna de las dos listas dice "consultá".
  llega: ['La Plata', 'CABA', 'Capital Federal', 'Avellaneda', 'Quilmes', 'Lanús', 'Banfield', 'Temperley', 'Vicente López', 'San Isidro', 'Villa Ballester', 'Pilar', 'Ezeiza', 'Cañuelas'],
  noLlega: ['Brandsen', 'Magdalena', 'Punta Indio', 'Bavio', 'San Vicente', 'Hudson'],

  // Fotos de trabajos: archivo en img/ (sin .jpg), tipo y nombre que le llega a Juan si la eligen.
  // r = ancho dividido alto de la foto. Las tres últimas están sacadas muy de cerca.
  trabajos: [
    { f: 't-placard-grande', tipo: 'placard', t: 'Placard oscuro de pared a pared', r: 1.000 },
    { f: 't-cocina-l', tipo: 'cocina', t: 'Cocina en L con alacenas símil madera', r: 1.777 },
    { f: 't-vestidor-cedro', tipo: 'interior', t: 'Interior en cedro con cajoneras', r: 0.750 },
    { f: 't-placard-espejo', tipo: 'placard', t: 'Placard con puerta de espejo', r: 0.750 },
    { f: 't-placard-cubos', tipo: 'placard', t: 'Placard corredizo con cubos y cajones', r: 0.750 },
    { f: 't-cocina-wengue', tipo: 'cocina', t: 'Cocina wengue con mesada clara', r: 1.333 },
    { f: 't-vestidor-blanco', tipo: 'interior', t: 'Interior blanco con barral rebatible', r: 1.000 },
    { f: 't-placard-cedro', tipo: 'placard', t: 'Placard corredizo en cedro', r: 1.333 },
    { f: 't-cocina-blanca', tipo: 'cocina', t: 'Cocina clara con mesada oscura', r: 1.777 },
    { f: 't-cocina-cedro', tipo: 'cocina', t: 'Cocina en cedro con horno', r: 1.000 },
    { f: 't-placard-tres', tipo: 'placard', t: 'Placard de tres hojas', r: 0.762 },
    { f: 't-cocina-mesada', tipo: 'cocina', t: 'Bajo mesada blanco con mesada de madera', r: 1.777 },
    { f: 't-vestidor-claro', tipo: 'interior', t: 'Mueble de dormitorio con cajonera', r: 1.333 },
    { f: 't-placard-blanco', tipo: 'placard', t: 'Placard blanco angosto', r: 0.592 },
    { f: 't-cocina-torre', tipo: 'cocina', t: 'Torre de horno gris', r: 0.625 },
    { f: 't-placard-interior', tipo: 'interior', t: 'Interior blanco con cubos', r: 0.750 },
    { f: 't-cocina-alacenas', tipo: 'cocina', t: 'Alacenas grises hasta la pared', r: 2.091 },
  ],

  // Prueba para comparar otro presupuesto.
  comparar: [
    { q: '¿Dice la marca de los herrajes?', pedir: '¿Qué marca de bisagras y correderas lleva?', porque: 'Es lo que abrís y cerrás todos los días.' },
    { q: '¿Dice qué placa va abajo de la bacha?', pedir: '¿Qué placa va abajo de la bacha?', porque: 'Es donde más humedad hay.' },
    { q: '¿Incluye la colocación?', pedir: '¿La colocación está incluida y quién la hace?', porque: 'Si no, es otro gasto y otro responsable.' },
    { q: '¿Tiene fecha de entrega por escrito?', pedir: '¿Qué fecha de entrega me ponés por escrito?', porque: 'Sin fecha escrita no hay qué reclamar.' },
    { q: '¿Dejás una parte para pagar al final?', pedir: '¿Cuánto pago recién cuando está colocado?', porque: 'Es tu respaldo hasta verlo terminado.' },
  ],
};
