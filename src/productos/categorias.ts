import type { Categoria } from './tipos'

export const categorias: readonly Categoria[] = [
  { id: 'discos', nombre: 'Discos', descripcion: 'De goma, de hierro y fraccionados.' },
  { id: 'barras', nombre: 'Barras', descripcion: 'Olímpicas, hexagonal y Z.' },
  { id: 'mancuernas', nombre: 'Mancuernas', descripcion: 'Fijas y ajustables.' },
  { id: 'pesas-rusas', nombre: 'Pesas rusas', descripcion: 'De hierro y de competición.' },
  { id: 'bancos', nombre: 'Bancos', descripcion: 'Planos, regulables y declinados.' },
  { id: 'accesorios', nombre: 'Accesorios', descripcion: 'Magnesia, cinturones, combas y cierres.' },
]
