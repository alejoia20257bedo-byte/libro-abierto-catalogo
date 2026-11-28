# Revisión de la entrega de Libro Abierto v1.0

La revisión sigue el mapa final de los 12 MiniRetos. El catálogo puede ejecutarse con `node src/catalogo.js`, el laboratorio con `node src/laboratorio.js` y las pruebas con `node --test`. El proyecto funciona sin instalar dependencias. El código y las salidas de consola están en inglés, con los nombres originales de los archivos y de las obras.

## Cobertura del mapa

| MiniReto | Evidencia en el producto y la bitácora | Commit principal |
|---|---|---|
| 1. Estantería digital | `src/generador.js` genera 10.000 ISBN únicos para la demo. `src/explorar.js` resume la muestra. | `a45619e` |
| 2. Buscar sin orden | `src/busqueda.js` implementa título exacto, autor y subcadena con conteos. | `b209400` |
| 3. Buscar en orden | `src/busquedaBinaria.js` tiene búsqueda ISBN iterativa y recursiva. La consulta de copias localiza la primera coincidencia y recorre el grupo contiguo. | `55107f0` |
| 4. Libro Abierto v0.1 | `src/catalogo.js` integra las consultas. La bitácora conserva la tabla de decisiones por tipo de búsqueda. | `c27ad68` |
| 5. Bubble Sort | Las dos variantes ordenan por año. `src/medirOrdenamiento.js` compara y verifica ambas en tres estados. | `8f5f7a4` |
| 6. Selección e inserción | `src/medirOrdenamientoMiniReto6.js` contrasta los costos según el estado de la entrada. Inserción ordena la exhibición final. | `cb8a48a` |
| 7. Comparadores y estabilidad | `src/probarEstabilidad.js` reproduce las trazas. El catálogo ofrece el inventario por autor y título. | `cbd4701` |
| 8. Libro Abierto v0.2 | El laboratorio original incluye mediciones y recomendaciones. El README actualiza las tres decisiones con los algoritmos avanzados. | `863495a` |
| 9. Merge Sort | Ordenamiento estable de las vistas por ISBN y título, del inventario y del ranking completo. | `61a8027` |
| 10. Quick Sort y el pivote | La bitácora analiza el peor caso con pivote fijo. El laboratorio final mide la variante aleatoria. La variante in-place se exporta para quien pueda modificar el arreglo. | `b954983` |
| 11. Más prestados y autocompletar | Top-K admite dos estrategias. El autocompletado adapta la búsqueda binaria a una cota inferior y recorre las coincidencias de prefijo. | `0bb9e19` |
| 12. Libro Abierto v1.0 | Demo, laboratorio final de cinco algoritmos, README de producto y cierre de la bitácora. | `8eacc39` |

Los doce commits principales pertenecen al historial de `v1.0`. Algunos títulos históricos usan la numeración anterior. `881028e` es una preparación adicional del laboratorio final. La etiqueta identifica el lanzamiento original y los cambios de esta revisión están en el árbol de trabajo.

## Implementaciones de esta revisión

- **Inventario integrado.** `createCatalog().listInventory()` usa `mergeSort(books, byAuthorAndTitle)` al solicitar la lista. Devuelve todos los registros en una copia estable, con las copias por sede y los empates en su orden original. La demo presenta los primeros cinco registros. La prueba de integración compara las referencias de los libros en cada posición y comprueba que la lista original conserva su orden.
- **Medición reproducible de burbuja.** `src/medirOrdenamiento.js` genera una sola muestra de 1.000 libros con semilla 6 y deriva de ella las entradas ordenada e invertida. Comprueba que ambas variantes devuelven exactamente la secuencia estable esperada. Los conteos sustituyen los campos pendientes de la bitácora. En la entrada ordenada, la versión optimizada hace 999 comparaciones frente a 499.500 de la original.
- **Trazabilidad.** La bitácora separa el laboratorio v0.2 de Merge Sort, alinea los números de Quick Sort y Top-K con el mapa final e identifica los commits correspondientes. El README documenta el inventario y enlaza los experimentos con su numeración corregida.

## Verificación

La prueba de integración de la demo ejecuta el catálogo con `Array.prototype.sort` desactivado. Los scripts de medición usan el ordenamiento nativo como referencia externa a los algoritmos medidos.

En esta revisión se ejecutaron la demo y las 35 pruebas. Las 53 filas del laboratorio dieron `OK`. En Node.js v24.22.3 sobre macOS arm64, los máximos observados entre los cuatro estados de 100.000 libros fueron 53,8255 ms para Merge Sort y 34,0404 ms para Quick Sort con pivote aleatorio.
