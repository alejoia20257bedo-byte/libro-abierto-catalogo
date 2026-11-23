function normalizeSearchText(text) {
    return text.trim().replace(/\s+/g, " ").toLowerCase();
}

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
