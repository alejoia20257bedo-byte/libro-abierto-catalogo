const assert = require("node:assert/strict");
const { test } = require("node:test");
const sampleBooks = require("../src/muestra");
const { buscarPorTitulo, buscarPorAutor, buscarPorPalabra } = require("../src/busqueda");

// Verify that title normalization still allows the search to stop at the first match.
test("busca el primer título exacto normalizado y se detiene tras cuatro comparaciones", () => {
    const delirio = sampleBooks[3];
    const books = [...sampleBooks, { ...delirio, isbn: "9780000000000" }];
    assert.deepEqual(buscarPorTitulo(books, "  DELIRIO  "), {
        book: delirio,
        comparisons: 4
    });
    assert.deepEqual(buscarPorTitulo(books, "Cien  años de soledad"), {
        book: books[0],
        comparisons: 1
    });
    assert.deepEqual(buscarPorTitulo(books, "Delir"), {
        book: null,
        comparisons: books.length
    });
    assert.deepEqual(buscarPorTitulo([], "Delirio"), { book: null, comparisons: 0 });
});

// Verify that author search scans the full catalog and returns every exact match.
test("busca todas las coincidencias exactas por autor hasta el último libro", () => {
    const first = { title: "Delirio", author: "Laura Restrepo" };
    const last = { title: "La multitud errante", author: "LAURA  RESTREPO " };
    const books = [first, sampleBooks[0], last];

    assert.deepEqual(buscarPorAutor(books, "  laura restrepo  "), {
        books: [first, last],
        comparisons: 3
    });
    assert.deepEqual(buscarPorAutor(books, "Restrepo"), { books: [], comparisons: 3 });
});

// Verify that word search finds substrings within book titles.
test("busca subcadenas dentro de todos los títulos", () => {
    assert.deepEqual(buscarPorPalabra(sampleBooks, "  MENT  "), {
        books: [],
        comparisons: 8
    });
    assert.deepEqual(buscarPorPalabra(sampleBooks, "  ARI  "), {
        books: [sampleBooks[4]],
        comparisons: 8
    });
    assert.deepEqual(buscarPorPalabra(sampleBooks, " LA "), {
        books: [sampleBooks[1], sampleBooks[6]],
        comparisons: 8
    });
});
