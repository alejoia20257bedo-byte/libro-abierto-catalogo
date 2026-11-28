const { generateCatalog } = require("./generador");
const { searchByTitle, searchByAuthor, searchByWord } = require("./busqueda");
const { sortBooksByISBN, searchISBNCopies } = require("./busquedaBinaria");

const { mergeSort, byTitle, topBorrowed, autocomplete, insertionSort, byYear, byAuthorAndTitle } = require("./ordenamiento");

// Build the catalog and prepare its ISBN and title indexes once.
function createCatalog({ duplicateCount = 3 } = {}) {
    const books = generateCatalog(10000, { duplicateCount });
    const booksByISBN = sortBooksByISBN(books);
    const booksByTitle = mergeSort(books, byTitle);

    return {
        books,
        booksByISBN,
        booksByTitle,
        // Find the first book with the requested title.
        searchByTitle: title => searchByTitle(books, title),
        // Collect books by the requested author.
        searchByAuthor: author => searchByAuthor(books, author),
        // Collect books whose titles contain the query.
        searchByWord: word => searchByWord(books, word),
        // Find all copies of the requested ISBN in the ordered catalog.
        searchByISBN: isbn => searchISBNCopies(booksByISBN, isbn),
        topBorrowed: k => topBorrowed(books, k),
        autocomplete: (prefix, max) => autocomplete(booksByTitle, prefix, max),
        listInventory: () => mergeSort(books, byAuthorAndTitle),
        sortExhibitionByYear: selection => insertionSort(selection, byYear).sortedArray
    };
}

// Print example catalog queries with their results and comparison counts.
function printDemo() {
    const catalog = createCatalog();
    const [first, second] = catalog.books;
    const [word] = first.title.split(" ");
    const titleResult = catalog.searchByTitle(first.title);
    const authorResult = catalog.searchByAuthor(first.author);
    const wordResult = catalog.searchByWord(word);
    const rows = [
        ["Title", first.title, "Linear", titleResult.book?.title ?? "No matches", titleResult.comparisons],
        ["Author", first.author, "Linear", `${authorResult.books.length} matches`, authorResult.comparisons],
        ["Word", word, "Linear", `${wordResult.books.length} matches`, wordResult.comparisons]
    ];

    for (const isbn of [first.isbn, second.isbn, "9790000000000"]) {
        const result = catalog.searchByISBN(isbn);
        // Extract the branch names from the ISBN matches.
        const branches = result.books.map(book => book.branch).filter(Boolean);
        const branchDetails = branches.length ? ` (${branches.join(", ")})` : "";
        rows.push([
            "ISBN", isbn, "Binary search + scan",
            `${result.count} ${result.count === 1 ? "copy" : "copies"}${branchDetails}`,
            `${result.comparisons} (${result.binaryComparisons} + ${result.scanComparisons})`
        ]);
    }

    console.log(`Libro Abierto v1.0 · ${catalog.books.length} records`);
    console.log("ISBN comparisons: total (binary search + scan).");
    // Convert each result row into an object with named table columns.
    console.table(rows.map(([Type, Query, Algorithm, Result, Comparisons]) => ({
        Type, Query, Algorithm, Result, Comparisons
    })));

    console.log("Top 10 most borrowed books");
    console.table(catalog.topBorrowed(10).map(({ isbn, title, loans }) => ({
        ISBN: isbn, Title: title, Loans: loans
    })));

    console.log("Title autocomplete (up to five suggestions)");
    const prefixes = [word.slice(0, 2), first.title.toUpperCase(), "zzz"];
    console.table(prefixes.map(prefix => {
        const suggestions = catalog.autocomplete(prefix, 5);
        return {
            Prefix: prefix,
            Suggestions: suggestions.map(book => book.title).join(", ") || "No matches"
        };
    }));

    console.log("Inventory by author and title (first five records)");
    console.table(catalog.listInventory().slice(0, 5).map(({ isbn, author, title }) => ({
        ISBN: isbn, Author: author, Title: title
    })));

    console.log("Exhibition catalog · 20 books sorted by year");
    console.table(catalog.sortExhibitionByYear(catalog.books.slice(0, 20)).map(({ year, title, author }) => ({
        Year: year, Title: title, Author: author
    })));
}

if (require.main === module) {
    printDemo();
}

// Preserve the original course API for callers using this entry point.
function createLegacyCatalog(options) {
    const catalog = createCatalog(options);
    return {
        libros: catalog.books,
        librosOrdenados: catalog.booksByISBN,
        librosPorTitulo: catalog.booksByTitle,
        porTitulo: catalog.searchByTitle,
        porAutor: catalog.searchByAuthor,
        porPalabra: catalog.searchByWord,
        porISBN: catalog.searchByISBN,
        topPrestados: catalog.topBorrowed,
        autocompletar: catalog.autocomplete,
        exhibicionPorAnio: catalog.sortExhibitionByYear
    };
}

module.exports = { createCatalog, crearCatalogo: createLegacyCatalog };
