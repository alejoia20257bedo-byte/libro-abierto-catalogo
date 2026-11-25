#!/usr/bin/env node
const assert = require("node:assert/strict");
const { generarCatalogo, displaceLateBooks } = require("./generador");
const { byYear, bubbleSortOptimized, selectionSort, insertionSort } = require("./ordenamiento");

let seed = 6;
const books = generarCatalogo(2000, {
    // Advance the seeded generator to make the benchmark dataset reproducible.
    random() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 2 ** 32;
    }
});

// ISBN breaks year ties so that even unstable sorts must return the same book order.
const compare = (a, b) => byYear(a, b) || a.isbn.localeCompare(b.isbn, "en");
const sorted = [...books].sort(compare);
const scenarios = {
    random: books,
    sorted,
    reversed: [...sorted].reverse(),
    nearlySorted: displaceLateBooks(sorted, 5)
};
const algorithms = { bubbleSortOptimized, selectionSort, insertionSort };
const results = [];

for (const [scenario, catalog] of Object.entries(scenarios)) {
    for (const [algorithm, sort] of Object.entries(algorithms)) {
        const { sortedArray, comparisons, swaps, shifts = 0, insertions = 0 } = sort(catalog, compare);
        assert.deepStrictEqual(sortedArray, sorted, `${scenario}: ${algorithm}`);
        results.push({
            scenario,
            algorithm,
            comparisons,
            swaps,
            shifts,
            insertions,
            writes: 2 * swaps + shifts + insertions
        });
    }
}

console.table(results);
