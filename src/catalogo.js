const { generarCatalogo } = require("./generador");
const { buscarPorTitulo, buscarPorAutor, buscarPorPalabra } = require("./busqueda");
const { ordenarPorISBN, buscarCopiasPorISBN } = require("./busquedaBinaria");

const { mergeSort, porTitulo, topPrestados, autocompletar, insertionSort, porAnio } = require("./ordenamiento");

// Build the catalog and prepare its ISBN and title indexes once.
function crearCatalogo({ duplicateCount = 3 } = {}) {
    const libros = generarCatalogo(10000, { duplicateCount });
    const librosOrdenados = ordenarPorISBN(libros);
    const librosPorTitulo = mergeSort(libros, porTitulo);

    return {
        libros,
        librosOrdenados,
        librosPorTitulo,
        // Find the first book with the requested title.
        porTitulo: titulo => buscarPorTitulo(libros, titulo),
        // Collect books by the requested author.
        porAutor: autor => buscarPorAutor(libros, autor),
        // Collect books whose titles contain the query.
        porPalabra: palabra => buscarPorPalabra(libros, palabra),
        // Find all copies of the requested ISBN in the ordered catalog.
        porISBN: isbn => buscarCopiasPorISBN(librosOrdenados, isbn),
        topPrestados: k => topPrestados(libros, k),
        autocompletar: (prefijo, max) => autocompletar(librosPorTitulo, prefijo, max),
        exhibicionPorAnio: seleccion => insertionSort(seleccion, porAnio).sortedArray
    };
}

// Print example catalog queries with their results and comparison counts.
function mostrarReporte() {
    const catalogo = crearCatalogo();
    const [primero, segundo] = catalogo.libros;
    const [palabra] = primero.title.split(" ");
    const titulo = catalogo.porTitulo(primero.title);
    const autor = catalogo.porAutor(primero.author);
    const porPalabra = catalogo.porPalabra(palabra);
    const filas = [
        ["Título", primero.title, "Lineal", titulo.book?.title ?? "Sin coincidencias", titulo.comparisons],
        ["Autor", primero.author, "Lineal", `${autor.books.length} coincidencias`, autor.comparisons],
        ["Palabra", palabra, "Lineal", `${porPalabra.books.length} coincidencias`, porPalabra.comparisons]
    ];

    for (const isbn of [primero.isbn, segundo.isbn, "9790000000000"]) {
        const resultado = catalogo.porISBN(isbn);
        // Extract the branch names from the ISBN matches.
        const sedes = resultado.books.map(book => book.branch).filter(Boolean);
        const detalle = sedes.length ? ` (${sedes.join(", ")})` : "";
        filas.push([
            "ISBN", isbn, "Binaria + recorrido",
            `${resultado.count} ${resultado.count === 1 ? "copia" : "copias"}${detalle}`,
            `${resultado.comparisons} (${resultado.binaryComparisons} + ${resultado.scanComparisons})`
        ]);
    }

    console.log(`Libro Abierto v1.0 · ${catalogo.libros.length} registros`);
    console.log("Comparaciones por ISBN: total (búsqueda binaria + recorrido).");
    // Convert each result row into an object with named table columns.
    console.table(filas.map(([Tipo, Consulta, Algoritmo, Resultado, Comparaciones]) => ({
        Tipo, Consulta, Algoritmo, Resultado, Comparaciones
    })));

    console.log("Top 10 de libros más prestados");
    console.table(catalogo.topPrestados(10).map(({ isbn, title, loans }) => ({
        ISBN: isbn, Título: title, Préstamos: loans
    })));

    console.log("Autocompletado por título (hasta cinco sugerencias)");
    const prefijos = [palabra.slice(0, 2), primero.title.toUpperCase(), "zzz"];
    console.table(prefijos.map(prefijo => {
        const sugerencias = catalogo.autocompletar(prefijo, 5);
        return {
            Prefijo: prefijo,
            Sugerencias: sugerencias.map(book => book.title).join(", ") || "Sin coincidencias"
        };
    }));

    console.log("Catálogo de exhibición · 20 libros ordenados por año");
    console.table(catalogo.exhibicionPorAnio(catalogo.libros.slice(0, 20)).map(({ year, title, author }) => ({
        Año: year, Título: title, Autor: author
    })));
}

if (require.main === module) {
    mostrarReporte();
}

module.exports = { crearCatalogo };
