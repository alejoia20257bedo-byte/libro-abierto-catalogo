# Libro Abierto — Catálogo

Ejercicio de JavaScript para explorar una muestra de libros y generar catálogos sintéticos. Requiere Node.js 20 o posterior y funciona sin dependencias externas.

## Explorar la muestra

```sh
node src/explorar.js
```

El script muestra los primeros cinco libros y calcula los años mínimo y máximo y el total de préstamos sobre los ocho registros de la muestra. Los resultados son 1924, 2007 y 1730 préstamos.

## Generar un catálogo

```js
const { generarCatalogo } = require("./src/generador");

const books = generarCatalogo(10000);
```

Cada libro tiene los campos `isbn`, `title`, `author`, `year` y `loans`. Los ISBN son identificadores sintéticos de 13 dígitos, únicos dentro de cada catálogo. Los préstamos son enteros de 0 a 500, ambos incluidos.

## Buscar libros

```js
const books = require("./src/muestra");
const { buscarPorTitulo, buscarPorAutor, buscarPorPalabra } = require("./src/busqueda");

buscarPorTitulo(books, "  DELIRIO  "); // { book: ..., comparisons: 4 }
buscarPorAutor(books, "Laura Restrepo"); // { books: [...], comparisons: 8 }
buscarPorPalabra(books, "años"); // { books: [...], comparisons: 8 }
```

Las búsquedas ignoran mayúsculas y espacios sobrantes. Por título se devuelve el primer libro exacto, o `book: null` si está ausente. Por autor y por subcadena del título se devuelven todas las coincidencias en `books`. Cada función cuenta una comparación por libro examinado. Los mismos métodos se exportan como `searchByTitle`, `searchByAuthor` y `searchByWord`.

Para reproducir las mediciones de la [bitácora](bitacora.md#comparaciones-por-título), ejecuta `node src/medir-busqueda.js`.

## Buscar por ISBN

```js
const books = require("./src/muestra");
const { ordenarPorISBN, buscarPorISBN, buscarPorISBNRecursiva } = require("./src/busquedaBinaria");

const sorted = ordenarPorISBN(books);
buscarPorISBN(sorted, "9789587047462"); // { book: ..., comparisons: 3 }
buscarPorISBNRecursiva(sorted, "9789999999999"); // { book: null, comparisons: 4 }
```

Las dos funciones requieren un catálogo ordenado de menor a mayor por ISBN. También están disponibles como `searchByISBN` y `searchByISBNRecursive`. Las trazas y mediciones de la [bitácora](bitacora.md#actividad-3--búsqueda-binaria-por-isbn) se reproducen con `node src/medir-busqueda-binaria.js`.

## Ejecutar las pruebas

```sh
node --test
```

Consulta la [bitácora](bitacora.md) para ver las decisiones sobre los ISBN y las consultas.
