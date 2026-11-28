const { searchByTitle } = require("./busqueda");
const sampleBooks = require("./muestra");

const measurements = [];
for (const size of [100, 1000, 10000]) {
    // Generate a distinct title for each position so the first match is predictable.
    const books = Array.from({ length: size }, (_, index) => ({
        title: `Test book ${index + 1}`
    }));
    const middleIndex = Math.floor((size - 1) / 2);

    measurements.push({
        Books: size,
        First: searchByTitle(books, books[0].title).comparisons,
        Middle: searchByTitle(books, books[middleIndex].title).comparisons,
        Last: searchByTitle(books, books[size - 1].title).comparisons,
        Missing: searchByTitle(books, "Nonexistent title").comparisons
    });
}

console.table(measurements);

const { book, comparisons } = searchByTitle(sampleBooks, "Delirio");
console.log(`${book.title}: ${comparisons} comparisons`);
