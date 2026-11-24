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
| ISBN | Cero o una | Cada ISBN es único dentro del catálogo. |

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
