const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const { test } = require("node:test");
const { generateCatalog } = require("../src/generador");
const { createCatalog } = require("../src/catalogo");
const { searchByISBN, searchByISBNRecursive } = require("../src/busquedaBinaria");

// Check the generated fields and ISBN uniqueness across the full catalog.
test("generates 10,000 books with unique 13-digit ISBNs", () => {
    const books = generateCatalog(10000);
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
test("retries duplicate ISBNs and supports both loan count limits", t => {
    const values = [0, 0, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0, 0.999999];
    // Supply predetermined random values in order.
    const random = t.mock.method(Math, "random", () => values.shift());

    const books = generateCatalog(2);
    // Extract the generated ISBNs for comparison.
    assert.deepEqual(books.map(book => book.isbn), ["9780000000000", "9785000000000"]);
    // Extract the loan counts to check both endpoints.
    assert.deepEqual(books.map(book => book.loans), [0, 500]);
    assert.equal(random.mock.callCount(), 14);
});

// Verify that the exploration script prints five sample records and totals for the full sample.
test("prints the first five books and summarizes the full sample", () => {
    const script = path.join(__dirname, "../src/explorar.js");
    const output = execFileSync(process.execPath, [script], { encoding: "utf8" });

    const displayedISBNs = output.match(/978[0-9]{10}/g);
    assert.deepEqual(displayedISBNs, [
        "9789584295125", "9789588886121", "9789584270344", "9789587047462", "9789584264879"
    ]);
    assert.match(output, /Oldest publication year: 1924/);
    assert.match(output, /Newest publication year: 2007/);
    assert.match(output, /Total loans: 1730/);
});

// Check text and ISBN queries against a generated catalog with branch copies.
test("integrates searches across 10,000 ISBNs with optional branch copies", () => {
    const catalog = createCatalog({ duplicateCount: 2 });
    const { books, booksByISBN } = catalog;
    const original = books[0];
    assert.equal(books.length, 10002);
    // Extract catalog ISBNs so the set can count distinct identifiers.
    assert.equal(new Set(books.map(book => book.isbn)).size, 10000);
    assert.notEqual(books, booksByISBN);
    assert.deepEqual(catalog.searchByTitle(original.title), { book: original, comparisons: 1 });
    assert.equal(catalog.searchByAuthor(original.author).comparisons, books.length);
    assert.equal(catalog.searchByWord(original.title.split(" ")[0]).comparisons, books.length);

    const result = catalog.searchByISBN(original.isbn);
    assert.equal(result.count, 3);
    assert.equal(booksByISBN[result.position], original);
    // Extract the branches where the matching ISBN appears.
    assert.deepEqual(result.books.map(book => book.branch), ["Sede 1", "Sede 2", "Sede 3"]);
    for (const search of [searchByISBN, searchByISBNRecursive]) {
        const { book } = search(booksByISBN, original.isbn);
        assert.ok(result.books.includes(book));
    }
});

// Verify that zero copies are supported and invalid copy requests are rejected.
test("validates additional copies and supports generation without them", () => {
    assert.equal(generateCatalog(1, { duplicateCount: 0 })[0].branch, undefined);
    assert.deepEqual(generateCatalog(0), []);
    // Attempt to copy a book from an empty catalog.
    assert.throws(() => generateCatalog(0, { duplicateCount: 1 }), RangeError);
    // Attempt to request a negative number of copies.
    assert.throws(() => generateCatalog(1, { duplicateCount: -1 }), RangeError);
    // Attempt to request a fractional number of copies.
    assert.throws(() => generateCatalog(1, { duplicateCount: 1.5 }), RangeError);
});

// Exercise the release through its public catalog methods.
test("integrates ranking, autocomplete, inventory, and exhibition with the catalog views", () => {
    const { byAuthorAndTitle, normalizeText } = require("../src/ordenamiento");
    const catalog = createCatalog();
    const { books, booksByTitle } = catalog;
    assert.notEqual(books, booksByTitle);
    const prefix = books[0].title.split(" ")[0];
    assert.deepEqual(
        catalog.autocomplete(prefix.toUpperCase(), 5),
        booksByTitle.filter(book => normalizeText(book.title).startsWith(prefix)).slice(0, 5)
    );
    assert.deepEqual(catalog.autocomplete("zzz", 5), []);
    assert.deepEqual(catalog.topBorrowed(10), [...books].sort((a, b) => b.loans - a.loans).slice(0, 10));
    const original = [...books];
    const inventory = catalog.listInventory();
    assert.notEqual(inventory, books);
    const expectedInventory = [...books].sort(byAuthorAndTitle);
    assert.equal(inventory.length, expectedInventory.length);
    assert.ok(inventory.every((book, index) => book === expectedInventory[index]));
    assert.deepEqual(books, original);
    const selection = Object.freeze(books.slice(0, 20));
    assert.deepEqual(catalog.sortExhibitionByYear(selection), [...selection].sort((a, b) => a.year - b.year));
});

test("runs the complete v1.0 demo without Array.prototype.sort", () => {
    const script = path.join(__dirname, "../src/catalogo.js");
    const disableSort = 'Array.prototype.sort = () => { throw new Error("native sort"); };';
    const preload = `data:text/javascript,${encodeURIComponent(disableSort)}`;
    const output = execFileSync(process.execPath, ["--import", preload, script], { encoding: "utf8" });
    for (const heading of ["Libro Abierto v1.0", "ISBN", "Top 10", "Title autocomplete", "Inventory by author and title", "Exhibition catalog"]) {
        assert.ok(output.includes(heading), heading);
    }
});
