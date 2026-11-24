const assert = require("node:assert/strict");
const { test } = require("node:test");
const sampleBooks = require("../src/muestra");
const {
    ordenarPorISBN, buscarPorISBN, buscarPorISBNIterativa, buscarPorISBNRecursiva,
    sortBooksByISBN, searchByISBN, searchByISBNRecursive,
    primeraPosicionIsbn, firstISBNPosition, buscarCopiasPorISBN
} = require("../src/busquedaBinaria");

test("ordena una copia por ISBN y conserva el orden original", () => {
    const books = Object.freeze([...sampleBooks]);
    const sorted = ordenarPorISBN(books);
    assert.notEqual(sorted, books);
    assert.deepEqual(sorted, [4, 2, 6, 0, 3, 7, 1, 5].map(index => books[index]));
    assert.equal(ordenarPorISBN, sortBooksByISBN);
    assert.equal(buscarPorISBN, searchByISBN);
    assert.equal(buscarPorISBNIterativa, searchByISBN);
    assert.equal(buscarPorISBNRecursiva, searchByISBNRecursive);
});

test("ambas búsquedas encuentran los ocho ISBN con el mismo conteo", () => {
    const sorted = ordenarPorISBN(sampleBooks);
    const expectedCounts = [1, 3, 2, 3, 3, 4, 3, 2];

    for (const [index, book] of sampleBooks.entries()) {
        const iterative = buscarPorISBN(sorted, book.isbn);
        assert.equal(iterative.book, book);
        assert.equal(iterative.comparisons, expectedCounts[index]);
        assert.deepEqual(buscarPorISBNRecursiva(sorted, book.isbn), iterative);
    }
});

test("ambas búsquedas devuelven null para ISBN ausentes y catálogos vacíos", () => {
    const sorted = ordenarPorISBN(sampleBooks);
    for (const [isbn, comparisons] of [
        ["9780000000000", 3],
        ["9789584270345", 3],
        ["9789999999999", 4]
    ]) {
        const expected = { book: null, comparisons };
        assert.deepEqual(buscarPorISBN(sorted, isbn), expected);
        assert.deepEqual(buscarPorISBNRecursiva(sorted, isbn), expected);
    }

    const empty = { book: null, comparisons: 0 };
    assert.deepEqual(buscarPorISBN([], sampleBooks[0].isbn), empty);
    assert.deepEqual(buscarPorISBNRecursiva([], sampleBooks[0].isbn), empty);
    assert.deepEqual(buscarPorISBNRecursiva(sorted, sorted[0].isbn, 1, 1), {
        book: null, comparisons: 1
    });
});

test("la muestra sin ordenar puede ocultar un ISBN existente", () => {
    const book = sampleBooks[4];
    const sorted = ordenarPorISBN(sampleBooks);
    for (const search of [buscarPorISBN, buscarPorISBNRecursiva]) {
        assert.deepEqual(search(sampleBooks, book.isbn), { book: null, comparisons: 3 });
        assert.equal(search(sorted, book.isbn).book, book);
    }
});

test("busca la primera copia y cuenta también la comparación que cierra el grupo", () => {
    const books = ["1", "2", "2", "2", "3"].map(isbn => ({ isbn }));
    assert.equal(firstISBNPosition, primeraPosicionIsbn);
    assert.equal(primeraPosicionIsbn(books, "2"), 1);
    assert.deepEqual(buscarCopiasPorISBN(books, "2"), {
        position: 1, books: books.slice(1, 4), count: 3,
        comparisons: 6, binaryComparisons: 3, scanComparisons: 3
    });
    assert.equal(primeraPosicionIsbn(books, "1"), 0);
    assert.equal(primeraPosicionIsbn(books, "3"), 4);
    assert.equal(buscarCopiasPorISBN(books, "3").scanComparisons, 0);
});

test("cuenta copias hasta el final y cubre ISBN ausentes y catálogos vacíos", () => {
    const books = Array.from({ length: 3 }, () => ({ isbn: "2" }));
    assert.deepEqual(buscarCopiasPorISBN(books, "2"), {
        position: 0, books, count: 3,
        comparisons: 4, binaryComparisons: 2, scanComparisons: 2
    });
    for (const [catalog, isbn, comparisons] of [[books, "1", 2], [books, "3", 2], [[], "2", 0]]) {
        assert.equal(primeraPosicionIsbn(catalog, isbn), -1);
        assert.deepEqual(buscarCopiasPorISBN(catalog, isbn), {
            position: -1, books: [], count: 0,
            comparisons, binaryComparisons: comparisons, scanComparisons: 0
        });
    }
});
