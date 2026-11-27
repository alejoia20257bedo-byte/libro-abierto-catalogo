#!/usr/bin/env node
const assert = require("node:assert/strict");
const { performance } = require("node:perf_hooks");
const { generarCatalogo, displaceLateBooks } = require("./generador");
const {
    byYear, bubbleSortOptimized, selectionSort, insertionSort, measureMergeSort,
    measureQuickSort, measureQuickSortRandom
} = require("./ordenamiento");

const quickSorts = {
    "Quick Sort fijo": measureQuickSort,
    "Quick Sort aleatorio": measureSeededQuickSort
};
const algorithms = {
    "Burbuja optimizada": bubbleSortOptimized,
    Selección: selectionSort,
    Inserción: insertionSort,
    "Merge Sort": measureMergeSort,
    ...quickSorts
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
    return generarCatalogo(size, { random: createRandom(6) });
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
        Aleatorio: books,
        Ordenado: sorted,
        Invertido: [...sorted].reverse(),
        "Casi ordenado": displaceLateBooks(sorted, 5)
    };
}

// Break year ties using the fixed-width numeric ISBN strings.
function compareBooks(a, b) {
    return byYear(a, b) || a.isbn.localeCompare(b.isbn, "en");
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
    let result = sort(books, compareBooks);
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
    return { ...result, milliseconds: times[Math.floor(repetitions / 2)], valid };
}

// Measure the native reference once per scenario and show it beside each algorithm.
function measureScenario(books, scenario, expected, sorts = algorithms) {
    const reference = measure(nativeSort, books, expected);
    // Build one result row per algorithm using the shared native timing.
    return Object.entries(sorts).map(([algorithm, sort]) => {
        const result = measure(sort, books, expected);
        return {
            Libros: books.length,
            Estado: scenario,
            Algoritmo: algorithm,
            Comparaciones: result.comparisons,
            Intercambios: result.swaps ?? "—",
            Desplazamientos: result.shifts ?? (result.swaps === undefined ? "—" : 0),
            "Tiempo (ms)": result.milliseconds.toFixed(4),
            "sort (ms)": reference.milliseconds.toFixed(4),
            Verificación: result.valid && reference.valid ? "OK" : "FALLA"
        };
    });
}

const rows = [];
for (const size of [500, 1000, 2000, 4000]) {
    const scenarios = createScenarios(size);
    for (const [scenario, books] of Object.entries(scenarios)) {
        rows.push(...measureScenario(books, scenario, scenarios.Ordenado));
    }
}
console.table(rows);

const display = createScenarios(20);
const fullCatalog = createScenarios(10000);
console.log("Quick Sort con 10.000 libros");
const sortedQuickSortRows = measureScenario(fullCatalog.Ordenado, "Ordenado", fullCatalog.Ordenado, quickSorts);
assert.equal(sortedQuickSortRows[0].Comparaciones, 49_995_000);
console.table([
    ...measureScenario(fullCatalog.Aleatorio, "Aleatorio", fullCatalog.Ordenado, quickSorts),
    ...sortedQuickSortRows
]);

console.log("Mediciones adicionales para las recomendaciones");
console.table([
    ...measureScenario(display.Aleatorio, "Aleatorio", display.Ordenado),
    ...measureScenario(fullCatalog.Aleatorio, "Aleatorio", fullCatalog.Ordenado),
    ...measureScenario(fullCatalog["Casi ordenado"], "Casi ordenado", fullCatalog.Ordenado)
]);

console.log("Comparaciones de Merge Sort frente a n × log₂(n)");
console.table([1000, 10000, 100000].map(size => {
    const books = createCatalog(size);
    const { sortedArray, comparisons } = measureMergeSort(books, compareBooks);
    const expected = nativeSort(books, compareBooks).sortedArray;
    const baseline = size * Math.log2(size);
    assert.equal(sortedArray.length, expected.length);
    assert.ok(sortedArray.every((book, index) => book === expected[index]));
    assert.ok(comparisons < baseline);
    return {
        Libros: size,
        Comparaciones: comparisons,
        "n × log₂(n)": baseline.toFixed(2),
        "Por debajo": "Sí"
    };
}));

if (failed) {
    process.exitCode = 1;
}
