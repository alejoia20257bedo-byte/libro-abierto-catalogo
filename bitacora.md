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
