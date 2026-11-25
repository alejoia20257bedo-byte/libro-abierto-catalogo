const test = require("node:test");
const assert = require("node:assert/strict");
const { byYear, bubbleSortOptimized, selectionSort, insertionSort } = require("../src/ordenamiento");
const { nearlySorted, casiOrdenado, displaceLateBooks } = require("../src/generador");

test("cuenta llamadas al comparador y movimientos de la traza sin mutar la entrada", () => {
    const books = [2006, 1967, 2004, 1924, 1999].map(year => Object.freeze({ year }));
    Object.freeze(books);
    const expected = [...books].sort(byYear);
    const cases = [
        [bubbleSortOptimized, { comparisons: 10, swaps: 7 }],
        [selectionSort, { comparisons: 10, swaps: 3 }],
        [insertionSort, { comparisons: 9, swaps: 0, shifts: 7, insertions: 4 }]
    ];
    for (const [sort, counts] of cases) {
        let calls = 0;
        const result = sort(books, (a, b) => {
            calls++;
            return byYear(a, b);
        });
        assert.deepEqual(result, { sortedArray: expected, ...counts });
        assert.equal(calls, counts.comparisons);
    }
});

test("ordena entradas vacías, unitarias y con empates", () => {
    const first = { year: 2000 };
    const second = { year: 2000 };
    const earlier = { year: 1999 };
    for (const sort of [bubbleSortOptimized, selectionSort, insertionSort]) {
        for (const books of [[], [first]]) {
            const result = sort(books, byYear);
            assert.deepEqual(result.sortedArray, books);
            assert.notEqual(result.sortedArray, books);
            assert.equal(result.comparisons, 0);
            assert.equal(result.swaps, 0);
        }
        const { sortedArray } = sort([first, second, earlier], byYear);
        assert.deepEqual(sortedArray.map(book => book.year), [1999, 2000, 2000]);
    }
    const stable = insertionSort([first, second, earlier], byYear).sortedArray;
    assert.equal(stable[1], first);
    assert.equal(stable[2], second);
});

test("crea inversiones disjuntas al final y limita los cambios a los pares disponibles", () => {
    const years = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19];
    const books = Object.freeze(years.map(year => ({ year })));
    const displaced = displaceLateBooks(books, 100);
    assert.deepEqual(displaced.map(book => book.year), [...years.slice(0, 15), 16, 18, 17, 19, 18]);
    assert.deepEqual(displaceLateBooks(books, 0), books);
    assert.deepEqual(displaceLateBooks(books.slice(17, 19), 2), books.slice(17, 19));
    assert.equal(casiOrdenado, nearlySorted);
    assert.deepEqual(nearlySorted(0, 5), []);
    assert.equal(nearlySorted(1, 5).length, 1);
    assert.ok(nearlySorted(20, 0).every((book, i, catalog) => i === 0 || catalog[i - 1].year <= book.year));
    assert.throws(() => nearlySorted(-1, 0), RangeError);
    for (const changes of [-1, 1.5, NaN, Infinity]) {
        assert.throws(() => nearlySorted(0, changes), RangeError);
    }
});
