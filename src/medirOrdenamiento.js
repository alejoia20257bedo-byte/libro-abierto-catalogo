const {
    bubbleSort,
    bubbleSortOptimized,
    byYear
} = require("./ordenamiento");

const { generarCatalogo } = require("./generador");

const books = generarCatalogo(1000);

const scenarios = {
    random: [...books],
    sorted: [...books].sort(byYear),
    reversed: [...books].sort(byYear).reverse()
};

for (const [scenario, catalog] of Object.entries(scenarios)) {
    const original = bubbleSort(catalog, byYear);
    const optimized = bubbleSortOptimized(catalog, byYear);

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