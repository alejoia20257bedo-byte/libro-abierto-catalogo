# Libro Abierto — Catálogo

Libro Abierto v0.2 es un catálogo sintético en JavaScript con búsquedas por título exacto, autor exacto, subcadena del título o ISBN y un laboratorio de ordenamiento. Requiere Node.js 20 o posterior y funciona sin dependencias externas.

## Ejecutar el catálogo

```sh
node src/catalogo.js
```

El reporte genera 10 000 libros con ISBN distintos y añade tres copias del primer ISBN en otras sedes. Muestra el algoritmo, el resultado y las comparaciones de cada consulta. El ejemplo por ISBN incluye un grupo de cuatro copias, un registro único y un ISBN ausente.

```js
const { crearCatalogo } = require("./src/catalogo");

const catalogo = crearCatalogo({ duplicateCount: 3 });
const { isbn, title, author } = catalogo.libros[0];
catalogo.porTitulo(title); // Primer título exacto
catalogo.porAutor(author); // Todos los registros del autor
catalogo.porPalabra(title.split(" ")[0]); // Todos los títulos que contienen la subcadena
catalogo.porISBN(isbn); // { position, books, count, comparisons, binaryComparisons, scanComparisons }
```

Las búsquedas de texto recorren el catálogo original. La búsqueda por ISBN usa una copia ordenada, localiza la primera posición y devuelve todos los registros con ese ISBN. Si falta el ISBN, la posición es `-1` y el total de copias es cero.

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

Cada libro tiene los campos `isbn`, `title`, `author`, `year` y `loans`. Por defecto, los ISBN sintéticos de 13 dígitos son únicos. `generarCatalogo(10000, { duplicateCount: 3 })` agrega tres registros con el ISBN del primer libro y asigna una sede distinta a cada registro de ese ISBN mediante `branch`. Los préstamos son enteros de 0 a 500, ambos incluidos.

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

`primeraPosicionIsbn(sorted, isbn)` devuelve el índice de la primera copia, contando desde cero, o `-1` si el ISBN está ausente. `buscarCopiasPorISBN(sorted, isbn)` también devuelve las copias y el desglose de comparaciones.

## Ejecutar las pruebas

```sh
node --test
```

Consulta la [bitácora](bitacora.md) para ver las decisiones sobre los ISBN y las consultas.

## Comparar algoritmos de ordenamiento

En `src/ordenamiento.js` están Burbuja (simple y optimizada), Selección, Inserción, Merge Sort y dos variantes de Quick Sort. Se pueden combinar con los comparadores por año (`byYear`), autor y título (`byAuthorAndTitle`) y préstamos descendentes (`byLoansDescending`). `reverseComparator` invierte el orden de cualquier comparador.

```sh
node src/laboratorio.js
```

El laboratorio ejecuta los seis algoritmos con 500, 1.000, 2.000 y 4.000 libros, en orden aleatorio, ordenado, invertido y casi ordenado. Muestra comparaciones, intercambios y desplazamientos cuando el algoritmo los cuenta, además de la mediana de tiempo junto con `Array.prototype.sort`. Verifica todos los resultados y señala cualquier error con `FALLA`. También compara el conteo de Merge Sort con `n × log₂(n)` para 1.000, 10.000 y 100.000 libros y mide casos de 20 y 10.000 libros para las recomendaciones de la [bitácora](bitacora.md#minireto-8--laboratorio-de-ordenamiento-v02).

`mergeSort(array, compare)` devuelve una copia ordenada de forma estable. `measureMergeSort(array, compare)` devuelve esa copia en `sortedArray` junto con el número de llamadas al comparador en `comparisons`.

`quickSort(array, compare)` ordena una copia con el último elemento de cada tramo como pivote. `quickSortRandomInPlace(array, compare)` modifica y devuelve el arreglo recibido, con un pivote aleatorio por tramo. Acepta un tercer argumento opcional para proporcionar una función aleatoria que devuelva valores en `[0, 1)`. `measureQuickSort` y `measureQuickSortRandom` ordenan copias y devuelven `{ sortedArray, comparisons }`. El laboratorio mide ambas variantes con 10.000 libros aleatorios y ordenados. Los resultados y las trazas están en la [bitácora](bitacora.md#minireto-9--quick-sort).

### Experimentos anteriores

```sh
node src/medirOrdenamientoMiniReto6.js
```

El MiniReto 6 compara burbuja optimizada, selección e inserción sobre el mismo catálogo reproducible de 2 000 libros en cuatro estados. El año determina el orden principal y el ISBN desempata. El script comprueba que los tres algoritmos devuelven la misma secuencia de libros y muestra comparaciones, intercambios, desplazamientos, reinserciones y escrituras. Las trazas y los resultados están en la [bitácora](bitacora.md#minireto-6--selection-sort-e-insertion-sort).

`nearlySorted(n, changes)`, disponible también como `casiOrdenado` en `src/generador.js`, genera un catálogo y crea hasta `changes` inversiones intercambiando pares adyacentes disjuntos de años distintos al final del arreglo. Si hay menos pares disponibles, usa los que encuentra.

Para ejecutar la comparación de las dos variantes de burbuja del MiniReto 5, usa `node src/medirOrdenamiento.js`.

## Reproducir el experimento de estabilidad

```sh
node src/probarEstabilidad.js
```

El script compara una ordenación por autor y título con dos ordenaciones sucesivas, primero por título y luego por autor. Muestra las trazas de Selección y Quick Sort con pivote fijo, además del resultado de `invertir(porAnio)`. Los resultados están en la [bitácora del MiniReto 7](bitacora.md#minireto-7--orden-por-autor-y-título) y en la del [MiniReto 9](bitacora.md#minireto-9--quick-sort).

## MiniReto 10 — Top-K y autocompletado

```js
const books = require("./src/muestra");
const {
    topPrestados, topPrestadosSeleccion, mergeSort, porTitulo, autocompletar
} = require("./src/ordenamiento");

topPrestados(books, 3);
topPrestadosSeleccion(books, 3);
const porTituloOrdenado = mergeSort(books, porTitulo);
autocompletar(porTituloOrdenado, "la", 5);
```

Ambos métodos Top-K devuelven libros de mayor a menor número de préstamos y conservan el orden original en los empates. Para reutilizar el catálogo en varias consultas de autocompletado, ordénalo una vez con `mergeSort(books, porTitulo)`. Los prefijos ignoran mayúsculas y diacríticos, conservan signos y espacios y pueden estar vacíos para obtener los primeros títulos. Los límites positivos se truncan al entero y se acotan al tamaño del catálogo.

```sh
node --test tests/topKAutocomplete.test.js
node src/medirTopPrestados.js
node --test
```

Los resultados y la complejidad están en la [bitácora del MiniReto 10](bitacora.md#minireto-10--top-k-y-autocompletado).
