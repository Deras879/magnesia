import type { Producto } from './tipos'

/** Con variantes no se escriben existencias: las del producto se suman en `index.ts`. */
export type Ficha =
  | (Omit<Producto, 'opcion' | 'variantes'> & { opcion?: undefined; variantes?: undefined })
  | (Omit<Producto, 'existencias'> & Required<Pick<Producto, 'opcion' | 'variantes'>>)

/**
 * Marcas, productos y precios inventados. El orden es el del catálogo.
 * Cada producto necesita su dibujo en `dibujos.tsx`: si falta, no compila.
 */
export const fichas = [
  {
    id: 'disco-olimpico-goma',
    nombre: 'Disco olímpico de goma',
    categoria: 'discos',
    marca: 'Tarugo',
    precio: 8900,
    descripcion:
      'Goma maciza con el centro de acero. Todos miden lo mismo de diámetro, así que la barra queda a la misma altura con 5 kg que con 25. Se vende por unidad.',
    pesoKg: 20,
    medidas: '45 cm de diámetro, agujero de 50 mm',
    opcion: 'Peso',
    variantes: [
      { id: '5kg', nombre: '5 kg', precio: 3400, pesoKg: 5, existencias: 18 },
      { id: '10kg', nombre: '10 kg', precio: 4900, pesoKg: 10, existencias: 14 },
      { id: '15kg', nombre: '15 kg', precio: 6900, pesoKg: 15, existencias: 0 },
      { id: '20kg', nombre: '20 kg', existencias: 10 },
      { id: '25kg', nombre: '25 kg', precio: 10900, pesoKg: 25, existencias: 4 },
    ],
  },
  {
    id: 'disco-hierro-fundido',
    nombre: 'Disco de hierro fundido',
    categoria: 'discos',
    marca: 'Pedernal',
    precio: 2900,
    descripcion:
      'Hierro pintado con tres ranuras para agarrarlo. Es más fino que uno de goma y cabe más peso en la barra, pero no está hecho para soltarlo contra el suelo.',
    pesoKg: 10,
    medidas: '32 cm de diámetro, agujero de 50 mm',
    opcion: 'Peso',
    variantes: [
      { id: '2.5kg', nombre: '2.5 kg', precio: 900, pesoKg: 2.5, medidas: '18 cm de diámetro, agujero de 50 mm', existencias: 30 },
      { id: '5kg', nombre: '5 kg', precio: 1600, pesoKg: 5, medidas: '24 cm de diámetro, agujero de 50 mm', existencias: 22 },
      { id: '10kg', nombre: '10 kg', existencias: 16 },
      { id: '20kg', nombre: '20 kg', precio: 5400, pesoKg: 20, medidas: '45 cm de diámetro, agujero de 50 mm', existencias: 8 },
    ],
  },
  {
    id: 'disco-tecnico',
    nombre: 'Disco técnico',
    categoria: 'discos',
    marca: 'Tarugo',
    precio: 2600,
    descripcion:
      'Plástico hueco con el diámetro de un disco grande. Sirve para practicar arrancada y cargada con la barra a su altura, sin apenas peso.',
    pesoKg: 2.5,
    medidas: '45 cm de diámetro, agujero de 50 mm',
    opcion: 'Peso',
    variantes: [
      { id: '2.5kg', nombre: '2.5 kg', existencias: 12 },
      { id: '5kg', nombre: '5 kg', precio: 3200, pesoKg: 5, existencias: 9 },
    ],
  },
  {
    id: 'juego-discos-fraccionados',
    nombre: 'Juego de discos fraccionados',
    categoria: 'discos',
    marca: 'Tarugo',
    precio: 4500,
    descripcion:
      'Cuatro pares de 0.25, 0.5, 0.75 y 1 kg. Para subir medio kilo cuando el siguiente disco normal es demasiado.',
    pesoKg: 5,
    medidas: 'Entre 8 y 16 cm de diámetro, agujero de 50 mm',
    existencias: 11,
  },
  {
    id: 'barra-olimpica-20',
    nombre: 'Barra olímpica de 20 kg',
    categoria: 'barras',
    marca: 'Malacate',
    precio: 24900,
    descripcion:
      'Acero cromado, moleteado medio y rodamientos en las mangas para que los discos giren sin arrastrar las muñecas.',
    pesoKg: 20,
    medidas: '220 cm de largo, agarre de 28 mm',
    existencias: 6,
  },
  {
    id: 'barra-olimpica-15',
    nombre: 'Barra olímpica de 15 kg',
    categoria: 'barras',
    marca: 'Malacate',
    precio: 22900,
    descripcion:
      'Más corta y más fina que la de 20 kg. El agarre de 25 mm se cierra mejor con manos pequeñas, y usa los mismos discos.',
    pesoKg: 15,
    medidas: '201 cm de largo, agarre de 25 mm',
    existencias: 5,
  },
  {
    id: 'barra-hexagonal',
    nombre: 'Barra hexagonal',
    categoria: 'barras',
    marca: 'Pedernal',
    precio: 18900,
    descripcion:
      'Te metes dentro y levantas con las manos a los lados. Tiene dos alturas de agarre: dale la vuelta para usar la baja.',
    pesoKg: 25,
    medidas: '142 × 63 cm, agarre de 30 mm',
    existencias: 0,
  },
  {
    id: 'barra-z',
    nombre: 'Barra Z',
    categoria: 'barras',
    marca: 'Malacate',
    precio: 7900,
    descripcion:
      'El agarre en zigzag deja las muñecas a medio girar en el curl y en el press francés. Lleva discos de agujero olímpico.',
    pesoKg: 8,
    medidas: '120 cm de largo, agarre de 28 mm',
    existencias: 9,
  },
  {
    id: 'mancuerna-hexagonal',
    nombre: 'Mancuerna hexagonal',
    categoria: 'mancuernas',
    marca: 'Tarugo',
    precio: 3400,
    descripcion:
      'Cabezas de goma con seis lados, para que no ruede al dejarla en el suelo. Mango cromado con moleteado. Se vende por unidad.',
    pesoKg: 10,
    medidas: '27 × 11 × 10 cm',
    opcion: 'Peso',
    variantes: [
      { id: '5kg', nombre: '5 kg', precio: 1900, pesoKg: 5, medidas: '21 × 9 × 8 cm', existencias: 20 },
      { id: '10kg', nombre: '10 kg', existencias: 16 },
      { id: '15kg', nombre: '15 kg', precio: 4900, pesoKg: 15, medidas: '30 × 13 × 12 cm', existencias: 8 },
      { id: '20kg', nombre: '20 kg', precio: 6400, pesoKg: 20, medidas: '33 × 15 × 13 cm', existencias: 3 },
    ],
  },
  {
    id: 'mancuerna-ajustable',
    nombre: 'Mancuerna ajustable',
    categoria: 'mancuernas',
    marca: 'Malacate',
    precio: 19900,
    descripcion:
      'De 4 a 24 kg en saltos de 2. Giras el mando sobre la base y al levantarla se queda con los discos que marcaste. Se vende por unidad.',
    pesoKg: 24,
    medidas: '42 × 20 × 23 cm con la base',
    existencias: 7,
  },
  {
    id: 'par-mancuernas-vinilo',
    nombre: 'Par de mancuernas de vinilo',
    categoria: 'mancuernas',
    marca: 'Pedernal',
    precio: 1400,
    descripcion:
      'Dos mancuernas pequeñas de hierro forradas de vinilo, que no resbala con el sudor. El peso indicado es el de cada una.',
    pesoKg: 2,
    piezas: 2,
    medidas: '16 × 7 × 7 cm cada una',
    opcion: 'Peso',
    variantes: [
      { id: '1kg', nombre: '1 kg', precio: 900, pesoKg: 1, medidas: '13 × 5 × 5 cm cada una', existencias: 25 },
      { id: '2kg', nombre: '2 kg', existencias: 25 },
      { id: '3kg', nombre: '3 kg', precio: 1900, pesoKg: 3, medidas: '18 × 8 × 8 cm cada una', existencias: 12 },
    ],
  },
  {
    id: 'mancuerna-carga',
    nombre: 'Mancuerna de carga olímpica',
    categoria: 'mancuernas',
    marca: 'Malacate',
    precio: 6900,
    descripcion:
      'Un mango corto con mangas de 50 mm para ponerle los mismos discos que a la barra. No incluye discos ni cierres.',
    pesoKg: 5,
    medidas: '50 cm de largo, agarre de 28 mm',
    existencias: 10,
  },
  {
    id: 'pesa-rusa-hierro',
    nombre: 'Pesa rusa de hierro',
    categoria: 'pesas-rusas',
    marca: 'Pedernal',
    precio: 5900,
    descripcion:
      'Fundida en una sola pieza, sin soldadura en el asa. El acabado mate agarra bien la magnesia. Crece de tamaño con el peso.',
    pesoKg: 16,
    medidas: '20 × 17 × 28 cm, asa de 33 mm',
    opcion: 'Peso',
    variantes: [
      { id: '8kg', nombre: '8 kg', precio: 3400, pesoKg: 8, medidas: '16 × 13 × 22 cm, asa de 30 mm', existencias: 15 },
      { id: '12kg', nombre: '12 kg', precio: 4600, pesoKg: 12, medidas: '18 × 15 × 25 cm, asa de 33 mm', existencias: 13 },
      { id: '16kg', nombre: '16 kg', existencias: 9 },
      { id: '24kg', nombre: '24 kg', precio: 8400, pesoKg: 24, medidas: '23 × 19 × 31 cm, asa de 35 mm', existencias: 2 },
    ],
  },
  {
    id: 'pesa-rusa-competicion',
    nombre: 'Pesa rusa de competición',
    categoria: 'pesas-rusas',
    marca: 'Tarugo',
    precio: 9900,
    descripcion:
      'Acero hueco del mismo tamaño en todos los pesos. Cambias de 16 a 24 kg y sigue apoyando en el mismo punto del antebrazo.',
    pesoKg: 16,
    medidas: '21 × 21 × 28 cm, asa de 33 mm',
    opcion: 'Peso',
    variantes: [
      { id: '16kg', nombre: '16 kg', existencias: 6 },
      { id: '20kg', nombre: '20 kg', precio: 11900, pesoKg: 20, existencias: 0 },
      { id: '24kg', nombre: '24 kg', precio: 13900, pesoKg: 24, existencias: 4 },
    ],
  },
  {
    id: 'pesa-rusa-ajustable',
    nombre: 'Pesa rusa ajustable',
    categoria: 'pesas-rusas',
    marca: 'Malacate',
    precio: 15900,
    descripcion:
      'Una carcasa con discos dentro, de 8 a 20 kg en saltos de 4. Se abre con el cierre lateral, sin herramientas.',
    pesoKg: 20,
    medidas: '22 × 20 × 30 cm, asa de 35 mm',
    existencias: 0,
  },
  {
    id: 'pesa-rusa-base-goma',
    nombre: 'Pesa rusa con base de goma',
    categoria: 'pesas-rusas',
    marca: 'Pedernal',
    precio: 3900,
    descripcion:
      'Hierro con un aro de goma en la base, para dejarla en un suelo de casa sin marcarlo ni despertar al de abajo.',
    pesoKg: 8,
    medidas: '17 × 14 × 23 cm, asa de 30 mm',
    opcion: 'Peso',
    variantes: [
      { id: '4kg', nombre: '4 kg', precio: 2500, pesoKg: 4, medidas: '14 × 11 × 19 cm, asa de 28 mm', existencias: 14 },
      { id: '8kg', nombre: '8 kg', existencias: 12 },
    ],
  },
  {
    id: 'banco-plano',
    nombre: 'Banco plano',
    categoria: 'bancos',
    marca: 'Malacate',
    precio: 13900,
    descripcion:
      'No tiene piezas móviles, así que no baila. Aguanta 300 kg entre persona y barra.',
    pesoKg: 17,
    medidas: '120 × 30 × 43 cm',
    existencias: 8,
  },
  {
    id: 'banco-regulable',
    nombre: 'Banco regulable',
    categoria: 'bancos',
    marca: 'Malacate',
    precio: 25900,
    descripcion:
      'Siete posiciones de respaldo, de plano a casi vertical, y tres de asiento. Tiene ruedas en un extremo para apartarlo.',
    pesoKg: 32,
    medidas: '132 × 62 × 45 cm en plano',
    existencias: 4,
  },
  {
    id: 'banco-declinado',
    nombre: 'Banco declinado',
    categoria: 'bancos',
    marca: 'Pedernal',
    precio: 11900,
    descripcion:
      'Con rodillos para sujetar las piernas. Para abdominales y press declinado, con cuatro inclinaciones.',
    pesoKg: 15,
    medidas: '125 × 55 × 72 cm',
    existencias: 5,
  },
  {
    id: 'banco-plegable',
    nombre: 'Banco plegable',
    categoria: 'bancos',
    marca: 'Tarugo',
    precio: 8900,
    descripcion:
      'Las patas se cruzan y se cierran. Plegado mide 14 cm de grueso y cabe detrás de una puerta. Aguanta 180 kg.',
    pesoKg: 10,
    medidas: '110 × 28 × 44 cm abierto',
    existencias: 13,
  },
  {
    id: 'bloque-magnesia',
    nombre: 'Bloques de magnesia',
    categoria: 'accesorios',
    marca: 'Tarugo',
    precio: 1200,
    descripcion:
      'Ocho pastillas de carbonato de magnesio prensado. Seca el sudor de las manos y la barra deja de resbalar. Con una capa fina basta.',
    pesoKg: 0.45,
    medidas: '13 × 10 × 5 cm la caja',
    existencias: 40,
  },
  {
    id: 'cinturon-levantamiento',
    nombre: 'Cinturón de levantamiento',
    categoria: 'accesorios',
    marca: 'Pedernal',
    precio: 5900,
    descripcion:
      'Cuero de 10 mm con hebilla de una púa y el mismo ancho en toda la vuelta. Mide tu cintura a la altura del ombligo para elegir talla.',
    pesoKg: 1.3,
    medidas: '10 cm de ancho, para cinturas de 75 a 90 cm',
    opcion: 'Talla',
    variantes: [
      { id: 's', nombre: 'S', medidas: '10 cm de ancho, para cinturas de 65 a 80 cm', pesoKg: 1.2, existencias: 6 },
      { id: 'm', nombre: 'M', existencias: 9 },
      { id: 'l', nombre: 'L', medidas: '10 cm de ancho, para cinturas de 85 a 100 cm', pesoKg: 1.4, existencias: 7 },
      { id: 'xl', nombre: 'XL', precio: 6400, medidas: '10 cm de ancho, para cinturas de 95 a 115 cm', pesoKg: 1.6, existencias: 0 },
    ],
  },
  {
    id: 'comba-cable',
    nombre: 'Comba de cable',
    categoria: 'accesorios',
    marca: 'Malacate',
    precio: 1900,
    descripcion:
      'Cable de acero forrado y mangos con rodamiento. Se acorta con un tornillo: písala por el centro y ajústala para que llegue a las axilas.',
    pesoKg: 0.2,
    medidas: '300 cm de largo, cable de 2.5 mm',
    existencias: 24,
  },
  {
    id: 'cierres-barra',
    nombre: 'Par de cierres de barra',
    categoria: 'accesorios',
    marca: 'Tarugo',
    precio: 2400,
    descripcion:
      'Abrazaderas con palanca para mangas de 50 mm. Se ponen y se quitan con una mano y los discos no se corren.',
    pesoKg: 0.4,
    medidas: '10 × 8 × 4 cm cada uno',
    existencias: 19,
  },
] as const satisfies readonly Ficha[]

export type ProductoId = (typeof fichas)[number]['id']
