const assert = require("node:assert/strict");
const { test } = require("node:test");
const sampleBooks = require("../src/muestra");
const {
    sortBooksByISBN, searchByISBN, searchByISBNRecursive, firstISBNPosition, searchISBNCopies
} = require("../src/busquedaBinaria");
const legacy = require("../src/busquedaBinaria");

// Verify that sorting returns an ordered copy and preserves the input.
test("sorts a copy by ISBN and preserves the input order", () => {
    const books = Object.freeze([...sampleBooks]);
    const sorted = sortBooksByISBN(books);
    assert.notEqual(sorted, books);
    // Build the expected sorted sequence from the original sample positions.
    assert.deepEqual(sorted, [4, 2, 6, 0, 3, 7, 1, 5].map(index => books[index]));
    assert.equal(legacy.ordenarPorISBN, sortBooksByISBN);
    assert.equal(legacy.buscarPorISBN, searchByISBN);
    assert.equal(legacy.buscarPorISBNIterativa, searchByISBN);
    assert.equal(legacy.buscarPorISBNRecursiva, searchByISBNRecursive);
});

// Check that both binary searches agree on each sample ISBN and its comparison count.
test("both searches find all eight ISBNs with the same comparison count", () => {
    const sorted = sortBooksByISBN(sampleBooks);
    const expectedCounts = [1, 3, 2, 3, 3, 4, 3, 2];

    for (const [index, book] of sampleBooks.entries()) {
        const iterative = searchByISBN(sorted, book.isbn);
        assert.equal(iterative.book, book);
        assert.equal(iterative.comparisons, expectedCounts[index]);
        assert.deepEqual(searchByISBNRecursive(sorted, book.isbn), iterative);
    }
});

// Check both binary searches for missing ISBNs and empty catalogs.
test("both searches return null for missing ISBNs and empty catalogs", () => {
    const sorted = sortBooksByISBN(sampleBooks);
    for (const [isbn, comparisons] of [
        ["9780000000000", 3],
        ["9789584270345", 3],
        ["9789999999999", 4]
    ]) {
        const expected = { book: null, comparisons };
        assert.deepEqual(searchByISBN(sorted, isbn), expected);
        assert.deepEqual(searchByISBNRecursive(sorted, isbn), expected);
    }

    const empty = { book: null, comparisons: 0 };
    assert.deepEqual(searchByISBN([], sampleBooks[0].isbn), empty);
    assert.deepEqual(searchByISBNRecursive([], sampleBooks[0].isbn), empty);
    assert.deepEqual(searchByISBNRecursive(sorted, sorted[0].isbn, 1, 1), {
        book: null, comparisons: 1
    });
});

// Demonstrate why binary search requires ISBN-ordered input.
test("unsorted input can hide an existing ISBN", () => {
    const book = sampleBooks[4];
    const sorted = sortBooksByISBN(sampleBooks);
    for (const search of [searchByISBN, searchByISBNRecursive]) {
        assert.deepEqual(search(sampleBooks, book.isbn), { book: null, comparisons: 3 });
        assert.equal(search(sorted, book.isbn).book, book);
    }
});

// Verify that a copy search finds the first match and counts the comparison after the group.
test("finds the first copy and counts the comparison that ends the group", () => {
    // Wrap each fixture ISBN in a book record.
    const books = ["1", "2", "2", "2", "3"].map(isbn => ({ isbn }));
    assert.equal(legacy.primeraPosicionIsbn, firstISBNPosition);
    assert.equal(firstISBNPosition(books, "2"), 1);
    assert.deepEqual(searchISBNCopies(books, "2"), {
        position: 1, books: books.slice(1, 4), count: 3,
        comparisons: 6, binaryComparisons: 3, scanComparisons: 3
    });
    assert.equal(firstISBNPosition(books, "1"), 0);
    assert.equal(firstISBNPosition(books, "3"), 4);
    assert.equal(searchISBNCopies(books, "3").scanComparisons, 0);
});

// Verify copy counts at the end of the catalog and comparison counts for missing ISBNs.
test("counts copies at the end and handles missing ISBNs and empty catalogs", () => {
    // Create three separate copies with the same ISBN.
    const books = Array.from({ length: 3 }, () => ({ isbn: "2" }));
    assert.deepEqual(searchISBNCopies(books, "2"), {
        position: 0, books, count: 3,
        comparisons: 4, binaryComparisons: 2, scanComparisons: 2
    });
    for (const [catalog, isbn, comparisons] of [[books, "1", 2], [books, "3", 2], [[], "2", 0]]) {
        assert.equal(firstISBNPosition(catalog, isbn), -1);
        assert.deepEqual(searchISBNCopies(catalog, isbn), {
            position: -1, books: [], count: 0,
            comparisons, binaryComparisons: comparisons, scanComparisons: 0
        });
    }
});
