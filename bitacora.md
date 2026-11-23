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
