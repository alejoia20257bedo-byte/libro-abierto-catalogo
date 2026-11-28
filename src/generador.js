// Pick a publication year from 1900 through 2026.
function generateRandomYear(random) {
    let year = Math.floor(random() * (2026 - 1900 + 1) + 1900);
    return year;
}

const adjectives = [
    "mysterious",
    "ancient",
    "forgotten",
    "silent",
    "golden"
];

const nouns = [
    "labyrinth",
    "shadow",
    "manuscript",
    "river",
    "memory"
];

const firstNames = [
    "John",
    "Jane",
    "Bob",
    "Alice",
    "Mike"
];
const lastNames = [
    "Smith",
    "Doe",
    "Johnson",
    "Williams",
    "Brown"
];

// Combine a randomly chosen adjective and noun into a synthetic title.
function generateRandomTitle(random) {
    const randomAdjective = adjectives[Math.floor(random() * adjectives.length)];
    const randomNoun = nouns[Math.floor(random() * nouns.length)];
    return `${randomAdjective} ${randomNoun}`;
}

// Combine a randomly chosen first and last name into a synthetic author.
function generateRandomAuthor(random) {
    const randomFirstName = firstNames[Math.floor(random() * firstNames.length)];
    const randomLastName = lastNames[Math.floor(random() * lastNames.length)];
    return `${randomFirstName} ${randomLastName}`;
}

// Create a synthetic 13-digit ISBN with the 978 prefix.
function generateRandomISBN(random) {
    // Math.random() generates a random decimal between 0 (inclusive) and 1 (exclusive)
    // Math.floor() rounds a number down to the nearest whole integer.
    const randomInt = Math.floor(random() * 10000000000);
    const intString = String(randomInt);
    const tenDigits = intString.padStart(10, "0");
    return "978" + tenDigits;
}

// Generate books with distinct ISBNs and optionally add branch copies of the first book.
function generateCatalog(n, { duplicateCount = 0, random = Math.random } = {}) {
    if (!Number.isSafeInteger(duplicateCount) || duplicateCount < 0) {
        throw new RangeError("duplicateCount must be a non-negative integer");
    }
    let generatedBooks = [];
    let ISBNs = new Set();
    for (let i = 0; i < n; i++) {
        let generateISBN = generateRandomISBN(random);
        while (ISBNs.has(generateISBN)) {
            generateISBN = generateRandomISBN(random);
        }
        ISBNs.add(generateISBN);
        const book = {
            isbn: generateISBN,
            title: generateRandomTitle(random),
            author: generateRandomAuthor(random),
            year: generateRandomYear(random),
            loans: Math.floor(random() * 501)
        };
        generatedBooks.push(book);
    }
    if (duplicateCount > 0) {
        const original = generatedBooks[0];
        if (!original) {
            throw new RangeError("At least one book is required to create copies");
        }
        original.branch = "Sede 1";
        for (let i = 0; i < duplicateCount; i++) {
            generatedBooks.push({ ...original, branch: `Sede ${i + 2}` });
        }
    }
    return generatedBooks;
}

// Copy a year-ordered catalog and add inversions by swapping disjoint pairs near the end.
function displaceLateBooks(sortedBooks, changes = 0) {
    if (!Number.isSafeInteger(changes) || changes < 0) {
        throw new RangeError("changes must be a non-negative integer");
    }

    const books = [...sortedBooks];
    const firstPosition = books.length - Math.max(2, Math.ceil(books.length / 4));
    let swaps = 0;
    for (let i = books.length - 2; i >= Math.max(0, firstPosition) && swaps < changes; i--) {
        if (books[i].year === books[i + 1].year) {
            continue;
        }
        [books[i], books[i + 1]] = [books[i + 1], books[i]];
        swaps++;
        i--;
    }
    return books;
}

// Generate a catalog ordered by year with a limited number of late inversions.
function nearlySorted(n, changes = 0) {
    if (!Number.isSafeInteger(n) || n < 0) {
        throw new RangeError("n must be a non-negative integer");
    }
    // Compare publication years from oldest to newest.
    const sortedBooks = generateCatalog(n).sort((a, b) => a.year - b.year);
    return displaceLateBooks(sortedBooks, changes);
}

module.exports = {
    generateCatalog,
    nearlySorted,
    displaceLateBooks,
    generarCatalogo: generateCatalog,
    casiOrdenado: nearlySorted
};
