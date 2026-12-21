// Datos reales de Vivero Verdely (Facebook y fotos compartidas por el vivero)
export const BASE = import.meta.env.BASE_URL;
export const img = (p) => `${BASE}img/${p}`;

export const CONTACTO = {
  whatsapp: '50670643193',
  whatsappTxt: '7064 3193',
  telefono: '+50685418804',
  telefonoTxt: '8541 8804',
  correo: 'viveroverdely@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=100088634460607',
  reels: 'https://www.facebook.com/profile.php?id=100088634460607&sk=reels_tab',
  zona: 'Tres Ríos de Volcán, Buenos Aires de Puntarenas, Costa Rica',
};

export const wa = (t) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(t)}`;

export const CATS = [
  { k: 'citricos', n: 'Cítricos', c: '#f59e0b' },
  { k: 'tropicales', n: 'Tropicales', c: '#e2283a' },
  { k: 'aguacates', n: 'Aguacates', c: '#4e8a2e' },
  { k: 'exoticos', n: 'Exóticos', c: '#6b2348' },
  { k: 'otros', n: 'Especias y más', c: '#9a4f26' },
];

// id = nombre de la foto en public/img/arboles
export const ARBOLES = [
  { id: 16, n: 'Mamón chino', cat: 'tropicales', top: true, d: 'Nuestro árbol estrella. Frutos grandes, dulces y jugosos, de variedad seleccionada.', c: '#e2283a' },
  { id: 20, n: 'Carambola', cat: 'tropicales', top: true, d: 'Frutas en forma de estrella, ideales para jugos y para comer frescas.', c: '#f2b01e' },
  { id: 26, n: 'Manga Tommy', cat: 'tropicales', top: true, d: 'Variedad Tommy Atkins: fruta grande, de color intenso y pulpa firme.', c: '#f97316' },
  { id: 15, n: 'Manzana de agua', cat: 'tropicales', d: 'Árbol frondoso con fruta roja, jugosa y refrescante.', c: '#c2185b' },
  { id: 19, n: 'Nance amarillo', cat: 'tropicales', d: 'El nance de siempre, injertado para frutos más grandes y parejos.', c: '#eab308' },
  { id: 23, n: 'Marañón', cat: 'tropicales', d: 'Fruta y semilla en un solo árbol, muy resistente al calor.', c: '#ea580c' },
  { id: 25, n: 'Yuplón enano', cat: 'tropicales', d: 'Árbol de porte bajo, ideal para patios y espacios pequeños.', c: '#65a30d' },
  { id: 1, n: 'Aguacate Booth 7', cat: 'aguacates', top: true, d: 'Aguacate de cáscara verde y pulpa cremosa, muy productivo.', c: '#3f6212' },
  { id: 2, n: 'Aguacate Puerto Rico', cat: 'aguacates', d: 'Frutos grandes de cáscara lisa, muy apreciados en el país.', c: '#4d7c0f' },
  { id: 14, n: 'Limón mesino', cat: 'citricos', top: true, d: 'Un básico de cada casa tica. Produce pronto y se adapta a patios.', c: '#84cc16' },
  { id: 12, n: 'Limón criollo', cat: 'citricos', d: 'El limón ácido tradicional, perfecto para la cocina.', c: '#65a30d' },
  { id: 13, n: 'Limón Verdely', cat: 'citricos', d: 'Nuestra selección de la casa, de frutos grandes y jugosos.', c: '#16a34a' },
  { id: 22, n: 'Limón mandarina', cat: 'citricos', d: 'Aromático y de color naranja, ideal para refrescos.', c: '#f97316' },
  { id: 29, n: 'Limón dulce', cat: 'citricos', d: 'Suave y dulce, para comer directo del árbol.', c: '#facc15' },
  { id: 3, n: 'Naranja Punto Red', cat: 'citricos', d: 'Naranja de pulpa rojiza y sabor intenso.', c: '#dc2626' },
  { id: 4, n: 'Naranja Valencia', cat: 'citricos', d: 'La naranja de jugo por excelencia.', c: '#f97316' },
  { id: 5, n: 'Naranja Orlando Tangelo', cat: 'citricos', d: 'Cruce de mandarina y toronja, muy jugosa y fácil de pelar.', c: '#fb923c' },
  { id: 10, n: 'Naranja Malagueña', cat: 'citricos', d: 'Naranja tradicional, dulce y de buen tamaño.', c: '#f59e0b' },
  { id: 11, n: 'Naranja Washington', cat: 'citricos', d: 'Naranja de ombligo, sin semilla y muy dulce.', c: '#ea580c' },
  { id: 18, n: 'Mandarina King', cat: 'citricos', d: 'Mandarina grande, de cáscara verde y sabor muy dulce.', c: '#15803d' },
  { id: 21, n: 'Mandarina dulce', cat: 'citricos', d: 'Fácil de pelar, perfecta para los chiquitos.', c: '#f97316' },
  { id: 27, n: 'Mangostán', cat: 'exoticos', top: true, exo: true, d: 'La llamada reina de las frutas: pulpa blanca y sabor delicado.', c: '#6b2348' },
  { id: 28, n: 'Jabuticaba', cat: 'exoticos', exo: true, d: 'Sus frutas moradas nacen pegadas al tronco. Un exótico que sorprende.', c: '#4b2a5e' },
  { id: 17, n: 'Limón caviar', cat: 'exoticos', exo: true, d: 'Sus perlas cítricas se usan en alta cocina. Muy buscado.', c: '#365314' },
  { id: 9, n: 'Canela', cat: 'otros', d: 'Árbol de canela para cosechar tu propia especia.', c: '#9a4f26' },
  { id: 24, n: 'Flor de Jamaica', cat: 'otros', d: 'Planta de flor de Jamaica para refrescos e infusiones.', c: '#9f1239' },
].map((a) => ({ ...a, foto: img(`arboles/${a.id}.jpg`) }));

export const byId = (id) => ARBOLES.find((a) => a.id === +id);

export const RUTAS = [
  { k: 'gam', n: 'GAM', c: '#f7c531', d: 'Curridabat y Heredia', stops: [['Curridabat', -84.03, 9.92], ['Heredia', -84.12, 10.0]] },
  { k: 'caribe', n: 'Caribe', c: '#2f9e55', d: 'Guápiles, Guácimo, Siquirres y Limón centro', stops: [['Guápiles', -83.78, 10.21], ['Guácimo', -83.69, 10.21], ['Siquirres', -83.5, 10.1], ['Limón', -83.03, 9.99]] },
  { k: 'sur', n: 'Zona sur', c: '#e2283a', d: 'Buenos Aires, Palmar Norte, Río Claro, Ciudad Neily y Paso Canoas', stops: [['Buenos Aires', -83.33, 9.17], ['Palmar Norte', -83.46, 8.96], ['Río Claro', -83.06, 8.68], ['Ciudad Neily', -82.94, 8.65], ['Paso Canoas', -82.84, 8.53]] },
];

export const PZ = [
  { b: 'Zona Sur', t: 'Tres Ríos de Volcán, Buenos Aires de Puntarenas' },
  { b: 'Río Térraba', t: 'La cuenca más grande de Costa Rica riega la región' },
  { b: 'La Amistad', t: 'Montañas de Talamanca, Patrimonio de la Humanidad' },
  { b: 'Familia', t: 'Vivero familiar: producimos cada árbol nosotros mismos' },
];

export const FINCA = Array.from({ length: 14 }, (_, i) => img(`finca/finca-${String(i + 1).padStart(2, '0')}.jpg`));
export const HERO = img('finca/finca-04.jpg');
export const LOGO = img('logo-round.png');

export const FAQ = [
  ['¿Cómo encargo mis árboles?', 'Los pedidos se toman por WhatsApp al 7064 3193. Nos dices qué árboles quieres y en qué ruta te queda mejor.'],
  ['¿Hay que dar adelanto?', 'Sí, un pequeño adelanto por cada árbol para apartar tu pedido (lo ves en cada árbol y en el resumen del pedido). El resto se paga el día de la entrega.'],
  ['¿A dónde entregan?', 'Rutas mensuales al GAM (Curridabat y Heredia), al Caribe (Guápiles, Guácimo, Siquirres y Limón centro) y a la zona sur. Pregúntanos por otras zonas, o retira en el vivero.'],
  ['¿Por qué un árbol injertado?', 'Conserva la variedad del árbol madre: mismo tamaño y sabor de fruta. Además suele producir antes que un árbol de semilla.'],
  ['¿También venden fruta?', 'En temporada vendemos mamón chino por cajas de 10 kg, por encargo.'],
];
