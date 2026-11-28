const { mergeSort } = require("./ordenamiento");

// Return an ISBN-ordered copy for binary search.
function sortBooksByISBN(books) {
    return mergeSort(books, (a, b) => a.isbn.localeCompare(b.isbn));
}

// Find an ISBN by iterative binary search and optionally report each step.
function searchByISBN(sortedBooks, isbn, onStep) {
    let start = 0;
    let end = sortedBooks.length - 1;
    let comparisons = 0;

    while (start <= end) {
        const middle = Math.floor((start + end) / 2);
        const book = sortedBooks[middle];
        const order = book.isbn.localeCompare(isbn);
        comparisons++;
        onStep?.({ start, end, middle, isbn: book.isbn });

        if (order === 0) {
            return { book, comparisons };
        }
        if (order < 0) {
            start = middle + 1;
        } else {
            end = middle - 1;
        }
    }
    return { book: null, comparisons };
}

// Find an ISBN by recursively narrowing the interval and count the comparisons.
function searchByISBNRecursive(sortedBooks, isbn, start = 0, end = sortedBooks.length - 1) {
    if (start > end) {
        return { book: null, comparisons: 0 };
    }

    const middle = Math.floor((start + end) / 2);
    const book = sortedBooks[middle];
    const order = book.isbn.localeCompare(isbn);
    if (order === 0) {
        return { book, comparisons: 1 };
    }

    const result = order < 0
        ? searchByISBNRecursive(sortedBooks, isbn, middle + 1, end)
        : searchByISBNRecursive(sortedBooks, isbn, start, middle - 1);
    return { book: result.book, comparisons: result.comparisons + 1 };
}

// Find the leftmost matching ISBN and count the binary-search comparisons.
function findFirstISBN(sortedBooks, isbn) {
    let start = 0;
    let end = sortedBooks.length - 1;
    let position = -1;
    let comparisons = 0;

    while (start <= end) {
        const middle = Math.floor((start + end) / 2);
        const order = sortedBooks[middle].isbn.localeCompare(isbn);
        comparisons++;

        if (order < 0) {
            start = middle + 1;
        } else {
            if (order === 0) {
                position = middle;
            }
            end = middle - 1;
        }
    }
    return { position, comparisons };
}

// Return the index of the first copy, or -1 if the ISBN is absent.
function primeraPosicionIsbn(sortedBooks, isbn) {
    return findFirstISBN(sortedBooks, isbn).position;
}

// Collect consecutive copies of an ISBN and report the search and scan costs.
function searchISBNCopies(sortedBooks, isbn) {
    const { position, comparisons: binaryComparisons } = findFirstISBN(sortedBooks, isbn);
    const books = [];
    let scanComparisons = 0;

    if (position !== -1) {
        books.push(sortedBooks[position]);
        for (let i = position + 1; i < sortedBooks.length; i++) {
            scanComparisons++;
            if (sortedBooks[i].isbn.localeCompare(isbn) !== 0) {
                break;
            }
            books.push(sortedBooks[i]);
        }
    }

    return {
        position,
        books,
        count: books.length,
        comparisons: binaryComparisons + scanComparisons,
        binaryComparisons,
        scanComparisons
    };
}

module.exports = {
    sortBooksByISBN,
    searchByISBN,
    searchByISBNRecursive,
    primeraPosicionIsbn,
    firstISBNPosition: primeraPosicionIsbn,
    searchISBNCopies,
    buscarCopiasPorISBN: searchISBNCopies,
    ordenarPorISBN: sortBooksByISBN,
    buscarPorISBN: searchByISBN,
    buscarPorISBNIterativa: searchByISBN,
    buscarPorISBNRecursiva: searchByISBNRecursive
};
