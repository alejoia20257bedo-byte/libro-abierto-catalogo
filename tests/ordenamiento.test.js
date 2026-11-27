const test = require("node:test");
const assert = require("node:assert/strict");
const {
    byYear, porAnio, bubbleSortOptimized, selectionSort, insertionSort,
    byAuthorAndTitle, porAutorYTitulo, byLoansDescending, porPrestamosDesc,
    reverseComparator, invertir, mergeSort, measureMergeSort,
    partition, quickSort, quickSortRandomInPlace, measureQuickSort, measureQuickSortRandom
} = require("../src/ordenamiento");
const { nearlySorted, casiOrdenado, displaceLateBooks } = require("../src/generador");

// Verify Spanish collation, author precedence, and the comparator aliases.
test("ordena por autor y título en español y expone los alias de los comparadores", () => {
    assert.equal(porAutorYTitulo, byAuthorAndTitle);
    assert.equal(porPrestamosDesc, byLoansDescending);
    assert.equal(invertir, reverseComparator);

    const first = { author: "Álvaro", title: "Zorro" };
    const second = { author: "Berta", title: "Abeja" };
    assert.ok(byAuthorAndTitle(first, second) < 0);
    assert.ok(byAuthorAndTitle(first, { author: "alvaro", title: "Árbol" }) > 0);
    assert.equal(byAuthorAndTitle(first, { author: "alvaro", title: "zorro" }), 0);
});

test("la primera partición de Lomuto coloca 2002 en el índice 4 con siete comparaciones", () => {
    const years = [2006, 1967, 2004, 1924, 1999, 2007, 1988, 2002];
    const compared = [];
    const pivotIndex = partition(years, 0, years.length - 1, (year, pivot) => {
        assert.equal(pivot, 2002);
        compared.push(year);
        return year - pivot;
    });
    assert.equal(pivotIndex, 4);
    assert.deepEqual(compared, [2006, 1967, 2004, 1924, 1999, 2007, 1988]);
    assert.deepEqual(years, [1967, 1924, 1999, 1988, 2002, 2007, 2006, 2004]);
});

test("ambas variantes ordenan entradas variadas y cuentan cada llamada al comparador", () => {
    const compare = (a, b) => a - b;
    const inputs = [[], [2], [3, 0, 4, 1, 2, 1], [0, 1, 1, 2, 3, 4], [4, 3, 2, 1, 1, 0]];
    const measurements = [
        measureQuickSort,
        (array, compare) => measureQuickSortRandom(array, compare, () => 0.5)
    ];
    for (const input of inputs) {
        const expected = [...input].sort(compare);
        const frozen = Object.freeze(input);
        const copy = quickSort(frozen, compare);
        assert.deepEqual(copy, expected);
        assert.notEqual(copy, frozen);

        const mutable = [...input];
        assert.equal(quickSortRandomInPlace(mutable, compare, () => 0.5), mutable);
        assert.deepEqual(mutable, expected);

        for (const measure of measurements) {
            let calls = 0;
            const result = measure(frozen, (a, b) => {
                calls++;
                return compare(a, b);
            });
            assert.deepEqual(result, { sortedArray: expected, comparisons: calls });
            assert.notEqual(result.sortedArray, frozen);
        }
    }
});

test("un pivote aleatorio también puede invertir el orden relativo de dos libros empatados", () => {
    const first = { year: 2000, title: "A" };
    const second = { year: 2000, title: "B" };
    const later = { year: 2001, title: "C" };
    const books = [first, second, later];
    assert.deepEqual(quickSortRandomInPlace(books, byYear, () => 0), [second, first, later]);
});

test("Quick Sort fijo ordena 10.000 claves ascendentes sin desbordar la pila", () => {
    const values = Object.freeze(Array.from({ length: 10000 }, (_, index) => index));
    const result = measureQuickSort(values, (a, b) => a - b);
    assert.deepEqual(result, { sortedArray: values, comparisons: 49_995_000 });
});

// Verify loan order, comparator reversal, and preservation of ties.
test("ordena préstamos y permite invertir comparadores sin cambiar sus empates", () => {
    const older = { year: 1995, loans: 20 };
    const newer = { year: 2009, loans: 5 };
    const books = [older, newer];

    assert.equal(byLoansDescending(older, newer), -15);
    assert.deepEqual(insertionSort(books, byLoansDescending).sortedArray, [older, newer]);
    assert.deepEqual(insertionSort(books, invertir(porAnio)).sortedArray, [newer, older]);
    assert.deepEqual(insertionSort(books, reverseComparator(byLoansDescending)).sortedArray, [newer, older]);
    assert.equal(reverseComparator(byLoansDescending)(older, older), 0);
    assert.equal(reverseComparator(reverseComparator(byLoansDescending))(older, newer), -15);
});

// Check each algorithm's comparison and movement counts against the hand trace.
test("cuenta llamadas al comparador y movimientos de la traza sin mutar la entrada", () => {
    // Turn each trace year into an immutable book record.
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
        // Count comparator calls independently while ordering by year.
        const result = sort(books, (a, b) => {
            calls++;
            return byYear(a, b);
        });
        assert.deepEqual(result, { sortedArray: expected, ...counts });
        assert.equal(calls, counts.comparisons);
    }
});

// Check trivial inputs and verify that insertion sort preserves the order of equal years.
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
        // Extract the years to compare the sorted keys.
        assert.deepEqual(sortedArray.map(book => book.year), [1999, 2000, 2000]);
    }
    const stable = insertionSort([first, second, earlier], byYear).sortedArray;
    assert.equal(stable[1], first);
    assert.equal(stable[2], second);
});

// Check that late swaps are disjoint and that the generator handles ties, limits, and invalid inputs.
test("crea inversiones disjuntas al final y limita los cambios a los pares disponibles", () => {
    const years = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 18, 19];
    // Wrap fixture years in book records for the displacement helper.
    const books = Object.freeze(years.map(year => ({ year })));
    const displaced = displaceLateBooks(books, 100);
    // Extract the displaced years to compare the resulting sequence.
    assert.deepEqual(displaced.map(book => book.year), [...years.slice(0, 15), 16, 18, 17, 19, 18]);
    assert.deepEqual(displaceLateBooks(books, 0), books);
    assert.deepEqual(displaceLateBooks(books.slice(17, 19), 2), books.slice(17, 19));
    assert.equal(casiOrdenado, nearlySorted);
    assert.deepEqual(nearlySorted(0, 5), []);
    assert.equal(nearlySorted(1, 5).length, 1);
    // Check each year's order relative to the preceding book.
    assert.ok(nearlySorted(20, 0).every((book, i, catalog) => i === 0 || catalog[i - 1].year <= book.year));
    // Attempt to generate a catalog with a negative size.
    assert.throws(() => nearlySorted(-1, 0), RangeError);
    for (const changes of [-1, 1.5, NaN, Infinity]) {
        // Attempt to generate a catalog with the current invalid change count.
        assert.throws(() => nearlySorted(0, changes), RangeError);
    }
});

// Check the exact hand trace and count comparator calls independently.
test("Merge Sort ordena cuatro años con exactamente cinco comparaciones", () => {
    const years = Object.freeze([2006, 1967, 2004, 1924]);
    let calls = 0;
    const result = measureMergeSort(years, (a, b) => {
        calls++;
        return a - b;
    });
    assert.deepEqual(result, { sortedArray: [1924, 1967, 2004, 2006], comparisons: 5 });
    assert.equal(calls, 5);
});

// Check copies for trivial inputs and ties that cross the split.
test("Merge Sort conserva empates y devuelve una copia para entradas triviales", () => {
    const first = { year: 2000 };
    const second = { year: 2000 };
    const earlier = { year: 1999 };
    for (const books of [[], [first]]) {
        const result = measureMergeSort(books, byYear);
        assert.deepEqual(result, { sortedArray: books, comparisons: 0 });
        assert.notEqual(result.sortedArray, books);
    }
    const sorted = mergeSort(Object.freeze([first, second, earlier]), byYear);
    assert.deepEqual(sorted, [earlier, first, second]);
    assert.equal(sorted[1], first);
    assert.equal(sorted[2], second);
});
