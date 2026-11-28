#!/usr/bin/env node
const { performance } = require("node:perf_hooks");
const { generateCatalog, displaceLateBooks } = require("./generador");
const {
    byYear, bubbleSortOptimized, selectionSort, insertionSort, measureMergeSort,
    measureQuickSortRandom
} = require("./ordenamiento");

const advancedSorts = {
    "Merge Sort": measureMergeSort,
    "Random-pivot Quick Sort": measureSeededQuickSort
};
const algorithms = {
    "Optimized Bubble Sort": bubbleSortOptimized,
    "Selection Sort": selectionSort,
    "Insertion Sort": insertionSort,
    ...advancedSorts
};
const repetitions = 7;
let failed = false;

// Return a reproducible random sequence.
function createRandom(seed) {
    return () => {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 2 ** 32;
    };
}

// Generate a reproducible catalog with the same seed as MiniReto 6.
function createCatalog(size) {
    return generateCatalog(size, { random: createRandom(6) });
}

// Reset the pivot sequence for each timed run.
function measureSeededQuickSort(books, compare) {
    return measureQuickSortRandom(books, compare, createRandom(9));
}

// Build the same reproducible scenarios as in MiniReto 6.
function createScenarios(size) {
    const books = createCatalog(size);
    const sorted = [...books].sort(compareBooks);
    return {
        Random: books,
        Sorted: sorted,
        Reversed: [...sorted].reverse(),
        "Nearly sorted": displaceLateBooks(sorted, 5)
    };
}

// Break year ties using the fixed-width numeric ISBN strings.
function compareBooks(a, b) {
    return byYear(a, b) || (a.isbn < b.isbn ? -1 : Number(a.isbn > b.isbn));
}

// Check adjacent pairs in the returned array.
function isSorted(books) {
    for (let i = 1; i < books.length; i++) {
        if (compareBooks(books[i - 1], books[i]) > 0) {
            return false;
        }
    }
    return true;
}

// Include the copy in the native timing, as the other algorithms also copy their input.
function nativeSort(books, compare) {
    return { sortedArray: [...books].sort(compare) };
}

// Warm up once and report the median of seven timings, verifying outside the timed interval.
function measure(sort, books, expected) {
    sort(books, compareBooks);
    let result;
    const times = [];
    let valid = true;
    for (let i = 0; i < repetitions; i++) {
        const start = performance.now();
        result = sort(books, compareBooks);
        times.push(performance.now() - start);
        const { sortedArray } = result;
        valid = sortedArray.length === expected.length
            && isSorted(sortedArray)
            // Match each returned book to the reference at the same position.
            && sortedArray.every((book, index) => book === expected[index])
            && valid;
    }
    failed ||= !valid;
    // Sort timing samples numerically so the middle value is the median.
    times.sort((a, b) => a - b);
    return { ...result, milliseconds: times[Math.floor(repetitions / 2)], maxMilliseconds: times.at(-1), valid };
}

// Measure the native reference once per scenario and show it beside each algorithm.
function measureScenario(books, scenario, expected, sorts = algorithms) {
    const reference = measure(nativeSort, books, expected);
    // Build one result row per algorithm using the shared native timing.
    return Object.entries(sorts).map(([algorithm, sort]) => {
        const result = measure(sort, books, expected);
        return {
            Books: books.length,
            Input: scenario,
            Algorithm: algorithm,
            Comparisons: result.comparisons,
            Swaps: result.swaps ?? "—",
            Shifts: result.shifts ?? (result.swaps === undefined ? "—" : 0),
            "Median (ms)": result.milliseconds.toFixed(4),
            "Max (ms)": result.maxMilliseconds.toFixed(4),
            "sort (ms)": reference.milliseconds.toFixed(4),
            Verification: result.valid && reference.valid ? "OK" : "FAIL"
        };
    });
}

console.log(`Libro Abierto Performance Lab · Node.js ${process.version} · ${process.platform} ${process.arch}`);
console.log("Medians of seven runs after one warm-up, using seeds 6 and 9.");
for (const size of [20, 1000, 10000, 100000]) {
    const scenarios = createScenarios(size);
    const sorts = size === 100000 ? advancedSorts : algorithms;
    const entries = size === 20 ? [["Random", scenarios.Random]] : Object.entries(scenarios);
    console.table(entries.flatMap(([scenario, books]) =>
        measureScenario(books, scenario, scenarios.Sorted, sorts)
    ));
}

if (failed) {
    process.exitCode = 1;
}
