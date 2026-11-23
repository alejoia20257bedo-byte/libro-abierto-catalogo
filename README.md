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

## Ejecutar las pruebas

```sh
node --test
```

Consulta la [bitácora](bitacora.md) para ver las decisiones sobre los ISBN y las consultas.
