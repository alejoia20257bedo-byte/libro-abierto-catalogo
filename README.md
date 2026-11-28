# Libro Abierto — Catálogo

Libro Abierto v1.0 es un catálogo demostrativo para la red de bibliotecas. Permite encontrar títulos, autores y todas las sedes de un ISBN, consultar los libros más prestados, sugerir títulos por prefijo y preparar listas de exhibición. Requiere Node.js 20.6 o posterior y funciona sin dependencias externas.

## Ejecutar el catálogo

```sh
node src/catalogo.js
```

La demostración genera 10.000 libros sintéticos y añade tres copias del primer ISBN en otras sedes. Muestra las búsquedas por título, autor, palabra e ISBN, el top 10 de préstamos, tres ejemplos de autocompletado, una vista previa del inventario por autor y título y una exhibición de 20 libros en orden cronológico. Las dos copias ordenadas del catálogo se preparan con Merge Sort al iniciar.

```js
const { createCatalog } = require("./src/catalogo");

const catalog = createCatalog({ duplicateCount: 3 });
const { isbn, title, author } = catalog.books[0];
catalog.searchByTitle(title); // First exact title match
catalog.searchByAuthor(author); // All records by the author
catalog.searchByWord(title.split(" ")[0]); // All titles containing the substring
catalog.searchByISBN(isbn); // { position, books, count, comparisons, binaryComparisons, scanComparisons }
catalog.topBorrowed(10);
catalog.autocomplete(title.slice(0, 2), 5);
catalog.listInventory(); // Full author-and-title inventory
catalog.sortExhibitionByYear(catalog.books.slice(0, 20));
```

Las búsquedas de texto recorren el catálogo original. La búsqueda por ISBN usa una copia ordenada, localiza la primera posición y devuelve todos los registros con ese ISBN. Si falta el ISBN, la posición es `-1` y el total de copias es cero.

## Explorar la muestra

```sh
node src/explorar.js
```

El script muestra los primeros cinco libros y calcula los años mínimo y máximo y el total de préstamos sobre los ocho registros de la muestra. Los resultados son 1924, 2007 y 1730 préstamos.

## Generar un catálogo

```js
const { generateCatalog } = require("./src/generador");

const books = generateCatalog(10000);
```

Cada libro tiene los campos `isbn`, `title`, `author`, `year` y `loans`. Por defecto, los ISBN sintéticos de 13 dígitos son únicos. `generateCatalog(10000, { duplicateCount: 3 })` agrega tres registros con el ISBN del primer libro y asigna una sede distinta a cada registro de ese ISBN mediante `branch`. Los préstamos son enteros de 0 a 500, ambos incluidos.

## Buscar libros

```js
const books = require("./src/muestra");
const { searchByTitle, searchByAuthor, searchByWord } = require("./src/busqueda");

searchByTitle(books, "  DELIRIO  "); // { book: ..., comparisons: 4 }
searchByAuthor(books, "Laura Restrepo"); // { books: [...], comparisons: 8 }
searchByWord(books, "años"); // { books: [...], comparisons: 8 }
```

Las búsquedas ignoran mayúsculas y espacios sobrantes. Por título se devuelve el primer libro exacto, o `book: null` si está ausente. Por autor y por subcadena del título se devuelven todas las coincidencias en `books`. Cada función cuenta una comparación por libro examinado.

Para reproducir las mediciones de la [bitácora](bitacora.md#comparaciones-por-título), ejecuta `node src/medir-busqueda.js`.

## Buscar por ISBN

```js
const books = require("./src/muestra");
const { sortBooksByISBN, searchByISBN, searchByISBNRecursive } = require("./src/busquedaBinaria");

const sorted = sortBooksByISBN(books);
searchByISBN(sorted, "9789587047462"); // { book: ..., comparisons: 3 }
searchByISBNRecursive(sorted, "9789999999999"); // { book: null, comparisons: 4 }
```

Las dos funciones requieren un catálogo ordenado de menor a mayor por ISBN. Las trazas y mediciones de la [bitácora](bitacora.md#actividad-3--búsqueda-binaria-por-isbn) se reproducen con `node src/medir-busqueda-binaria.js`.

`firstISBNPosition(sorted, isbn)` devuelve el índice de la primera copia, contando desde cero, o `-1` si el ISBN está ausente. `searchISBNCopies(sorted, isbn)` también devuelve las copias y el desglose de comparaciones.

## Ejecutar las pruebas

```sh
node --test
```

Consulta la [bitácora](bitacora.md) para ver las decisiones sobre los ISBN y las consultas.

## Comparar algoritmos de ordenamiento

```sh
node src/laboratorio.js
```

El laboratorio compara cinco algoritmos con 1.000 y 10.000 libros, y los dos avanzados con 100.000. Cada tamaño se prueba con entradas aleatorias, ordenadas, invertidas y casi ordenadas. También mide una lista de exhibición de 20 libros. Reporta comparaciones, movimientos cuando se cuentan, mediana y máximo en milisegundos, y un tiempo de referencia de `Array.prototype.sort`. Cada ejecución medida comprueba tanto el orden como la identidad de los libros devueltos. El proceso devuelve un código de error si alguna verificación falla.

| Algoritmo | Tiempo | Estable | Uso en Libro Abierto |
|---|---|---|---|
| Burbuja optimizada | O(n) mejor caso, O(n²) promedio y peor caso | Sí | Laboratorio y trazas de intercambios |
| Selección | Θ(n²) | No | Laboratorio y experimento de estabilidad |
| Inserción | O(n) mejor caso, O(n²) promedio y peor caso | Sí | Exhibiciones por año y listas con pocas inversiones |
| Merge Sort | Θ(n log n) | Sí | Copias por ISBN y título, inventario por autor y título, y ranking completo de préstamos |
| Quick Sort | O(n log n) esperado con pivote aleatorio y claves distintas, O(n²) peor caso | No | Laboratorio con pivote aleatorio. La variante fija se conserva para las trazas del MiniReto 10 |
| Selección parcial Top-K | O(k × n) | Sí, por índice original | Ranking alternativo para valores pequeños de k |
| Búsqueda lineal | O(n) peor caso | No aplica | Título exacto, autor y subcadena |
| Búsqueda binaria y recorrido | O(log n + k) en una copia ordenada | No aplica | Copias por ISBN y sugerencias por prefijo, con k resultados |

Las complejidades de búsqueda tratan la comparación de claves como una operación de costo constante. Para autocompletar también cuenta la longitud de los títulos y del prefijo. La [bitácora](bitacora.md#minireto-11--top-k-y-autocompletado) detalla ese costo.

## Decisiones técnicas

1. **Reordenamiento nocturno de 10.000 libros.** Usar Merge Sort para preparar las vistas por ISBN y título. En el laboratorio con entrada aleatoria tardó 3,5465 ms (120.451 comparaciones), frente a 55,3794 ms de Inserción. Quick Sort aleatorio tardó 1,9576 ms en ese escenario. Merge Sort ofrece un límite de O(n log n) y conserva el orden entre copias del mismo ISBN o títulos que empatan después de la normalización.
2. **Inserción diaria en una lista ya ordenada.** Usar Inserción cuando las altas dejan pocas inversiones locales. Con 10.000 libros y cinco inversiones hizo 10.004 comparaciones y cinco desplazamientos en 0,1416 ms, frente a 2,5356 ms de Merge Sort. Si se acumulan altas que deben cruzar gran parte de la lista, reconstruir la vista con Merge Sort.
3. **Exhibición de 20 libros.** Usar Inserción por año para conservar el orden de selección en los empates. En la lista aleatoria de 20 libros del laboratorio, con el comparador común de año e ISBN, Inserción tardó 0,0047 ms, Merge Sort 0,0117 ms y Quick Sort aleatorio 0,0132 ms. La demostración compara solo el año para preservar el orden editorial entre publicaciones del mismo año.

Las cifras son medianas en Node.js v24.22.3 sobre macOS arm64. Con 100.000 libros, los máximos observados entre los cuatro estados fueron 69,9137 ms para Merge Sort y 55,4487 ms para Quick Sort aleatorio. [Metodología y resultados](bitacora.md#laboratorio-de-lanzamiento-v10).

## Experimentos anteriores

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

El script compara una ordenación por autor y título con dos ordenaciones sucesivas, primero por título y luego por autor. Muestra las trazas de Selección y Quick Sort con pivote fijo, además del resultado de `reverseComparator(byYear)`. Los resultados están en la [bitácora del MiniReto 7](bitacora.md#minireto-7--orden-por-autor-y-título) y en la del [MiniReto 10](bitacora.md#minireto-10--quick-sort).

## MiniReto 11 — Top-K y autocompletado

```js
const books = require("./src/muestra");
const {
    topBorrowed, topBorrowedSelection, mergeSort, byTitle, autocomplete
} = require("./src/ordenamiento");

topBorrowed(books, 3);
topBorrowedSelection(books, 3);
const booksByTitle = mergeSort(books, byTitle);
autocomplete(booksByTitle, "la", 5);
```

Ambos métodos Top-K devuelven libros de mayor a menor número de préstamos y conservan el orden original en los empates. Para reutilizar el catálogo en varias consultas de autocompletado, ordénalo una vez con `mergeSort(books, byTitle)`. Los prefijos ignoran mayúsculas y diacríticos, conservan signos y espacios y pueden estar vacíos para obtener los primeros títulos. Los límites positivos se truncan al entero y se acotan al tamaño del catálogo.

```sh
node --test tests/topKAutocomplete.test.js
node src/medirTopPrestados.js
node --test
```

Los resultados y la complejidad están en la [bitácora del MiniReto 11](bitacora.md#minireto-11--top-k-y-autocompletado).

La [revisión de la entrega](REVISION_ENTREGA.md) relaciona los 12 MiniRetos con el código, las pruebas y el historial.
