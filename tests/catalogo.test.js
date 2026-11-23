const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const { generarCatalogo } = require("../src/generador");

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

test("reintenta un ISBN repetido y admite los dos extremos de préstamos", t => {
    const values = [0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.999999];
    const random = t.mock.method(Math, "random", () => values.shift());

    const books = generarCatalogo(2);
    assert.deepEqual(books.map(book => book.isbn), ["9780000000000", "9785000000000"]);
    assert.deepEqual(books.map(book => book.loans), [0, 500]);
    assert.equal(random.mock.callCount(), 14);
});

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
