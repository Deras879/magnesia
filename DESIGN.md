# Identidad de Magnesia

La tienda es una barra que se carga. Cada categoría es un disco de color, cada unidad que añades al carrito es un disco más en la barra de la cabecera, y una página sin contenido enseña la barra vacía. En la cabecera caben cinco discos: si hay más unidades, cada producto conserva al menos uno mientras haya sitio, en el orden del carrito, y la cifra dice cuántas son. Es la única imagen repetida de la marca; lo demás la acompaña sin competir.

Los valores están en `src/estilos/base.css` (CSS) y `src/estilos/movimiento.ts` (movimiento). Úsalos por su nombre en vez de copiar el número.

## Color

| Nombre | Valor | Uso |
|---|---|---|
| `--magnesia` | `#eef2f1` | fondo de la página |
| `--tiza` | `#fbfcfb` | cabecera, pie, campos y texto sobre color oscuro |
| `--goma` | `#16332f` | texto, contornos y botón principal; también una banda entera |
| `--goma-suave` | `#4a625e` | texto secundario |
| `--linea` | `#7d918d` | contorno de los campos |
| `--amarillo` | `#f6c21c` | la entrada de la portada, la página activa y el paso del ratón |
| `--error` | `#b3221f` | lo que no se ha podido hacer |

Cada categoría tiene su color, `--cat-<id>`: discos rojo, barras azul, mancuernas verde, pesas rusas verde muy oscuro, bancos gris claro y accesorios rosa. Se usa en el fondo de sus imágenes y en su disco. Fuera de ahí no decores con ellos: si aparece el rojo, son discos.

Sobre rojo, azul, verde y goma va texto `--tiza`. Sobre amarillo, gris y rosa, `--goma`. No hay modo oscuro ni degradados suaves; el volumen se hace con dos tonos planos.

## Letra

- **Anybody** (`--titular`), muy negra y ensanchada, como las letras fundidas de un disco. Solo para títulos (`h1`, `h2`), precios y los nombres sobre los discos. Peso 900 y anchura 125 % en títulos, 800 en precios.
- **Familjen Grotesk** (`--texto`) para todo lo demás. Peso 450 en texto y 650 en controles.

Tamaños: `--t-portada`, `--t-titulo` (el `h1` de una página), `--t-apartado` (`h2`), `--t-dato` (precios), `--t-base` y `--t-menor`. Nada por debajo de `--t-menor`, 15 px. Un `h1` por página, en minúsculas salvo la primera letra, sin antetítulo encima y sin resaltar una palabra suelta.

## Espacio y forma

- Tres distancias: `--e1` (8 px) entre cosas que van juntas, `--e2` (24 px) entre piezas y `--e3` (56 a 104 px) entre apartados.
- La clase `contenido` centra y pone los márgenes. Todo se alinea a la izquierda con ese borde.
- Las bandas de color van de lado a lado, con una línea `--goma` de 2 px. Como mucho dos bandas por página.
- Esquinas: 10 px en controles (`--r-control`), 18 px en imágenes (`--r-imagen`). Sin sombras difusas.
- Una tarjeta de producto no lleva caja alrededor: la imagen ya es el bloque.
- Se comprueba a 375, 768 y 1280 px, y no se rompe a 320.

## Movimiento

Las cosas corren por la barra: entran de lado, frenan y topan.

| Momento | Qué pasa | Valor |
|---|---|---|
| Llegar a la portada | los seis discos entran por la derecha, de dentro afuera | `DISCO`, 70 ms entre uno y otro |
| Llegar a otra página | el contenido sube 14 px, visible desde el primer fotograma | 0,36 s, `ASIENTA` |
| Cambiar el título sin cambiar de página | solo el título sube 14 px | 0,36 s, `ASIENTA` |
| Filtrar, buscar u ordenar | lo que sale se desvanece y lo que queda se desliza a su sitio | 0,14 s y 0,28 s, `ASIENTA` |
| Quedarse sin resultados | cuando ya no están las tarjetas, el aviso sube 14 px | 0,28 s tras 0,16 s, `ASIENTA` |
| Marcar una categoría | su disco corre por la manga hasta el tope | 0,32 s, `ASIENTA` |
| Abrir los filtros en móvil | el panel se despliega y empuja la lista | 0,28 s, `ASIENTA` |
| Página sin contenido | la barra vacía entra por la izquierda | 0,5 s, `ASIENTA` |
| Cambiar de página | la marca amarilla se desliza hasta el enlace activo | `DISCO` |
| Añadir al carrito | un disco del color de su categoría entra en la barra de la cabecera, cambia la cifra y el botón confirma 1,2 s | `DISCO` |
| Guardar | el corazón se llena de abajo arriba | 0,28 s |
| No se puede | sacudida corta y una frase que dice por qué | `SACUDIDA` |
| Llegar a una ficha | el dibujo entra por la derecha sobre su color, que no se mueve | 0,5 s, `ASIENTA` |
| Cambiar de variante | en la ficha, la marca corre por la barra hasta la elegida; el precio, el peso y las medidas nuevos suben a su sitio | `DISCO` y 0,26 s |
| Llegar al carrito | los discos, uno por unidad, corren por la barra hasta el tope | `DISCO`, 50 ms entre uno y otro |
| Quitar del carrito | la línea sale por la derecha y sus discos dejan la barra y la de la cabecera, donde los demás corren hacia el tope; «Deshacer» ocupa su sitio y lo de abajo sube | 0,18 s y 0,28 s, `ASIENTA` |
| Deshacer | la línea y sus discos vuelven por donde salieron | 0,28 s, `ASIENTA`, y `DISCO` |
| Pasar de deseos al carrito | la fila sale por la derecha y su disco entra en la barra de la cabecera; «Ver el carrito» ocupa su sitio y lo de abajo sube | 0,18 s y 0,28 s, `ASIENTA` |
| Quitar de la lista de deseos | la fila sale por la izquierda, por donde vuelve con «Deshacer» | 0,18 s y 0,28 s, `ASIENTA` |
| Elegir envío o pago | la marca corre hasta la opción elegida; el envío y el total nuevos suben a su sitio | `DISCO` y 0,26 s |
| Un campo con error | sacudida corta del primero, que recibe el foco; el motivo sube a su línea | `SACUDIDA` y 0,26 s |
| Pagar | un disco gira en el botón, que dice «Comprobando el pago…» | 0,9 s por vuelta |
| Pago rechazado | sacudida corta del botón y el motivo debajo | `SACUDIDA` y 0,26 s |
| Pedido hecho | los discos corren hasta el tope y detrás entra el cierre, que los sujeta: a esa barra ya no se le añade nada | `DISCO`, el cierre como mucho 0,45 s después |
| Pulsar | el botón se hunde al 97 % | 0,16 s |

- Mueve solo `transform`, `translate`, `scale`, `opacity` y `clip-path`. Hay dos excepciones: un panel que se despliega, con `grid-template-rows` de `0fr` a `1fr`, porque tiene que empujar lo de abajo, y el alto de los discos de la cabecera, porque `scale` les deformaría el contorno. Para grupos usa `turno()`: todo ha empezado antes de 0,45 s.
- Ninguna animación hace esperar. Se puede pulsar otra cosa a mitad.
- El título y el texto no aparecen con fundido: se leen desde el primer momento.
- Con `prefers-reduced-motion` todo está en su sitio desde el principio. El CSS y `MotionConfig` lo cubren casi todo, pero una entrada con `initial` necesita `initial={quieto ? false : …}` con `useReducedMotion()`; sin eso se ve un salto de un fotograma.

## Imágenes

Cada producto tiene un dibujo vectorial propio en `src/productos/dibujos.tsx`. Sin fotos ni marcas reales.

- Lienzo de 400 × 400 y sin fondo; el color lo pone `ImagenProducto` según la categoría.
- Vista de frente o de lado, con lo que distingue al producto a la vista: las patas cruzadas del banco plegable, los rodillos del declinado.
- Colores planos de la paleta, cada volumen con un tono claro y otro oscuro. Contornos no.
- Lo que se apoya en el suelo pisa una raya de tiza (`<Suelo />`). Las barras flotan en diagonal.
- Texto solo si ayuda a distinguir, como el 20 y el 15 de las barras.
- `var(--tono)` es el color del fondo y sirve para los agujeros.

## Textos

Hablamos como quien atiende la tienda y entrena: de tú, con frases cortas y datos concretos.

- Di qué es y para qué sirve. «Más corta y más fina que la de 20 kg» sirve; «calidad superior» no.
- Los botones dicen lo que hacen: «Añadir al carrito», «Guardar», «Ver el catálogo». El mismo verbo en todas partes. Una página se llama igual en la cabecera, en el pie, en su título y en la pestaña: «Catálogo», «Deseos», «Carrito».
- Un problema se cuenta con lo que ha pasado y lo que se puede hacer: «Ya llevas las 3 que hay». Sin disculpas y sin culpar.
- Nada de urgencia, rebajas falsas, opiniones ni valoraciones.
- Precios con `formatearPrecio` y pesos con `formatearPeso`. Punto decimal también en los textos: 2.5 kg.

## Para hacer una página nueva

1. Trabaja en su carpeta, `src/paginas/<pagina>/`, con su CSS en un `.module.css`. La ruta ya existe.
2. Empieza con `useTitulo('…')` y un `h1` dentro de un bloque `contenido` con `padding-block: var(--e3)`.
3. Reutiliza lo que hay en `src/componentes/`:

| Pieza | Para qué |
|---|---|
| `RejillaProductos`, `TarjetaProducto` | listas de productos. Si la lista cambia, la rejilla mueve las tarjetas |
| `ImagenProducto` | la imagen, a cualquier tamaño |
| `BotonCarrito` | añadir, con existencias y avisos incluidos. Sobre fondo oscuro, define `--estado` y `--estado-error` en el contenedor |
| `ElegirCantidad` | cantidad con tope y motivo. Si hay varias en la página, `de` dice de qué producto es cada una |
| `HuecoFila`, con `useFoco`, `useRecogerFoco` y `sinRepetir` | listas por filas de las que se quitan cosas: cierra el hueco y no pierde el foco |
| `BotonGuardar` | lista de deseos, con texto o `soloIcono` |
| `Aviso` | página entera sin contenido: no encontrada o con error |
| `Vacio` | un hueco vacío dentro de una página con su título: barra, qué pasa, por qué y un botón para salir |
| `BarraCargada` | la barra con un disco por unidad de unas líneas del carrito. `cerrada` le pone el cierre |
| `BarraVacia` | la barra sin cargar. Ya la llevan `Aviso` y `Vacio` |
| clase `boton` | acción principal, una por grupo. Las demás, `boton boton--claro` |
| clase `boton-texto` | lo secundario que va al lado de otro control: «Quitar», «Quitar todos» |

4. Todo lo que se pulsa se reconoce sin pasar el ratón (relleno, borde o subrayado), mide al menos 44 px de alto si es un control y es un `<button>` o un `<a>`. El foco visible ya viene puesto: no lo quites.
5. Un producto agotado lo dice en el botón y en las existencias. En una lista por filas, además, su imagen pierde el color.
6. En un formulario, la etiqueta va encima del campo y el error debajo, en una línea reservada para que nada se mueva. El error dice cómo corregirlo, sale al dejar el campo o al enviar, y al enviar el foco va al primero.
7. Un botón que no puede cumplir usa `aria-disabled` y explica por qué al pulsarlo. No uses `disabled`.
