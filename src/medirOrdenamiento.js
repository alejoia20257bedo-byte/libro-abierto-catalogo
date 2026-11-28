const assert = require("node:assert/strict");
const {
    bubbleSort,
    bubbleSortOptimized,
    byYear
} = require("./ordenamiento");

const { generateCatalog } = require("./generador");

let seed = 6;
const books = generateCatalog(1000, {
    random() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 2 ** 32;
    }
});
const sorted = [...books].sort(byYear);

const scenarios = {
    random: books,
    sorted,
    reversed: [...sorted].reverse()
};

for (const [scenario, catalog] of Object.entries(scenarios)) {
    const original = bubbleSort(catalog, byYear);
    const optimized = bubbleSortOptimized(catalog, byYear);

    const expected = [...catalog].sort(byYear);
    for (const result of [original, optimized]) {
        assert.equal(result.sortedArray.length, expected.length);
        assert.ok(result.sortedArray.every((book, index) => book === expected[index]), scenario);
    }

    console.log(`\nScenario: ${scenario}`);
    console.log("Original:", {
        comparisons: original.comparisons,
        swaps: original.swaps
    });
    console.log("Optimized:", {
        comparisons: optimized.comparisons,
        swaps: optimized.swaps
    });
}
