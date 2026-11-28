const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
    topBorrowed, topBorrowedSelection, normalizeText, byTitle,
    firstPrefixPosition, autocomplete, mergeSort
} = require("../src/ordenamiento");

for (const topK of [topBorrowed, topBorrowedSelection]) {
    test(`${topK.name}: descending order, stable ties, and unchanged catalog`, () => {
        const [a, b, c, d, e, f] = [8, 4, 8, 12, 8, 0].map((loans, index) =>
            Object.freeze({ title: String(index), loans })
        );
        const books = Object.freeze([a, b, c, d, e, f]);

        assert.deepEqual(topK(books, 3), [d, a, c]);
        assert.deepEqual(topK(books, books.length), [d, a, c, e, b, f]);
        assert.strictEqual(topK(books, 1)[0], d);
    });

    test(`${topK.name}: k limits and an empty catalog`, () => {
        const books = [{ loans: 3 }, { loans: 1 }];
        for (const k of [-2, 0, 0.8, NaN]) assert.deepEqual(topK(books, k), []);
        for (const k of [2, 9, Infinity]) assert.deepEqual(topK(books, k), books);
        assert.deepEqual(topK(books, 1.9), books.slice(0, 1));
        assert.deepEqual(topK([], 4), []);
    });
}

const [delirio, casa, caida, casas, voragine, rios] = [
    "Delirio", "La casa grande", "La caída", "La casa de las dos palmas",
    "La vorágine", "Los ríos"
].map((title) => Object.freeze({ title }));
const catalog = Object.freeze([casa, rios, caida, delirio, casas, voragine]);
const sorted = mergeSort(catalog, byTitle);

test("autocomplete returns frequent, unique, or missing matches", () => {
    assert.deepEqual(autocomplete(sorted, "la ca", 10), [caida, casas, casa]);
    assert.deepEqual(autocomplete(sorted, "LA CAÍ", 10), [caida]);
    assert.strictEqual(autocomplete(sorted, "del", 1)[0], delirio);
    for (const prefix of ["!", "gran", "la ce", "zzz"]) {
        assert.deepEqual(autocomplete(sorted, prefix, 10), []);
    }
});

test("autocomplete handles an empty prefix, result limits, and an empty catalog", () => {
    assert.deepEqual(autocomplete(sorted, "", 2), [delirio, caida]);
    assert.deepEqual(autocomplete(sorted, "", 20), sorted);
    assert.deepEqual(autocomplete(sorted, "", Infinity), sorted);
    assert.deepEqual(autocomplete(sorted, "la ca", 1.9), [caida]);
    for (const max of [-2, 0, 0.8, NaN]) assert.deepEqual(autocomplete(sorted, "", max), []);
    assert.deepEqual(autocomplete([], "", 5), []);
});

test("the lower bound returns the first valid index or the end", () => {
    assert.equal(firstPrefixPosition(sorted, ""), 0);
    assert.equal(firstPrefixPosition(sorted, "la ca"), 1);
    assert.equal(firstPrefixPosition(sorted, "la ce"), 4);
    assert.equal(firstPrefixPosition(sorted, "zzz"), sorted.length);
    assert.equal(firstPrefixPosition([], "la"), 0);
});

test("title ordering and prefix matching agree on punctuation, spaces, and accents", () => {
    const [accented, spaced, plain, hyphen, softHyphen, tight, enye, n, question] = [
        "ÁB", "a b", "ab", "a-b", "a\u00adb", "aba", "Ñandú", "Nandu", "¿Ab?"
    ].map((title) => ({ title }));
    const titles = mergeSort([accented, spaced, plain, hyphen, softHyphen, tight, enye, n, question], byTitle);

    assert.equal(normalizeText("A\u0301B Ñ"), "ab n");
    assert.deepEqual(titles, [spaced, hyphen, accented, plain, tight, softHyphen, enye, n, question]);
    assert.equal(firstPrefixPosition(titles, "ÁB"), 2);
    assert.deepEqual(autocomplete(titles, "ÁB", 10), [accented, plain, tight]);
    assert.deepEqual(autocomplete(titles, "a ", 10), [spaced]);
    assert.deepEqual(autocomplete(titles, "a-", 10), [hyphen]);
    assert.deepEqual(autocomplete(titles, "a\u00ad", 10), [softHyphen]);
    assert.deepEqual(autocomplete(titles, "nan", 10), [enye, n]);
    assert.deepEqual(autocomplete(titles, "¿á", 10), [question]);
});
