#!/usr/bin/env node
const assert = require("node:assert/strict");
const {
    byAuthorAndTitle, bubbleSortOptimized, selectionSort, insertionSort, measureMergeSort,
    measureQuickSort, partition, invertir, porAnio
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
    bubbleSortOptimized, selectionSort, insertionSort, "Merge Sort": measureMergeSort, "Quick Sort fijo": measureQuickSort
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
    recordResult("Autor y título", algorithm, combined);

    // Compare titles alone to establish the order that stable sorts should preserve.
    const byTitle = sort(books, (a, b) => a.title.localeCompare(b.title, "es", { sensitivity: "base" }));
    assert.deepStrictEqual(byTitle.sortedArray, expectedByTitle, algorithm);
    recordResult("1. Título", algorithm, byTitle);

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
    recordResult("2. Autor", algorithm, byAuthor);
}

console.table(results);
console.log("Traza de Selection Sort en el segundo paso (candidato vs. mínimo):");
let firstComparison = 0;
for (let pass = 1; pass < books.length; pass++) {
    const nextComparison = firstComparison + books.length - pass;
    console.log(`Pasada ${pass}: ${selectionTrace.slice(firstComparison, nextComparison).join(" | ")}`);
    firstComparison = nextComparison;
}
console.log("En la primera pasada, Delirio se intercambia con Buda Blues y lo deja detrás de Cobro de sangre.");

const quickSortTrace = [...expectedByTitle];
const pivotIndex = partition(quickSortTrace, 0, quickSortTrace.length - 1,
    (a, b) => a.author.localeCompare(b.author, "es", { sensitivity: "base" }));
assert.equal(pivotIndex, 2);
assert.deepStrictEqual(quickSortTrace, expectedUnstableByAuthor);
console.log("Quick Sort después de la primera partición por autor");
console.log(quickSortTrace.map(book => book.title).join(" → "));

const newestFirst = insertionSort(books, invertir(porAnio)).sortedArray;
assert.deepStrictEqual(newestFirst, [buda, delirio, cobro, novia, dulce]);
console.log("De más reciente a más antiguo con invertir(porAnio)");
// Display only publication years and titles for the newest-first example.
console.table(newestFirst.map(({ year, title }) => ({ year, title })));
