#!/usr/bin/env node
const assert = require("node:assert/strict");
const {
    byAuthorAndTitle, bubbleSortOptimized, selectionSort, insertionSort, measureMergeSort,
    measureQuickSort, partition, reverseComparator, byYear
} = require("./ordenamiento");

const books = [
    { author: "Laura Restrepo", title: "Delirio", year: 2004 },
    { author: "Mario Mendoza", title: "Cobro de sangre", year: 2004 },
    { author: "Laura Restrepo", title: "Dulce compañía", year: 1995 },
    { author: "Mario Mendoza", title: "Buda Blues", year: 2009 },
    { author: "Laura Restrepo", title: "La novia oscura", year: 1999 }
];

const [delirio, cobro, dulce, buda, novia] = books;
const expectedByAuthorAndTitle = [delirio, dulce, novia, buda, cobro];
const expectedByTitle = [buda, cobro, delirio, dulce, novia];
const expectedUnstableByAuthor = [delirio, dulce, novia, cobro, buda];
const algorithms = {
    bubbleSortOptimized, selectionSort, insertionSort, "Merge Sort": measureMergeSort, "Fixed-pivot Quick Sort": measureQuickSort
};
const selectionTrace = [];
const results = [];

// Record the resulting title order and movement counters for each sort.
function recordResult(step, algorithm, { sortedArray, comparisons, swaps, shifts = 0, insertions = 0 }) {
    results.push({
        step,
        algorithm,
        // Format the ordered titles as one table cell.
        order: sortedArray.map(book => book.title).join(" → "),
        comparisons,
        swaps: swaps ?? "—",
        shifts: swaps === undefined ? "—" : shifts,
        insertions: swaps === undefined ? "—" : insertions,
        writes: swaps === undefined ? "—" : 2 * swaps + shifts + insertions
    });
}

for (const [algorithm, sort] of Object.entries(algorithms)) {
    const combined = sort(books, byAuthorAndTitle);
    assert.deepStrictEqual(combined.sortedArray, expectedByAuthorAndTitle, algorithm);
    recordResult("Author and title", algorithm, combined);

    // Compare titles alone to establish the order that stable sorts should preserve.
    const byTitle = sort(books, (a, b) => a.title.localeCompare(b.title, "es", { sensitivity: "base" }));
    assert.deepStrictEqual(byTitle.sortedArray, expectedByTitle, algorithm);
    recordResult("1. Title", algorithm, byTitle);

    // Compare authors alone and record Selection Sort's comparisons for the trace.
    const byAuthor = sort(byTitle.sortedArray, (a, b) => {
        const comparison = a.author.localeCompare(b.author, "es", { sensitivity: "base" });
        if (sort === selectionSort) {
            selectionTrace.push(`${a.title} vs. ${b.title}: ${Math.sign(comparison)}`);
        }
        return comparison;
    });
    const expectedByAuthor = sort === selectionSort || sort === measureQuickSort
        ? expectedUnstableByAuthor
        : expectedByAuthorAndTitle;
    assert.deepStrictEqual(byAuthor.sortedArray, expectedByAuthor, algorithm);
    recordResult("2. Author", algorithm, byAuthor);
}

console.table(results);
console.log("Selection Sort trace for the second step (candidate vs. minimum):");
let firstComparison = 0;
for (let pass = 1; pass < books.length; pass++) {
    const nextComparison = firstComparison + books.length - pass;
    console.log(`Pass ${pass}: ${selectionTrace.slice(firstComparison, nextComparison).join(" | ")}`);
    firstComparison = nextComparison;
}
console.log("On the first pass, Delirio swaps with Buda Blues, moving Buda Blues behind Cobro de sangre.");

const quickSortTrace = [...expectedByTitle];
const pivotIndex = partition(quickSortTrace, 0, quickSortTrace.length - 1,
    (a, b) => a.author.localeCompare(b.author, "es", { sensitivity: "base" }));
assert.equal(pivotIndex, 2);
assert.deepStrictEqual(quickSortTrace, expectedUnstableByAuthor);
console.log("Quick Sort after the first partition by author");
console.log(quickSortTrace.map(book => book.title).join(" → "));

const newestFirst = insertionSort(books, reverseComparator(byYear)).sortedArray;
assert.deepStrictEqual(newestFirst, [buda, delirio, cobro, novia, dulce]);
console.log("Newest to oldest with reverseComparator(byYear)");
// Display only publication years and titles for the newest-first example.
console.table(newestFirst.map(({ year, title }) => ({ year, title })));
