const { generarCatalogo } = require("./generador");
const { buscarPorTitulo, buscarPorAutor, buscarPorPalabra } = require("./busqueda");
const { ordenarPorISBN, buscarCopiasPorISBN } = require("./busquedaBinaria");

// Build the catalog and expose queries over its original and ISBN-ordered views.
function crearCatalogo({ duplicateCount = 3 } = {}) {
    const libros = generarCatalogo(10000, { duplicateCount });
    const librosOrdenados = ordenarPorISBN(libros);

    return {
        libros,
        librosOrdenados,
        // Find the first book with the requested title.
        porTitulo: titulo => buscarPorTitulo(libros, titulo),
        // Collect books by the requested author.
        porAutor: autor => buscarPorAutor(libros, autor),
        // Collect books whose titles contain the query.
        porPalabra: palabra => buscarPorPalabra(libros, palabra),
        // Find all copies of the requested ISBN in the ordered catalog.
        porISBN: isbn => buscarCopiasPorISBN(librosOrdenados, isbn)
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

    console.log(`Libro Abierto v0.1 · ${catalogo.libros.length} registros`);
    console.log("Comparaciones por ISBN: total (búsqueda binaria + recorrido).");
    // Convert each result row into an object with named table columns.
    console.table(filas.map(([Tipo, Consulta, Algoritmo, Resultado, Comparaciones]) => ({
        Tipo, Consulta, Algoritmo, Resultado, Comparaciones
    })));
}

if (require.main === module) {
    mostrarReporte();
}

module.exports = { crearCatalogo };
