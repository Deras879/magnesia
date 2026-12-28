# Magnesia

Tienda de material de gimnasio. Es un proyecto de demostración: la marca y los productos son inventados, no se vende nada y ni el pago ni el envío son reales.

![Portada de Magnesia](docs/capturas/issue-1/portada-1280.png)

## Desarrollo

Hace falta Node 24.

```sh
npm install
npm run dev
```

Antes de subir un cambio tienen que pasar `npm run lint`, `npm test`, `npm run build` y `npm run test:navegadores`.

## Cómo está organizado

```
src/
  rutas.tsx       une cada dirección con su página
  paginas/        una carpeta por página
  componentes/    lo que usan varias páginas
  productos/      datos, categorías y dibujos
  tienda/         carrito, deseos, direcciones y formato de precios
  estilos/        valores comunes de color, letra, espacio y movimiento
navegadores/      pruebas de navegador, un archivo por página
```

La identidad visual y cómo hacer una página que encaje están en [DESIGN.md](DESIGN.md).

### Páginas

| Dirección | Carpeta | Estado |
|---|---|---|
| `/` | `portada` | terminada |
| `/catalogo`, `/catalogo?categoria=discos` | `catalogo` | terminada |
| `/producto/:id`, `/producto/disco-tecnico?variante=5kg` | `producto` | terminada |
| `/carrito` | `carrito` | terminada |
| `/deseos` | `deseos` | terminada |
| `/compra`, `/compra/pedido` | `compra` | terminada |
| cualquier otra | `no-encontrado` | terminada |

Todas las rutas existen ya. Para terminar una página basta con cambiar su carpeta y su archivo de pruebas, sin tocar `src/rutas.tsx`. Los enlaces se hacen con `rutas` (`src/tienda/rutas.ts`). `Producto` recibe el producto ya buscado; si no existe, la ruta muestra «no encontrado».

Es una aplicación de una sola página: al publicarla, el servidor tiene que responder con `index.html` en cualquier dirección que no sea un archivo. `npm run dev` y `npm run preview` ya lo hacen.

### Catálogo

Lo que se elige está en la dirección y en ningún otro sitio. `src/paginas/catalogo/filtros.ts` la lee, la escribe y busca.

| Parámetro | Valor |
|---|---|
| `buscar` | texto; cada palabra tiene que ser el principio de una del nombre, la marca o la categoría |
| `categoria`, `marca` | un identificador; se repiten para elegir varias |
| `desde`, `hasta` | precio en dólares enteros, los dos incluidos |
| `disponibles` | `si` |
| `orden` | `precio-asc`, `precio-desc` o `nombre`; sin él, por categoría |

Un valor que no existe se ignora. En un producto con variantes, el precio y las existencias se miran en cada una: sale si alguna cumple las dos cosas, y la tarjeta se abre con esa variante. El orden por precio usa el que enseña la tarjeta.

### Ficha de producto

La variante elegida está en la dirección, en `variante`. Si falta o no existe, se enseña la primera que se puede comprar. Las tarjetas enlazan con la que tengan elegida: `rutas.producto(id, variante)`.

La cantidad no pasa de las existencias menos lo que ya hay en el carrito. `src/componentes/cantidad.ts` calcula ese tope y la frase que lo explica, y lo usa también el carrito.

### Página de carrito

Lo quitado deja en su sitio un «Deshacer» que dura hasta salir de la página o recargarla. `src/tienda/filas.ts` lo intercala con lo que sigue en el carrito y calcula a qué posición vuelve, también si se han quitado varios. Solo aparece en la pestaña donde se quitó; en las demás la línea desaparece.

### Página de lista de deseos

Enseña primero lo último que se guardó. La lista guarda productos, sin variante: en los que tienen, hay que elegirla antes de pasarlos al carrito, y esa elección dura hasta salir de la página. Mientras no se elige, el precio es el más bajo de las que se pueden comprar y las existencias son la suma.

Pasar al carrito añade una unidad y quita el producto de la lista. Lo que sale deja una nota en su sitio hasta salir de la página: «Ver el carrito» si se ha pasado, «Deshacer» si se ha quitado.

### Compra

Es una simulación: no se cobra ni se envía nada y no hay ningún campo de tarjeta. Todo está en `src/paginas/compra/`.

| Archivo | Qué hace |
|---|---|
| `tarifas.ts` | la tabla de precios de envío, inventada, por tramos de peso |
| `envio.ts` | `calcularEnvio(pesoKg)` devuelve las opciones con su precio; `pesoDe` suma el peso del pedido |
| `pago.ts` | `cobrar(importe, prueba)` dice si el pago se acepta |
| `entrega.ts` | los campos y cómo se revisan |
| `pedido.ts` | el total y el pedido terminado |

`calcularEnvio` y `cobrar` son asíncronas y la página ya cuenta con que tarden o fallen. Para usar un servicio real se cambia lo que hay dentro de cada una.

Un tramo incluye su límite: 20 kg pagan el de 5 a 20. El peso se redondea al gramo antes de buscarlo.

Los datos de entrega están solo en memoria. Se conservan si se sale a cambiar el carrito y se vuelve, y se borran al recargar o al terminar. El pedido terminado, sin esos datos, se guarda en `sessionStorage` (`magnesia:pedido`) para poder recargar `/compra/pedido`; dura hasta cerrar la pestaña o hacer otro. El carrito se vacía solo si el pago se acepta. Las existencias no bajan al comprar.

### Productos

Están en `src/productos/datos.ts`. Los precios van en céntimos de dólar. Una variante puede cambiar precio, existencias, peso y medidas; lo que no indique se toma del producto. Si `pesoKg` es el de una sola pieza y se venden varias juntas, `piezas` dice cuántas: lo usa el peso del envío. Con variantes, las existencias del producto son la suma.

Para añadir uno, escribe su ficha en `datos.ts` y su dibujo, con el mismo identificador, en `dibujos.tsx`. Si falta el dibujo, no compila.

`articuloDe(producto, varianteId)` devuelve el precio y las existencias que tocan. Úsala en vez de leer `producto.precio` cuando haya una variante elegida.

### Carrito y lista de deseos

| Para | Usa |
|---|---|
| leer el carrito | `useCarrito()`: `lineas`, `unidades` y `total` en céntimos |
| cambiarlo | `anadirAlCarrito`, `cambiarCantidad`, `quitarDelCarrito`, `devolverAlCarrito`, `vaciarCarrito` |
| leer los deseos | `useDeseos()`, `useEnDeseos(id)` |
| cambiarlos | `guardarDeseo`, `quitarDeseo`, `devolverDeseo` |

Se guardan en `localStorage` (`magnesia:carrito` y `magnesia:deseos`) solo con identificadores y cantidades. Al leerlos se descarta lo que no se entienda o ya no se venda, y se recorta lo que pase de las existencias. `anadirAlCarrito` y `cambiarCantidad` devuelven `{ ok: false, motivo }` cuando no pueden.

### Pruebas

- `npm test`: datos y lógica, con Vitest. Son los `*.test.ts` de `src/`.
- `npm run test:navegadores`: la tienda compilada, con Playwright en Chromium, a 1280 y a 375 px. Son los `*.spec.ts` de `navegadores/`. La primera vez hay que instalar el navegador con `npx playwright install chromium`.

Cada página tiene su archivo en `navegadores/`; lo que comparten todas se prueba en `estructura.spec.ts` y las ayudas están en `comun.ts`. En los PR, `ci.yml` pasa lint, tests y build, y `navegadores.yml` las pruebas de navegador.

## Convenciones

- React, TypeScript y Vite. No hay servidor.
- El código, los textos y los commits van en español.
- Cada cambio sale de un issue y entra por un PR.
