# Bitácora — Libro Abierto

Resumen técnico de los **12 MiniRetos** de *Libro Abierto v1.0* (Node.js, sin dependencias, catálogo sintético de 10.000 libros con semilla `6`).

## Resumen rápido

| Tarea | Algoritmo usado | Complejidad | Por qué se eligió |
|---|---|---|---|
| Búsqueda por texto | Lineal | `O(n)` | Los datos no están ordenados por título/autor. |
| Búsqueda por ISBN / prefijo | Binaria + recorrido | `O(log n + k)` | Reduce 1.000.000 de libros a ≤ 20 pasos. |
| Vistas e inventario | Merge Sort | `Θ(n log n)` | Estable y predecible en cualquier entrada. |
| Exhibición (20 libros) / altas locales | Inserción | `O(n)` casi ordenado | Estable y muy rápido con pocas inversiones. |
| Top-K préstamos | Selección (`k` bajo) / Merge Sort (`k` alto) | `O(k·n)` / `O(n log n)` | Para `k = 10` gana Selección; para `k = 5.000` gana Merge Sort. |

---

## MiniReto 1 y 2 — Modelo de datos y búsqueda lineal

- **ISBN como cadena:** 13 dígitos (`"978"` + sufijo con ceros a la izquierda). Se usa texto para conservar ceros iniciales y buscar por igualdad exacta; un `Set` garantiza unicidad al generar 10.000 libros.
- **Cardinalidad:** Título, autor e ISBN pueden devolver 0, 1 o varias coincidencias (el ISBN se repite cuando hay copias en distintas sedes).
- **Autor y subcadena:** Siempre hacen `n` comparaciones porque recorren todo el catálogo para reunir todas las coincidencias.

### Comparaciones por título

Medido con `node src/medir-busqueda.js`:

| Libros | Primero (mejor `O(1)`) | Medio (prom. `O(n)`) | Último / Ausente (peor `O(n)`) |
|---:|---:|---:|---:|
| 100 | 1 | 50 | 100 |
| 1 000 | 1 | 500 | 1 000 |
| 10 000 | 1 | 5 000 | 10 000 |

Ejemplo: «Delirio» se encuentra en la 4.ª comparación (`comparisons: 4`) y la búsqueda se detiene ahí.

---

## Actividad 3 · Búsqueda binaria por ISBN

Requiere una copia ordenada (`ordenarPorISBN` con `localeCompare`). Descarta la mitad del arreglo en cada paso (`node src/medir-busqueda-binaria.js`). En la muestra, «Delirio» (`9789587047462`) toma 3 pasos y un ISBN ausente toma 4.

| Libros | Lineal | Binaria iterativa (`O(1)` espacio) | Binaria recursiva (`O(log n)` pila) | Máx. teórico `⌊log₂(n)⌋ + 1` |
|---:|---:|---:|---:|---:|
| 1 000 | 1 000 | 10 | 10 | 10 |
| 10 000 | 10 000 | 14 | 14 | 14 |
| 1 000 000 | 1 000 000 | 20 | 20 | 20 |

---

## MiniReto 4 · Libro Abierto v0.1

Integra búsquedas en `src/catalogo.js` (`node src/catalogo.js`, `node --test`). Para ISBN con copias en varias sedes, la búsqueda binaria ubica la **primera** coincidencia (`firstISBNPosition`) y recorre hacia la derecha las `k` copias contiguas en `O(log n + k)`.

---

## MiniReto 5 — Bubble Sort

Ordena por año ascendente (`byYear`) sin mutar el arreglo (`node src/medirOrdenamiento.js`, 1.000 libros):

| Estado | Burbuja original (comp. / interc.) | Burbuja optimizada (comp. / interc.) |
|---|---|---|
| Aleatorio | 499.500 / 244.644 | 499.409 / 244.644 |
| Ordenado | 499.500 / 0 (`O(n²)`) | **999** / 0 (`O(n)`) |
| Invertido | 499.500 / 495.563 | 499.497 / 495.563 |

La bandera de corte temprano reduce el mejor caso de `O(n²)` a `O(n)` sin perder estabilidad.

---

## MiniReto 6 — Selection Sort e Insertion Sort

Medición con 2.000 libros (`node src/medirOrdenamientoMiniReto6.js`, año e ISBN; casi ordenado = 5 inversiones al final):

| Estado | Algoritmo | Comparaciones | Escrituras |
|---|---|---:|---:|
| Aleatorio | Burbuja opt. / Selección / Inserción | 1.997.109 / 1.999.000 / 1.009.204 | 2.014.418 / **3.978** / 1.009.200 |
| Ordenado | Burbuja opt. / Selección / Inserción | **1.999** / 1.999.000 / **1.999** | 0 / 0 / 0 |
| Invertido | Burbuja opt. / Selección / Inserción | 1.999.000 / 1.999.000 / 1.999.000 | 3.998.000 / **2.000** / 2.000.999 |
| Casi ordenado | Burbuja opt. / Selección / Inserción | 3.997 / 1.999.000 / **2.004** | 10 / 10 / 10 |

- **Selección** hace menos escrituras en desorden (máximo 1 intercambio por pasada), pero siempre hace `n(n - 1)/2` comparaciones.
- **Inserción** es el mejor en arreglos casi ordenados (solo `2.004` comparaciones) y no hace intercambios, solo desplazamientos.

---

## MiniReto 7 — Orden por autor y título

Experimento de estabilidad (`node src/probarEstabilidad.js`): ordenar primero por título y luego solo por autor.
- **Burbuja optimizada** e **Inserción** son **estables**: conservan el orden por título dentro de cada autor (*Buda Blues → Cobro de sangre*).
- **Selección** es **inestable**: al intercambiar el mínimo en la primera pasada, invierte los títulos de Mario Mendoza (*Cobro de sangre → Buda Blues*).
- También se añaden `byLoansDescending` y `reverseComparator` (`invertir`).

---

## MiniReto 8 — Laboratorio de ordenamiento v0.2

Al duplicar `n` (500 → 4.000 libros invertidos), los tiempos de Burbuja, Selección e Inserción se multiplican por ~4× (comportamiento `O(n²)`). Decisiones para la red (`node src/laboratorio.js`):
1. **Reordenamiento nocturno (10.000 aleatorios):** `sort` en v0.2 (2,16 ms vs 70,73 ms de Inserción); en v1.0 pasa a Merge Sort.
2. **Inserción diaria (10.000 casi ordenados):** Inserción (0,1987 ms, 10.004 comparaciones).
3. **Exhibición (20 libros):** Inserción (0,0026 ms) para conservar el orden editorial en empates.

---

## MiniReto 9 — Merge Sort

Divide el arreglo por la mitad y al fusionar toma primero la izquierda en empates (**estable**, tiempo `Θ(n log n)`, espacio `O(n)`).
- Comparaciones medidas: **8.733** (1.000 libros), **120.451** (10.000) y **1.536.256** (100.000), siempre por debajo de `n·log₂(n)`.
- Con **4.000 libros aleatorios**: **1,19 ms** (42.902 comparaciones) frente a 11,60 ms de Inserción, 17,65 ms de Selección y 102,85 ms de Burbuja optimizada.

---

## MiniReto 10 — Quick Sort

Partición de Lomuto con recursión solo en el tramo menor (pila acotada a `O(log n)`). Medición con 10.000 libros:

| Entrada | Pivote | Comparaciones | Mediana (ms) |
|---|---|---:|---:|
| Aleatoria | Último / Aleatorio | 155.498 / 152.967 | 2,08 / 2,35 |
| Ordenada | Último / Aleatorio | 49.995.000 / **156.948** | 289,43 / **1,57** |

- **Pivote fijo vs. aleatorio:** En entrada ordenada, el último pivote degrada a `Θ(n²)`; el pivote aleatorio mantiene `Θ(n log n)` esperado (~184× más rápido).
- **Estabilidad:** Ambas variantes son **inestables** (invierten empates al particionar).

---

## MiniReto 11 — Top-K y autocompletado

- **Top-K préstamos (`node src/medirTopPrestados.js`, 10.000 libros):**
  - `k = 10`: Selección parcial gana (**0,77 ms**, 99.945 comp.) frente a Merge Sort (2,76 ms).
  - `k = 5.000`: Merge Sort gana (**2,75 ms**) frente a Selección parcial (268,19 ms, 37.497.500 comp.).
- **Autocompletado por prefijo:** Preordena una copia con `mergeSort(books, byTitle)` normalizando texto (NFD sin tildes y minúsculas) en `O(L·n log n)`. Cada consulta ubica el inicio con búsqueda binaria y recorre los `k` prefijos contiguos en `O(L·(log n + k + 1))`.

---

## Laboratorio de lanzamiento v1.0

Las **53 filas** del laboratorio (`node src/laboratorio.js`) pasaron verificación contra `Array.prototype.sort`. Tiempos con **100.000 libros** (Node.js v24.22.3, macOS arm64):

| Entrada | Merge Sort (mediana / máx. ms) | Quick Sort aleatorio (mediana / máx. ms) |
|---|---|---|
| Aleatoria | 50,43 / 69,91 | 40,89 / 55,45 |
| Ordenada | 39,18 / 42,39 | 28,02 / 36,87 |
| Invertida | 42,11 / 60,00 | 31,02 / 32,15 |
| Casi ordenada | 38,20 / 42,62 | 25,97 / 27,45 |

---

## MiniReto 12 — Lanzamiento de Libro Abierto v1.0

`node src/catalogo.js` ejecuta el flujo completo sobre 10.003 registros (3 copias en sedes): vistas por ISBN y título con Merge Sort, búsquedas lineales, Top-10 préstamos, inventario estable (`listInventory()` con `mergeSort`) y exhibición de 20 libros con Inserción. Todo validado sin `Array.prototype.sort` en la demo y con 35 pruebas (`node --test`).

| MiniReto | Resumen | Commit |
|---:|---|---|
| 1 | Modelo de libro e ISBN únicos | `a45619e` |
| 2 | Búsquedas lineales con conteos | `b209400` |
| 3 | Búsqueda binaria por ISBN | `55107f0` |
| 4 | Catálogo v0.1 con copias por sede | `c27ad68` |
| 5 | Burbuja original y optimizada | `8f5f7a4` |
| 6 | Selección e Inserción (4 estados) | `cb8a48a` |
| 7 | Comparadores y estabilidad | `cbd4701` |
| 8 | Laboratorio v0.2 y recomendaciones | `863495a` |
| 9 | Merge Sort estable | `61a8027` |
| 10 | Quick Sort (pivote fijo y aleatorio) | `b954983` |
| 11 | Top-K y autocompletado por prefijo | `0bb9e19` |
| 12 | Demo integrada, v1.0 y revisión final | `8eacc39` (`22b5cd3`) |
