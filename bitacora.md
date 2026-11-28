# Bitácora

## ISBN como cadena

El ISBN identifica una edición. Se guarda como cadena para conservar el formato fijo de 13 dígitos y tratarlo como un valor de búsqueda. El generador rellena el sufijo con ceros a la izquierda antes de añadir el prefijo `978`. Los identificadores generados son sintéticos y carecen de un dígito de control calculado.

## Verificación de unicidad

Durante la generación, un `Set` registra los ISBN ya usados. Si aparece un duplicado, el generador vuelve a intentar hasta encontrar un valor libre. La prueba genera 10 000 libros, comprueba que todos los ISBN sean cadenas de 13 dígitos y compara el tamaño de un segundo `Set` con el número de libros. Otra prueba fuerza una colisión y verifica el reintento y los límites de préstamos.

## Cardinalidad de las consultas exactas

| Campo | Coincidencias posibles | Motivo |
| --- | --- | --- |
| Título | Cero, una o varias | Distintos registros pueden compartir título. |
| Autor | Cero, una o varias | Un autor puede tener varios libros registrados. |
| ISBN | Cero, una o varias | El ISBN es único por defecto y se repite cuando se agregan copias en otras sedes. |

## Comparaciones por título

`node src/medir-busqueda.js` crea catálogos de prueba con títulos numerados únicos. Así, la posición elegida es la de la primera coincidencia. Para un tamaño par se usa la primera de las dos posiciones centrales, contando desde 1. Cada comparación corresponde a un libro examinado.

| Libros | Primero | Medio | Último | Ausente |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 1 | 50 | 100 | 100 |
| 1 000 | 1 | 500 | 1 000 | 1 000 |
| 10 000 | 1 | 5 000 | 10 000 | 10 000 |

- **Mejor caso O(1).** El primer libro coincide y la búsqueda termina tras una comparación, independientemente del tamaño del catálogo.
- **Peor caso O(n).** Una coincidencia en el último libro o un título ausente exige examinar los `n` libros.
- **Caso promedio O(n).** Si una búsqueda exitosa tiene la misma probabilidad de terminar en cualquiera de las `n` posiciones, su media es `(n + 1) / 2` comparaciones. La columna «Medio» mide una posición concreta y aproxima esa media bajo ese supuesto. Cada búsqueda fallida aporta `n` comparaciones.

## Traza de «Delirio»

| Comparación | Título normalizado | ¿Coincide con `delirio`? |
| ---: | --- | --- |
| 1 | cien años de soledad | No |
| 2 | la vorágine | No |
| 3 | el olvido que seremos | No |
| 4 | delirio | Sí |

La búsqueda devuelve el cuarto libro con `comparisons: 4` en cuanto encuentra la coincidencia.

## Búsquedas con varias coincidencias

La búsqueda por autor siempre recorre el catálogo completo porque puede haber más libros del mismo autor en cualquier posición posterior. La búsqueda por subcadena también examina todos los títulos para reunir todas las coincidencias. Ambas hacen exactamente `n` comparaciones.

La búsqueda lineal funciona directamente sobre este catálogo, que carece de un orden por título o autor. Es práctica para catálogos pequeños o consultas ocasionales porque se puede ejecutar sobre el arreglo tal como está. Para un catálogo grande con consultas frecuentes, recorrer hasta `n` registros por consulta aumenta el costo a medida que crece el catálogo.

## Actividad 3 · Búsqueda binaria por ISBN

`ordenarPorISBN` crea una copia superficial y la ordena con `localeCompare`. Ambas búsquedas usan ese mismo criterio para decidir qué mitad descartar. Cada ISBN central examinado suma una comparación, incluida la coincidencia. Si el intervalo se agota, el resultado contiene `book: null`. Un catálogo vacío requiere cero comparaciones.

### Trazas en la muestra

Los índices empiezan en cero y los límites son inclusivos.

| ISBN consultado | Paso | start | end | middle | ISBN examinado |
| --- | ---: | ---: | ---: | ---: | --- |
| 9789587047462 | 1 | 0 | 7 | 3 | 9789584295125 |
| 9789587047462 | 2 | 4 | 7 | 5 | 9789587434477 |
| 9789587047462 | 3 | 4 | 4 | 4 | 9789587047462 |
| 9789999999999 | 1 | 0 | 7 | 3 | 9789584295125 |
| 9789999999999 | 2 | 4 | 7 | 5 | 9789587434477 |
| 9789999999999 | 3 | 6 | 7 | 6 | 9789588886121 |
| 9789999999999 | 4 | 7 | 7 | 7 | 9789588948485 |

La primera consulta encuentra «Delirio» en tres comparaciones. La segunda termina con `start = 8` y `end = 7` y devuelve `null` tras cuatro comparaciones.

En la muestra original, ambas búsquedas devuelven `null` para «Rosario Tijeras» (`9789584264879`). El primer ISBN examinado pertenece a «Delirio» y es mayor que el buscado, así que se descartan los índices 4 a 7, incluido el libro en el índice 4. En la copia ordenada, ambas versiones lo encuentran en tres comparaciones.

### Comparaciones por ISBN

Para cada tamaño se busca el ISBN del último libro y un ISBN ausente mayor que todos los del catálogo. Ambas consultas dieron los mismos conteos en cada tamaño.

| Libros | Lineal | Binaria iterativa | Binaria recursiva | Máximo binario teórico |
| ---: | ---: | ---: | ---: | ---: |
| 1 000 | 1 000 | 10 | 10 | 10 |
| 10 000 | 10 000 | 14 | 14 | 14 |
| 1 000 000 | 1 000 000 | 20 | 20 | 20 |

La búsqueda lineal puede examinar los `n` libros. La binaria reduce el intervalo a la mitad en cada paso y requiere como máximo `Math.floor(Math.log2(n)) + 1` comparaciones para `n > 0`. Si el ISBN coincide en el primer punto medio, basta una comparación. La versión recursiva usa hasta O(log n) espacio en la pila y la iterativa usa O(1) espacio adicional.

La medición usa ISBN de 13 dígitos consecutivos para construir catálogos deterministas, únicos y ya ordenados. La tabla mide comparaciones durante las consultas. Para consultar muchas veces un catálogo real, se puede ordenar una copia una vez y reutilizarla.

```sh
node --test
node src/medir-busqueda-binaria.js
```

## MiniReto 4 · Libro Abierto v0.1

| Tipo de consulta | ¿Los datos están ordenados por ese campo? | Algoritmo elegido y motivo | Complejidad por consulta |
| --- | --- | --- | --- |
| Título exacto | No | Lineal hasta la primera coincidencia en el orden original. | O(n) en el peor caso, O(1) en el mejor. |
| Autor exacto | No | Lineal sobre todos los registros para reunir los libros del autor. | O(n). |
| Palabra o subcadena del título | No | Lineal sobre todos los títulos porque la coincidencia puede empezar en cualquier carácter. | O(n) registros examinados. |
| ISBN exacto | Sí, en una copia del catálogo | Binaria para localizar la primera coincidencia y recorrido a la derecha para reunir las copias contiguas. | O(log n + k), con k copias encontradas. |

`n` incluye las copias adicionales. La copia ordenada se prepara una vez y se reutiliza en las consultas por ISBN. Las búsquedas de texto cuentan una comparación por registro examinado.

La búsqueda de la primera posición registra una coincidencia en el punto medio y sigue buscando a su izquierda. Si el ISBN está ausente, devuelve `-1` y omite el recorrido. Un catálogo vacío requiere cero comparaciones. Si el grupo termina en el último registro, el recorrido termina al llegar al límite del arreglo. Si lo sigue un ISBN distinto, la comparación que lo detecta también se cuenta. La primera copia ya se confirmó durante la búsqueda binaria.

Por ejemplo, en el grupo ordenado `[1, 2, 2, 2, 3]`, la consulta por `2` empieza en el punto medio y termina en el índice 1 tras tres comparaciones binarias. El recorrido examina las dos copias siguientes y el `3`, para un total de seis comparaciones y tres copias.

```sh
node src/catalogo.js
node --test
```

El reporte muestra una consulta de cada tipo y tres casos por ISBN. El ISBN repetido devuelve cuatro copias en cuatro sedes, el segundo ISBN devuelve una copia y la consulta por `9790000000000` devuelve cero. Los ISBN generados y los conteos de las consultas exitosas dependen de los datos de cada ejecución.

## MiniReto 5 — Bubble Sort

### Objective

Implement Bubble Sort to organize the Colombian literature catalog by publication year, from oldest to newest, and measure comparisons and swaps.

### Implemented algorithms

- **Original Bubble Sort:** Uses nested loops to compare neighboring elements and exchange them when necessary.
- **Optimized Bubble Sort:** Uses a Boolean flag to detect whether a complete pass occurred without swaps. If no swaps occur, the algorithm terminates early.
- **Comparator:** `byYear(a, b)` sorts books in ascending publication-year order.

Both versions create a copy of the input array, preserving the original order.

### Trace of the first two passes

Original sample:

`[1967, 1924, 2006, 2004, 1999, 2007, 1988, 2002]`

**Pass 1**

Result: `[1924, 1967, 2004, 1999, 2006, 1988, 2002, 2007]`

Comparisons: 7  
Swaps: 5

**Pass 2**

| Step | Compared values | Swap? |
|---|---|---|
| 1 | 1924 and 1967 | No |
| 2 | 1967 and 2004 | No |
| 3 | 2004 and 1999 | Yes |
| 4 | 2004 and 2006 | No |
| 5 | 2006 and 1988 | Yes |
| 6 | 2006 and 2002 | Yes |

Result: `[1924, 1967, 1999, 2004, 1988, 2002, 2006, 2007]`

Comparisons: 6  
Swaps: 3

### Performance measurements

Measured with `node src/medirOrdenamiento.js` on 1,000 books generated with seed 6. Both versions returned the same stable order as the reference for all three inputs.

| State | Version | Comparisons | Swaps |
|---|---|---:|---:|
| Random | Original | 499,500 | 244,644 |
| Random | Optimized | 499,409 | 244,644 |
| Sorted | Original | 499,500 | 0 |
| Sorted | Optimized | 999 | 0 |
| Reversed | Original | 499,500 | 495,563 |
| Reversed | Optimized | 499,497 | 495,563 |

### Time complexity

**Original Bubble Sort**

Best case: O(n²)  
Worst case: O(n²)

The original version makes the same number of comparisons regardless of whether the array is already sorted.

**Optimized Bubble Sort**

Best case: O(n)  
Worst case: O(n²)

When the array is already sorted, the algorithm completes only one pass, performing n − 1 comparisons.

For reversed or heavily disordered data, the algorithm may still require a quadratic number of comparisons.

### Conclusion

Bubble Sort is simple to implement and understand, but its quadratic worst-case complexity makes it inefficient for large catalogs.

The early-exit optimization improves performance substantially when the data is already sorted or nearly sorted, without changing the final sorting result.

## MiniReto 6 — Selection Sort e Insertion Sort

### Trazas por año

Entrada de ambos algoritmos: `[2006, 1967, 2004, 1924, 1999]`.

Selection Sort busca el mínimo de la parte pendiente y lo coloca al inicio de esa parte.

| Pasada | Mínimo | Arreglo al terminar | Comparaciones | Intercambios |
|---:|---:|---|---:|---:|
| 1 | 1924 | `[1924, 1967, 2004, 2006, 1999]` | 4 | 1 |
| 2 | 1967 | `[1924, 1967, 2004, 2006, 1999]` | 3 | 0 |
| 3 | 1999 | `[1924, 1967, 1999, 2006, 2004]` | 2 | 1 |
| 4 | 2004 | `[1924, 1967, 1999, 2004, 2006]` | 1 | 1 |
| **Total** | | | **10** | **3** |

Insertion Sort toma el siguiente año y desplaza a la derecha los años mayores antes de insertarlo en el prefijo ordenado.

| Pasada | Año insertado | Arreglo al terminar | Comparaciones | Desplazamientos | Reinserciones |
|---:|---:|---|---:|---:|---:|
| 1 | 1967 | `[1967, 2006, 2004, 1924, 1999]` | 1 | 1 | 1 |
| 2 | 2004 | `[1967, 2004, 2006, 1924, 1999]` | 2 | 1 | 1 |
| 3 | 1924 | `[1924, 1967, 2004, 2006, 1999]` | 3 | 3 | 1 |
| 4 | 1999 | `[1924, 1967, 1999, 2004, 2006]` | 3 | 2 | 1 |
| **Total** | | | **9** | **7** | **4** |

### Resultados con 2 000 libros

```sh
node src/medirOrdenamientoMiniReto6.js
```

Los cuatro estados usan los mismos libros generados con semilla 6. El orden es ascendente por año y, en los empates, por ISBN. Para el estado casi ordenado se intercambiaron cinco pares adyacentes disjuntos cerca del final. Las 12 ejecuciones devolvieron la secuencia completa esperada.

Cada llamada al comparador cuenta una vez. Cada intercambio suma dos escrituras en el arreglo. Cada desplazamiento y cada reinserción suman una. La copia inicial queda fuera de las mediciones. Inserción cuenta una reinserción cuando la clave cambia de posición.

| Estado | Algoritmo | Comparaciones | Intercambios | Desplazamientos | Reinserciones | Escrituras |
|---|---|---:|---:|---:|---:|---:|
| Aleatorio | Burbuja optimizada | 1 997 109 | 1 007 209 | 0 | 0 | 2 014 418 |
| Aleatorio | Selección | 1 999 000 | 1 989 | 0 | 0 | 3 978 |
| Aleatorio | Inserción | 1 009 204 | 0 | 1 007 209 | 1 991 | 1 009 200 |
| Ordenado | Burbuja optimizada | 1 999 | 0 | 0 | 0 | 0 |
| Ordenado | Selección | 1 999 000 | 0 | 0 | 0 | 0 |
| Ordenado | Inserción | 1 999 | 0 | 0 | 0 | 0 |
| Invertido | Burbuja optimizada | 1 999 000 | 1 999 000 | 0 | 0 | 3 998 000 |
| Invertido | Selección | 1 999 000 | 1 000 | 0 | 0 | 2 000 |
| Invertido | Inserción | 1 999 000 | 0 | 1 999 000 | 1 999 | 2 000 999 |
| Casi ordenado | Burbuja optimizada | 3 997 | 5 | 0 | 0 | 10 |
| Casi ordenado | Selección | 1 999 000 | 5 | 0 | 0 | 10 |
| Casi ordenado | Inserción | 2 004 | 0 | 5 | 5 | 10 |

- **¿Cuál hizo menos intercambios?** Inserción hizo cero porque mueve elementos mediante desplazamientos y reinserciones. Entre los algoritmos que intercambian posiciones, selección hizo menos en los estados aleatorio e invertido y empató con burbuja en los otros dos. Selección realiza como máximo un intercambio por pasada y registró el menor número de escrituras en los estados aleatorio e invertido.
- **¿Cuál fue más eficiente con el catálogo casi ordenado?** Inserción hizo menos comparaciones. Los tres algoritmos hicieron diez escrituras. Inserción recorre el prefijo hacia atrás solo hasta ubicar cada clave. Cada inversión añade un desplazamiento.
- **¿Por qué selección siempre hizo 1 999 000 comparaciones?** Examina todas las posiciones pendientes para hallar el mínimo en cada pasada. La suma es `(n - 1) + (n - 2) + … + 1 = n(n - 1)/2` en cualquier orden inicial para un tamaño fijo.
- **¿Por qué los tres tienen peor caso O(n²)?** En orden invertido, burbuja optimizada intercambia en cada pasada y recorre tramos de longitud decreciente. Inserción recorre todo el prefijo para cada clave, con longitudes de 1 a `n - 1`. Selección siempre recorre el resto del arreglo. En los tres casos la suma de comparaciones crece cuadráticamente.

## MiniReto 7 — Orden por autor y título

La muestra empieza en este orden: Delirio, Cobro de sangre, Dulce compañía, Buda Blues y La novia oscura. Ejecuta `node src/probarEstabilidad.js` para reproducir los resultados. Cada intercambio suma dos escrituras. Cada desplazamiento o reinserción suma una.

### Una ordenación por autor y título

`byAuthorAndTitle` (`porAutorYTitulo`) ordena primero por autor y usa el título para desempatar. Los tres algoritmos devuelven Delirio → Dulce compañía → La novia oscura (Laura Restrepo) → Buda Blues → Cobro de sangre (Mario Mendoza).

| Algoritmo | Comparaciones | Intercambios | Desplazamientos | Reinserciones | Escrituras |
|---|---:|---:|---:|---:|---:|
| Burbuja optimizada | 9 | 4 | 0 | 0 | 8 |
| Selección | 10 | 2 | 0 | 0 | 4 |
| Inserción | 8 | 0 | 4 | 3 | 7 |

### Dos ordenaciones sucesivas

En la primera etapa, los tres algoritmos obtienen Buda Blues → Cobro de sangre → Delirio → Dulce compañía → La novia oscura. En la segunda etapa, el comparador solo mira el autor. Los tres colocan los títulos de Laura Restrepo al principio en el mismo orden: Delirio → Dulce compañía → La novia oscura.

| Algoritmo | Comparaciones por título | Escrituras por título | Comparaciones por autor | Escrituras por autor | Orden final de los títulos de Mario Mendoza |
|---|---:|---:|---:|---:|---|
| Burbuja optimizada | 10 | 8 | 9 | 12 | Buda Blues → Cobro de sangre |
| Selección | 10 | 4 | 10 | 6 | Cobro de sangre → Buda Blues |
| Inserción | 6 | 6 | 9 | 9 | Buda Blues → Cobro de sangre |

Un ordenamiento es estable si conserva el orden relativo de los elementos que el comparador considera iguales. Burbuja optimizada intercambia vecinos únicamente si están fuera de orden e inserción se detiene ante un empate. Ambas conservan el orden por título dentro de cada autor. En la biblioteca, si una copia de Delirio de la sede Centro aparece antes que una copia de la sede Norte, un ordenamiento estable por autor y título mantiene Centro antes de Norte.

### Traza de selección al ordenar por autor

En selección, la primera pasada por autor empieza con Buda Blues como mínimo provisional.

| Comparación del candidato con el mínimo | Signo | Mínimo después de comparar |
|---|---:|---|
| Cobro de sangre con Buda Blues | 0 | Buda Blues |
| Delirio con Buda Blues | −1 | Delirio |
| Dulce compañía con Delirio | 0 | Delirio |
| La novia oscura con Delirio | 0 | Delirio |

Al cerrar la primera pasada, selección intercambia Delirio con Buda Blues. Queda Delirio, Cobro de sangre, Buda Blues, Dulce compañía y La novia oscura. Ese intercambio invierte el orden de los dos libros de Mario Mendoza aunque sus autores comparen como iguales. Las pasadas 2 y 3 colocan Dulce compañía y La novia oscura, respectivamente. La pasada 4 compara Buda Blues con Cobro de sangre, obtiene 0 y mantiene el orden invertido.

### Comparadores reutilizables

`byLoansDescending` (`porPrestamosDesc`) ordena de más a menos préstamos. `reverseComparator` (`invertir`) devuelve un comparador que invoca el original con los argumentos intercambiados.

```js
const { insertionSort, invertir, porAnio } = require("./src/ordenamiento");
const { sortedArray } = insertionSort(books, invertir(porAnio));
```

Con la misma muestra, el resultado es Buda Blues (2009) → Delirio (2004) → Cobro de sangre (2004) → La novia oscura (1999) → Dulce compañía (1995). Inserción conserva el orden inicial de los dos libros de 2004.

## MiniReto 8 — Laboratorio de ordenamiento v0.2

Ejecuté `node src/laboratorio.js` con Node.js v24.22.3 en macOS arm64. Para cada tamaño, los tres algoritmos y `Array.prototype.sort` reciben los mismos libros generados con semilla 6 y usan el mismo comparador por año con desempate por ISBN. El estado casi ordenado conserva el patrón del MiniReto 6 de hasta cinco inversiones adyacentes cerca del final. Se mide la mediana de siete ejecuciones después de una de calentamiento. El tiempo incluye copiar y ordenar el arreglo. La generación y la verificación quedan fuera de la medición. Las 48 filas principales y las nueve adicionales dieron `OK`.

### Efecto de duplicar el tamaño

Medianas en milisegundos sobre el catálogo invertido. Los factores indican cuánto se multiplicó el tiempo en cada duplicación, de izquierda a derecha.

| Algoritmo | 500 | 1.000 | 2.000 | 4.000 | Factores al duplicar |
|---|---:|---:|---:|---:|---|
| Burbuja optimizada | 0,4554 | 1,7961 | 7,0485 | 28,7190 | 3,94× · 3,92× · 4,07× |
| Selección | 0,5590 | 2,4252 | 11,5476 | 48,6245 | 4,34× · 4,76× · 4,21× |
| Inserción | 0,3405 | 1,3194 | 5,4755 | 22,0670 | 3,87× · 4,15× · 4,03× |
| `Array.prototype.sort` | 0,0088 | 0,0174 | 0,0456 | 0,1504 | 1,98× · 2,62× · 3,30× |

En orden invertido, cada algoritmo básico hizo 124.750, 499.500, 1.999.000 y 7.998.000 comparaciones. Son los valores de `n(n - 1) / 2`. Al pasar de `n` a `2n`, la razón de comparaciones es `2(2n - 1) / (n - 1)` y se acerca a cuatro. Los tiempos de los tres algoritmos básicos crecieron aproximadamente con ese factor, como se espera de O(n²) en este caso. Los tiempos dependen de la máquina y de la ejecución.

El estado inicial cambia el costo. Con el catálogo casi ordenado, al pasar de 2.000 a 4.000 libros, Inserción pasó de 2.004 a 4.004 comparaciones y de 0,0273 a 0,0549 ms, con cinco desplazamientos en ambos tamaños. Burbuja optimizada pasó de 3.997 a 7.997 comparaciones. Selección siguió haciendo 1.999.000 y 7.998.000 comparaciones, porque busca el mínimo en todo el tramo pendiente en cada pasada.

### Recomendaciones para la red

Mediciones adicionales del mismo laboratorio. La entrada casi ordenada de 10.000 libros aproxima un catálogo con pocas inversiones locales. La entrada aleatoria de 20 libros aproxima una lista de exhibición recién seleccionada.

| Libros y estado | Burbuja optimizada (ms) | Selección (ms) | Inserción (ms) | `sort` (ms) |
|---|---:|---:|---:|---:|
| 10.000, aleatorio | 632,7683 | 103,8455 | 70,7290 | 2,1563 |
| 10.000, casi ordenado | 0,3593 | 107,6128 | 0,1987 | 0,2520 |
| 20, aleatorio | 0,0039 | 0,0005 | 0,0026 | 0,0008 |

- **Reordenamiento nocturno de 10.000 libros.** Usar `Array.prototype.sort` como opción de v0.2. Con datos aleatorios tardó 2,1563 ms frente a los 70,7290 ms del mejor algoritmo básico en ese escenario, Inserción. Incluso Inserción necesitó 25.242.955 comparaciones.
- **Inserción diaria.** Usar Inserción cuando el catálogo conserva su orden y las llegadas requieren pocos desplazamientos. Con 10.000 libros casi ordenados hizo 10.004 comparaciones y cinco desplazamientos en 0,1987 ms. Si los libros nuevos se agregan al final y deben cruzar gran parte del catálogo, aumentan los desplazamientos. La medición representa inversiones locales.
- **Listas de exhibición de 20 libros.** Usar Inserción para conservar el orden editorial cuando el criterio de exhibición deja empates. En la muestra requirió 114 comparaciones frente a 190 de Selección y tardó 0,0026 ms. Selección fue más rápida en esa corrida por 0,0021 ms. La diferencia absoluta es pequeña y el MiniReto 7 muestra cómo sus intercambios pueden alterar el orden de títulos empatados por autor.

## MiniReto 9 — Merge Sort

### Merge Sort con comparador contado

`mergeSort` divide el arreglo con `slice`, ordena ambas mitades recursivamente y las combina sin usar `sort`. Cuando el comparador devuelve cero, `merge` toma primero el elemento de la izquierda y conserva el orden relativo de los empates. `measureMergeSort` devuelve `{ sortedArray, comparisons }` e incrementa el contador una vez por llamada al comparador. Agregar la cola restante de una mitad no requiere comparaciones.

### Árbol de división y fusión

Cada flecha muestra la fusión de los resultados de los dos hijos. El número entre paréntesis cuenta únicamente las comparaciones de ese nodo. Las hojas se devuelven con cero comparaciones.

```text
[2006,1967,2004,1924,1999,2007,1988,2002] → [1924,1967,1988,1999,2002,2004,2006,2007] (7)
├── [2006,1967,2004,1924] → [1924,1967,2004,2006] (3)
│   ├── [2006,1967] → [1967,2006] (1)
│   │   ├── [2006]
│   │   └── [1967]
│   └── [2004,1924] → [1924,2004] (1)
│       ├── [2004]
│       └── [1924]
└── [1999,2007,1988,2002] → [1988,1999,2002,2007] (3)
    ├── [1999,2007] → [1999,2007] (1)
    │   ├── [1999]
    │   └── [2007]
    └── [1988,2002] → [1988,2002] (1)
        ├── [1988]
        └── [2002]
```

La mitad izquierda hace cinco comparaciones en total. Después de ordenar cada pareja con una comparación, enfrenta 1967 con 1924, 1967 con 2004 y 2006 con 2004. Agrega 2006 al final. La mitad derecha hace otras cinco. Su fusión compara 1999 con 1988, 1999 con 2002 y 2007 con 2002, y agrega 2007 al final. La fusión final extrae 1924, 1967, 1988, 1999, 2002, 2004 y 2006, en ese orden, y agrega 2007. El total del árbol es de 17 comparaciones.

### Comparaciones en catálogos generados

El laboratorio usa semilla 6 y ordena por año, con ISBN como desempate. Las tres salidas coincidieron con la referencia de `Array.prototype.sort` y los conteos quedaron por debajo de `n × log₂(n)`.

| Libros | Comparaciones | n × log₂(n) |
|---:|---:|---:|
| 1.000 | 8.733 | 9.965,78 |
| 10.000 | 120.451 | 132.877,12 |
| 100.000 | 1.536.256 | 1.660.964,05 |

Cada nivel de fusiones procesa O(n) elementos y el árbol tiene O(log n) niveles. El tiempo total es O(n log n). Las copias de las mitades y los arreglos de fusión ocupan O(n) espacio auxiliar máximo, incluida una pila recursiva de O(log n).

### Estabilidad con cinco libros

Al ordenar primero por título, el resultado fue *Buda Blues → Cobro de sangre → Delirio → Dulce compañía → La novia oscura* (7 comparaciones). Al ordenar esa salida solo por autor, Laura Restrepo conservó *Delirio → Dulce compañía → La novia oscura* y Mario Mendoza conservó *Buda Blues → Cobro de sangre* (6 comparaciones). El resultado coincidió con la ordenación directa por autor y título. `node src/probarEstabilidad.js` comprueba ambos pasos.

### Tiempo con 4.000 libros en orden aleatorio

Los cuatro algoritmos recibieron el mismo catálogo y comparador. Los tiempos son medianas de siete ejecuciones por algoritmo después de una de calentamiento, en Node.js v24.22.3 y macOS arm64. Se cronometró la ordenación completa con copia y conteo de comparaciones. La generación y la verificación quedaron fuera del intervalo medido.

| Algoritmo | Comparaciones | Mediana (ms) |
|---|---:|---:|
| Burbuja optimizada | 7.991.330 | 102,8519 |
| Selección | 7.998.000 | 17,6500 |
| Inserción | 4.087.462 | 11,6039 |
| Merge Sort | 42.902 | 1,1946 |

Merge Sort fue el más rápido de los cuatro en esta ejecución. La referencia nativa, medida sin contador de comparaciones, registró 0,7003 ms. Los tiempos pueden variar entre ejecuciones. Las 64 filas principales y las 12 adicionales del laboratorio dieron `OK`.

## MiniReto 10 — Quick Sort

### Primera partición de Lomuto

Los índices empiezan en cero. En `[2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002]`, el pivote es 2002 (índice 7) e `i` empieza en −1. Cada valor menor o igual al pivote incrementa `i` y se intercambia con el valor en esa posición.

| Paso | Comparación con 2002 | i después | Intercambio por índice | Arreglo después del paso |
|---|---|---:|---|---|
| j = 0 | 2006 > 2002 | −1 | — | [2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002] |
| j = 1 | 1967 ≤ 2002 | 0 | 0 ↔ 1 | [1967, 2006, 2004, 1924, 1999, 2007, 1988, 2002] |
| j = 2 | 2004 > 2002 | 0 | — | [1967, 2006, 2004, 1924, 1999, 2007, 1988, 2002] |
| j = 3 | 1924 ≤ 2002 | 1 | 1 ↔ 3 | [1967, 1924, 2004, 2006, 1999, 2007, 1988, 2002] |
| j = 4 | 1999 ≤ 2002 | 2 | 2 ↔ 4 | [1967, 1924, 1999, 2006, 2004, 2007, 1988, 2002] |
| j = 5 | 2007 > 2002 | 2 | — | [1967, 1924, 1999, 2006, 2004, 2007, 1988, 2002] |
| j = 6 | 1988 ≤ 2002 | 3 | 3 ↔ 6 | [1967, 1924, 1999, 1988, 2004, 2007, 2006, 2002] |
| Pivote | — | 3 | 4 ↔ 7 | [1967, 1924, 1999, 1988, 2002, 2007, 2006, 2004] |

La primera partición hace siete comparaciones y devuelve el índice 4. Los tramos pendientes son los índices 0–3 y 5–7.

### Mediciones con 10.000 libros

Ejecuté `node src/laboratorio.js` en Node.js v24.22.3, macOS arm64. El catálogo usa semilla 6 y el comparador ordena por año y desempata por ISBN. En la variante aleatoria, cada ejecución reinicia la secuencia de pivotes con semilla 9. Los tiempos son medianas de siete ejecuciones después de una de calentamiento e incluyen la copia, el conteo de comparaciones y la ordenación. La generación y la verificación quedan fuera del intervalo. Las 118 filas con verificación dieron `OK`.

| Entrada | Variante | Comparaciones | Mediana (ms) |
|---|---|---:|---:|
| Aleatoria | Último elemento | 155.498 | 2,0804 |
| Aleatoria | Pivote aleatorio | 152.967 | 2,3472 |
| Ordenada | Último elemento | 49.995.000 | 289,4252 |
| Ordenada | Pivote aleatorio | 156.948 | 1,5715 |

Con la entrada ordenada, el último elemento es siempre el máximo de su tramo. Lomuto hace 9.999 + 9.998 + … + 1 = 49.995.000 comparaciones. En esa misma entrada, el pivote aleatorio hizo unas 319 veces menos comparaciones y tardó unas 184 veces menos en esta corrida. En la entrada aleatoria, la variante de pivote aleatorio hizo 2.531 comparaciones menos y tardó 0,2668 ms más.

La versión inicial, con dos llamadas recursivas por partición, produjo `RangeError: Maximum call stack size exceeded` al probarla en Node.js con 10.000 enteros ascendentes. Ambas variantes finales llaman recursivamente al tramo menor e iteran sobre el mayor. Así la pila queda acotada a O(log n) y el caso ordenado con pivote fijo conserva todo su trabajo cuadrático.

### Estabilidad con los libros del MiniReto 7

`node src/probarEstabilidad.js` ordena los cinco libros primero por título. Quick Sort con pivote fijo obtiene *Buda Blues → Cobro de sangre → Delirio → Dulce compañía → La novia oscura* en nueve comparaciones. La segunda pasada compara solo el autor:

| Paso de la primera partición | Títulos en el arreglo |
|---|---|
| Pivote: La novia oscura (Laura Restrepo) | Buda Blues → Cobro de sangre → Delirio → Dulce compañía → La novia oscura |
| Buda Blues y Cobro de sangre son de Mario Mendoza y quedan fuera del tramo izquierdo | Buda Blues → Cobro de sangre → Delirio → Dulce compañía → La novia oscura |
| Delirio empata con el pivote y se intercambia con Buda Blues | Delirio → Cobro de sangre → Buda Blues → Dulce compañía → La novia oscura |
| Dulce compañía empata con el pivote y se intercambia con Cobro de sangre | Delirio → Dulce compañía → Buda Blues → Cobro de sangre → La novia oscura |
| El pivote se intercambia con Buda Blues y queda en el índice 2 | Delirio → Dulce compañía → La novia oscura → Cobro de sangre → Buda Blues |

La inversión de los títulos de Mario Mendoza se produce en el último intercambio. Los dos tramos de longitud 2 contienen empates y conservan ese orden durante sus propias particiones. La pasada por autor termina con seis comparaciones. Merge Sort conserva *Buda Blues → Cobro de sangre* dentro del autor, igual que al ordenar directamente por autor y título. Un comparador que incluye el título como desempate puede producir el orden buscado con Quick Sort, aunque el algoritmo sigue siendo inestable. La variante aleatoria también puede invertir empates. La prueba con los libros A y B del mismo año y C de un año posterior fuerza el primer elemento como pivote y devuelve B → A → C.

### Complejidad

| Implementación | Mejor tiempo | Tiempo promedio | Peor tiempo | Espacio auxiliar | Estable |
|---|---|---|---|---|---|
| Quick Sort, último pivote | Θ(n log n) | Θ(n log n) para permutaciones uniformes de claves distintas | Θ(n²) | O(log n) de pila al particionar, O(n) con la copia | No |
| Quick Sort in-place, pivote aleatorio | Θ(n log n) | Θ(n log n) esperado para claves distintas | Θ(n²) | O(log n) de pila, O(n) en el envoltorio de medición con copia | No |
| Merge Sort del repositorio | Θ(n log n) | Θ(n log n) | Θ(n log n) | O(n) de arreglos auxiliares y O(log n) de pila | Sí |

Los mejores casos de Quick Sort tienen particiones equilibradas. Con pivote aleatorio, las particiones extremas siguen siendo posibles. Si todas las claves empatan, la regla `<=` de Lomuto genera una partición extrema en cada paso, incluso con pivote aleatorio. Merge Sort divide por la mitad y procesa todos los niveles. Al fusionar, toma primero el elemento de la mitad izquierda cuando hay empate.

## MiniReto 11 — Top-K y autocompletado

### Top-K de préstamos

`topPrestados` (`topBorrowed`) ordena una copia con Merge Sort y devuelve los primeros `k` libros. `topPrestadosSeleccion` (`topBorrowedSelection`) recorre las posiciones pendientes para elegir el siguiente libro más prestado. El índice original desempata en selección y Merge Sort conserva el mismo orden por estabilidad. El catálogo original se conserva en ambos casos. Un límite positivo fraccionario se trunca, los límites mayores que el catálogo devuelven todos los libros disponibles en orden y un límite menor que uno o `NaN` devuelve un arreglo vacío.

`node src/medirTopPrestados.js` usó un único catálogo de 10.000 libros con semilla 6 en Node.js v24.22.3, macOS arm64. Cada mediana corresponde a siete llamadas después de una de calentamiento. Los tiempos incluyen el trabajo completo de cada función. La generación del catálogo, la ordenación de referencia y las verificaciones quedaron fuera del intervalo medido. Cada salida se comprobó por longitud, préstamos descendentes e identidad de cada libro frente a una ordenación nativa estable.

| k | Merge Sort (ms) | Selección parcial (ms) | Préstamos del primero | Préstamos del último | Verificación |
|---:|---:|---:|---:|---:|:---:|
| 10 | 2,7575 | 0,7719 | 500 | 500 | OK |
| 5.000 | 2,7527 | 268,1924 | 500 | 253 | OK |

Merge Sort tarda O(n log n) y usa O(n) espacio auxiliar. La selección parcial tarda O(k × n) para `1 ≤ k ≤ n` y usa O(n) espacio auxiliar para los índices. En esta ejecución, con `k = 10`, selección hizo 99.945 comparaciones y tardó menos que ordenar todo el catálogo. Con `k = 5.000`, recorrió suficientes tramos para llegar a 37.497.500 comparaciones y tardó más. Los tiempos dependen de la máquina y de la ejecución.

### Autocompletado por prefijo

Se prepara una copia ordenada con `mergeSort(books, porTitulo)`. `normalizarTexto` descompone el texto con NFD, elimina las marcas combinantes del bloque U+0300 a U+036F y convierte a minúsculas. Así, `Ñ` y `n` coinciden. Los signos y los espacios se mantienen. `porTitulo` y `primeraPosicionPrefijo` comparan las cadenas normalizadas por unidades UTF-16, de modo que las coincidencias de `startsWith` quedan contiguas. La colación española puede tratar como equivalentes cadenas que tienen distintos prefijos literales, por ejemplo con un guion blando intercalado.

`primeraPosicionPrefijo` devuelve el primer índice con una clave igual o mayor que el prefijo, o la longitud del catálogo si todas son menores. `autocompletar` recorre las coincidencias consecutivas hasta alcanzar el límite o encontrar el primer título que ya no coincide. Un prefijo vacío devuelve los primeros títulos hasta el límite. Las pruebas cubren prefijos frecuentes, únicos y ausentes, títulos equivalentes por acentos o mayúsculas, puntuación, espacios, catálogos vacíos y límites de resultados.

La preparación hace O(n log n) comparaciones y se reutiliza mientras se conserve el orden de los títulos. Cada consulta sobre el catálogo preordenado hace O(log n + k) operaciones sobre cadenas, donde `k` es el número de resultados devueltos. El recorrido puede examinar un título adicional. La normalización, la comparación y `startsWith` también dependen de la longitud de los textos. Si L acota la longitud de los títulos y del prefijo, el tiempo se acota por O(L × n log n) para preparar el catálogo y O(L × (log n + k + 1)) para consultar.

El [README](README.md#minireto-11--top-k-y-autocompletado) incluye las instrucciones de uso, pruebas y medición.

## Laboratorio de lanzamiento v1.0

El laboratorio v1.0 prueba Burbuja optimizada, Selección, Inserción, Merge Sort y Quick Sort con pivote aleatorio sobre 1.000 y 10.000 libros. Con 100.000 ejecuta Merge Sort y Quick Sort aleatorio. Para cada tamaño comprueba entradas aleatorias, ordenadas, invertidas y casi ordenadas. Agrega una lista aleatoria de 20 libros para evaluar la exhibición. El comparador usa año e ISBN como desempate, con comparación lexicográfica para los ISBN sintéticos de longitud fija. Cada salida medida se verifica contra la referencia nativa por longitud, orden e identidad de los registros. Las 53 filas dieron `OK`.

Medición en Node.js v24.22.3 sobre macOS arm64, con semillas 6 para el catálogo y 9 para los pivotes. Se midieron siete ejecuciones tras un calentamiento. La generación y la verificación quedaron fuera del cronómetro. Con 100.000 libros se obtuvieron estos tiempos.

| Entrada | Merge Sort mediana (ms) | Merge Sort máximo (ms) | Quick Sort aleatorio mediana (ms) | Quick Sort aleatorio máximo (ms) |
|---|---:|---:|---:|---:|
| Aleatoria | 50,4280 | 69,9137 | 40,8893 | 55,4487 |
| Ordenada | 39,1794 | 42,3880 | 28,0246 | 36,8710 |
| Invertida | 42,1060 | 60,0048 | 31,0245 | 32,1532 |
| Casi ordenada | 38,2024 | 42,6168 | 25,9732 | 27,4480 |

Todas las ejecuciones medidas de ambos algoritmos con 100.000 libros quedaron por debajo de un segundo. Las mediciones históricas de los MiniRetos 8, 9 y 10 corresponden a sus versiones del laboratorio.

## MiniReto 12 — Lanzamiento de Libro Abierto v1.0

`node src/catalogo.js` presenta la red con un catálogo sintético de 10.003 registros, incluidas tres copias en sedes adicionales. Prepara dos vistas con Merge Sort para buscar copias por ISBN y sugerir títulos por prefijo mediante búsqueda binaria. La demostración conserva las consultas lineales de título, autor y subcadena, obtiene los diez libros con más préstamos, muestra una vista previa del inventario por autor y título y ordena una exhibición de 20 libros por año con Inserción estable. La prueba de la demostración desactiva `Array.prototype.sort` en el proceso que ejecuta el catálogo.

### Cierre de los 12 MiniRetos

| MiniReto | Trabajo de la semana | Commit principal |
|---:|---|---|
| 1 | Modelo de libro, generación de ISBN únicos y exploración de la muestra. | `a45619e` |
| 2 | Búsquedas lineales por título, autor y subcadena con conteos y trazas. | `b209400` |
| 3 | Búsqueda binaria por ISBN en variantes iterativa y recursiva. | `55107f0` |
| 4 | Catálogo v0.1 con duplicados por sede, primera posición y conteo de copias. | `c27ad68` |
| 5 | Burbuja simple y optimizada, con comparaciones, intercambios y primeras pasadas. | `8f5f7a4` |
| 6 | Selección e Inserción, con trazas y comparación de cuatro estados de entrada. | `cb8a48a` |
| 7 | Comparadores compuestos e invertidos, y experimento de estabilidad al ordenar en dos pasadas. | `cbd4701` |
| 8 | Laboratorio v0.2, mediciones y recomendaciones para la red. | `863495a` |
| 9 | Merge Sort estable, árbol de fusión y mediciones de crecimiento. | `61a8027` |
| 10 | Quick Sort con pivotes fijo y aleatorio, traza de Lomuto y comparación de estabilidad. | `b954983` |
| 11 | Ranking Top-K, autocompletado por prefijo y mediciones con 10.000 libros. | `0bb9e19` |
| 12 | Demostración integrada, laboratorio final, documentación de producto y lanzamiento. | `8eacc39` (`v1.0`) |

La numeración sigue el mapa final. Los títulos históricos de `61a8027`, `b954983` y `0bb9e19` conservan la numeración anterior. El commit adicional `881028e` preparó el laboratorio de lanzamiento antes de la integración final.
