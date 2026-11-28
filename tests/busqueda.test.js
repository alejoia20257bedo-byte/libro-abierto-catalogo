const assert = require("node:assert/strict");
const { test } = require("node:test");
const sampleBooks = require("../src/muestra");
const { searchByTitle, searchByAuthor, searchByWord } = require("../src/busqueda");

// Verify that title normalization still allows the search to stop at the first match.
test("finds the first normalized exact title in four comparisons", () => {
    const delirio = sampleBooks[3];
    const books = [...sampleBooks, { ...delirio, isbn: "9780000000000" }];
    assert.deepEqual(searchByTitle(books, "  DELIRIO  "), {
        book: delirio,
        comparisons: 4
    });
    assert.deepEqual(searchByTitle(books, "Cien  años de soledad"), {
        book: books[0],
        comparisons: 1
    });
    assert.deepEqual(searchByTitle(books, "Delir"), {
        book: null,
        comparisons: books.length
    });
    assert.deepEqual(searchByTitle([], "Delirio"), { book: null, comparisons: 0 });
});

// Verify that author search scans the full catalog and returns every exact match.
test("finds all exact author matches through the last book", () => {
    const first = { title: "Delirio", author: "Laura Restrepo" };
    const last = { title: "La multitud errante", author: "LAURA  RESTREPO " };
    const books = [first, sampleBooks[0], last];

    assert.deepEqual(searchByAuthor(books, "  laura restrepo  "), {
        books: [first, last],
        comparisons: 3
    });
    assert.deepEqual(searchByAuthor(books, "Restrepo"), { books: [], comparisons: 3 });
});

// Verify that word search finds substrings within book titles.
test("finds substrings across all titles", () => {
    assert.deepEqual(searchByWord(sampleBooks, "  MENT  "), {
        books: [],
        comparisons: 8
    });
    assert.deepEqual(searchByWord(sampleBooks, "  ARI  "), {
        books: [sampleBooks[4]],
        comparisons: 8
    });
    assert.deepEqual(searchByWord(sampleBooks, " LA "), {
        books: [sampleBooks[1], sampleBooks[6]],
        comparisons: 8
    });
});
