const assert = require("node:assert/strict");
const sampleBooks = require("./muestra");
const { sortBooksByISBN, searchByISBN, searchByISBNRecursive } = require("./busquedaBinaria");

// Find the first matching ISBN by scanning and count the comparisons for the baseline.
function searchLinearlyByISBN(books, isbn) {
    let comparisons = 0;
    for (const book of books) {
        comparisons++;
        if (book.isbn === isbn) {
            return { book, comparisons };
        }
    }
    return { book: null, comparisons };
}

const sortedSample = sortBooksByISBN(sampleBooks);
for (const isbn of [sampleBooks[3].isbn, "9789999999999"]) {
    const steps = [];
    // Record each binary-search step for the trace.
    const result = searchByISBN(sortedSample, isbn, step => steps.push(step));
    console.log(`ISBN ${isbn} (${result.book?.title ?? "missing"})`);
    console.table(steps);
}

const unsortedISBN = sampleBooks[4].isbn;
console.log("Same ISBN in the original sample and sorted copy", unsortedISBN);
console.log("Original", searchByISBN(sampleBooks, unsortedISBN));
console.log("Sorted", searchByISBN(sortedSample, unsortedISBN));

const measurements = [];
for (const size of [1000, 10000, 1000000]) {
    // Generate one unique, fixed-width ISBN per position in ascending order.
    const books = Array.from({ length: size }, (_, index) => ({
        isbn: String(9780000000000 + index)
    }));
    const theoreticalMax = Math.floor(Math.log2(size)) + 1;

    for (const [query, isbn] of [
        ["Last", books[size - 1].isbn],
        ["Missing", String(9780000000000 + size)]
    ]) {
        const linear = searchLinearlyByISBN(books, isbn);
        const iterative = searchByISBN(books, isbn);
        const recursive = searchByISBNRecursive(books, isbn);
        assert.equal(iterative.book, linear.book);
        assert.deepEqual(recursive, iterative);
        assert.equal(iterative.comparisons, theoreticalMax);

        measurements.push({
            Books: size,
            Query: query,
            Linear: linear.comparisons,
            Iterative: iterative.comparisons,
            Recursive: recursive.comparisons,
            "Theoretical maximum": theoreticalMax
        });
    }
}
console.table(measurements);
