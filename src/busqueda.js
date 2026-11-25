// Normalize case and spacing so equivalent queries match.
function normalizeSearchText(text) {
    return text.trim().replace(/\s+/g, " ").toLowerCase();
}

// Find the first exact title match and count the books examined.
function searchByTitle(books, title) {
    let comparisons = 0;
    const normalizedSearch = normalizeSearchText(title);
    for (const book of books) {
        comparisons++;
        const normalizedBookTitle = normalizeSearchText(book.title);
        if (normalizedSearch === normalizedBookTitle) {
            return { book, comparisons };
        }
    }
    return { book: null, comparisons };
}

// Collect all exact author matches and count the books examined.
function searchByAuthor(books, author) {
    const matchingBooks = [];
    let comparisons = 0;
    const normalizedSearch = normalizeSearchText(author);
    for (const book of books) {
        comparisons++;
        const normalizedAuthorName = normalizeSearchText(book.author);
        if (normalizedSearch === normalizedAuthorName) {
            matchingBooks.push(book);
        }
    }
    return { books: matchingBooks, comparisons };
}

// Collect titles containing the query and count the books examined.
function searchByWord(books, word) {
    const matchingBooks = [];
    let comparisons = 0;
    const normalizedSearchWord = normalizeSearchText(word);
    for (const book of books) {
        comparisons++;
        const normalizedBookTitle = normalizeSearchText(book.title);
        if (normalizedBookTitle.includes(normalizedSearchWord)) {
            matchingBooks.push(book);
        }
    }
    return { books: matchingBooks, comparisons };
}

module.exports = {
    searchByTitle,
    searchByAuthor,
    searchByWord,
    buscarPorTitulo: searchByTitle,
    buscarPorAutor: searchByAuthor,
    buscarPorPalabra: searchByWord
};
