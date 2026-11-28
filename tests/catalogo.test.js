const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const { generarCatalogo } = require("../src/generador");
const { crearCatalogo } = require("../src/catalogo");
const { buscarPorISBNIterativa, buscarPorISBNRecursiva } = require("../src/busquedaBinaria");

// Check the generated fields and ISBN uniqueness across the full catalog.
test("genera 10 000 libros con ISBN únicos de 13 dígitos", () => {
    const books = generarCatalogo(10000);
    assert.equal(books.length, 10000);

    const ISBNs = new Set();
    for (const book of books) {
        assert.equal(typeof book.isbn, "string");
        assert.match(book.isbn, /^978[0-9]{10}$/);
        assert.match(book.title, /^[a-z]+ [a-z]+$/);
        assert.match(book.author, /^[A-Z][a-z]+ [A-Z][a-z]+$/);
        assert.ok(Number.isInteger(book.year) && book.year >= 1900 && book.year <= 2026);
        assert.ok(Number.isInteger(book.loans) && book.loans >= 0 && book.loans <= 500);
        ISBNs.add(book.isbn);
    }
    assert.equal(ISBNs.size, books.length);
});

// Verify duplicate ISBN retries and both loan-count limits with deterministic random values.
test("reintenta un ISBN repetido y admite los dos extremos de préstamos", t => {
    const values = [0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.999999];
    // Supply predetermined random values in order.
    const random = t.mock.method(Math, "random", () => values.shift());

    const books = generarCatalogo(2);
    // Extract the generated ISBNs for comparison.
    assert.deepEqual(books.map(book => book.isbn), ["9780000000000", "9785000000000"]);
    // Extract the loan counts to check both endpoints.
    assert.deepEqual(books.map(book => book.loans), [0, 500]);
    assert.equal(random.mock.callCount(), 14);
});

// Verify that the exploration script prints five sample records and totals for the full sample.
test("muestra exactamente los primeros cinco libros y resume toda la muestra", () => {
    const script = path.join(__dirname, "../src/explorar.js");
    const output = execFileSync(process.execPath, [script], { encoding: "utf8" });

    const displayedISBNs = output.match(/978[0-9]{10}/g);
    assert.deepEqual(displayedISBNs, [
        "9789584295125", "9789588886121", "9789584270344", "9789587047462", "9789584264879"
    ]);
    assert.match(output, /Año más antiguo: 1924/);
    assert.match(output, /Año más reciente: 2007/);
    assert.match(output, /Total de préstamos: 1730/);
});

// Check text and ISBN queries against a generated catalog with branch copies.
test("integra las búsquedas con 10 000 ISBN únicos y copias opcionales en otras sedes", () => {
    const catalogo = crearCatalogo({ duplicateCount: 2 });
    const { libros, librosOrdenados } = catalogo;
    const original = libros[0];
    assert.equal(libros.length, 10002);
    // Extract catalog ISBNs so the set can count distinct identifiers.
    assert.equal(new Set(libros.map(book => book.isbn)).size, 10000);
    assert.notEqual(libros, librosOrdenados);
    assert.deepEqual(catalogo.porTitulo(original.title), { book: original, comparisons: 1 });
    assert.equal(catalogo.porAutor(original.author).comparisons, libros.length);
    assert.equal(catalogo.porPalabra(original.title.split(" ")[0]).comparisons, libros.length);

    const resultado = catalogo.porISBN(original.isbn);
    assert.equal(resultado.count, 3);
    assert.equal(librosOrdenados[resultado.position], original);
    // Extract the branches where the matching ISBN appears.
    assert.deepEqual(resultado.books.map(book => book.branch), ["Sede 1", "Sede 2", "Sede 3"]);
    for (const buscar of [buscarPorISBNIterativa, buscarPorISBNRecursiva]) {
        const { book } = buscar(librosOrdenados, original.isbn);
        assert.ok(resultado.books.includes(book));
    }
});

// Verify that zero copies are supported and invalid copy requests are rejected.
test("valida las copias adicionales y conserva la generación sin copias", () => {
    assert.equal(generarCatalogo(1, { duplicateCount: 0 })[0].branch, undefined);
    assert.deepEqual(generarCatalogo(0), []);
    // Attempt to copy a book from an empty catalog.
    assert.throws(() => generarCatalogo(0, { duplicateCount: 1 }), RangeError);
    // Attempt to request a negative number of copies.
    assert.throws(() => generarCatalogo(1, { duplicateCount: -1 }), RangeError);
    // Attempt to request a fractional number of copies.
    assert.throws(() => generarCatalogo(1, { duplicateCount: 1.5 }), RangeError);
});

// Exercise the release through its public catalog methods.
test("integra ranking, autocompletado y exhibición con las vistas del catálogo", () => {
    const { normalizeText } = require("../src/ordenamiento");
    const catalogo = crearCatalogo();
    const { libros, librosPorTitulo } = catalogo;
    assert.notEqual(libros, librosPorTitulo);
    const prefijo = libros[0].title.split(" ")[0];
    assert.deepEqual(
        catalogo.autocompletar(prefijo.toUpperCase(), 5),
        librosPorTitulo.filter(book => normalizeText(book.title).startsWith(prefijo)).slice(0, 5)
    );
    assert.deepEqual(catalogo.autocompletar("zzz", 5), []);
    assert.deepEqual(catalogo.topPrestados(10), [...libros].sort((a, b) => b.loans - a.loans).slice(0, 10));
    const seleccion = Object.freeze(libros.slice(0, 20));
    assert.deepEqual(catalogo.exhibicionPorAnio(seleccion), [...seleccion].sort((a, b) => a.year - b.year));
});

test("ejecuta la demostración v1.0 completa sin Array.prototype.sort", () => {
    const script = path.join(__dirname, "../src/catalogo.js");
    const disableSort = 'Array.prototype.sort = () => { throw new Error("sort nativo"); };';
    const preload = `data:text/javascript,${encodeURIComponent(disableSort)}`;
    const output = execFileSync(process.execPath, ["--import", preload, script], { encoding: "utf8" });
    for (const heading of ["Libro Abierto v1.0", "ISBN", "Top 10", "Autocompletado", "Catálogo de exhibición"]) {
        assert.ok(output.includes(heading), heading);
    }
});
