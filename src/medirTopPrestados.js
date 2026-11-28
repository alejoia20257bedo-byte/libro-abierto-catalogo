const assert = require("node:assert/strict");
const { performance } = require("node:perf_hooks");
const { generateCatalog } = require("./generador");
const { topBorrowed, topBorrowedSelection } = require("./ordenamiento");

const repetitions = 7;
let seed = 6;
const books = Object.freeze(generateCatalog(10000, {
    random() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 2 ** 32;
    }
}).map((book) => Object.freeze(book)));
const reference = [...books].sort((a, b) => b.loans - a.loans);

// Time the full Top-K call and validate order, membership and ties outside the timer.
function measure(topK, k) {
    const expected = reference.slice(0, k);
    const times = [];
    for (let run = 0; run <= repetitions; run++) {
        const start = performance.now();
        const result = topK(books, k);
        const elapsed = performance.now() - start;
        assert.equal(result.length, k);
        for (let index = 0; index < k; index++) {
            assert.strictEqual(result[index], expected[index], `Incorrect result in ${topK.name}, k=${k}, index ${index}`);
            if (index > 0) assert.ok(result[index - 1].loans >= result[index].loans);
        }
        if (run > 0) times.push(elapsed);
    }
    times.sort((a, b) => a - b);
    return {
        Books: books.length,
        k,
        Algorithm: topK.name,
        "Median (ms)": times[Math.floor(repetitions / 2)].toFixed(4),
        "Highest loans": expected[0].loans,
        "Lowest loans": expected[k - 1].loans,
        Verification: "OK"
    };
}

console.log(`Node.js ${process.version}, ${process.platform} ${process.arch}, seed 6, ${repetitions} measurements`);
console.table([10, 5000].flatMap((k) => [
    measure(topBorrowed, k),
    measure(topBorrowedSelection, k)
]));
