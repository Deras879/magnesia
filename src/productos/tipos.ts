export type CategoriaId =
  | 'discos'
  | 'barras'
  | 'mancuernas'
  | 'pesas-rusas'
  | 'bancos'
  | 'accesorios'

export type Categoria = {
  id: CategoriaId
  nombre: string
  descripcion: string
}

export type Variante = {
  /** Único dentro del producto. */
  id: string
  nombre: string
  existencias: number
  /** Lo que no se indique se toma del producto. El precio va en céntimos de dólar. */
  precio?: number
  pesoKg?: number
  medidas?: string
}

export type Producto = {
  /** Identificador para la URL: minúsculas, números y guiones. */
  id: string
  nombre: string
  categoria: CategoriaId
  marca: string
  /** En céntimos de dólar. Con variantes, el de las que no fijan el suyo. */
  precio: number
  descripcion: string
  pesoKg: number
  /** Cuántas piezas van en una unidad, si `pesoKg` es el de cada una y no el de todas. */
  piezas?: number
  medidas: string
  /** Con variantes, la suma de todas. */
  existencias: number
  /** Qué se elige: «Peso», «Talla»… Solo existe si hay variantes. */
  opcion?: string
  variantes?: readonly Variante[]
}

/** Lo que se compra de verdad: el producto con los datos de la variante ya aplicados. */
export type Articulo = {
  producto: Producto
  variante?: Variante
  precio: number
  existencias: number
  pesoKg: number
  medidas: string
}
