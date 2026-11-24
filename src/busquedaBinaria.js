function sortBooksByISBN(books) {
    return [...books].sort((a, b) => a.isbn.localeCompare(b.isbn));
}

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

module.exports = {
    sortBooksByISBN,
    searchByISBN,
    searchByISBNRecursive,
    ordenarPorISBN: sortBooksByISBN,
    buscarPorISBN: searchByISBN,
    buscarPorISBNIterativa: searchByISBN,
    buscarPorISBNRecursiva: searchByISBNRecursive
};
