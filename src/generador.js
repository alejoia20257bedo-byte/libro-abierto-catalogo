function generateRandomYear() {
    let year = Math.floor(Math.random() * (2026 - 1900 + 1) + 1900);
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

function generateRandomTitle() {
    const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
    return `${randomAdjective} ${randomNoun}`;
}

function generateRandomAuthor() {
    const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    return `${randomFirstName} ${randomLastName}`;
}

function generateRandomISBN() {
    // Math.random() generates a random decimal between 0 (inclusive) and 1 (exclusive)
    // Math.floor() rounds a number down to the nearest whole integer.
    const randomInt = Math.floor(Math.random() * 10000000000);
    const intString = String(randomInt);
    const tenDigits = intString.padStart(10, "0");
    return "978" + tenDigits;
}

function generarCatalogo(n, { duplicateCount = 0 } = {}) {
    if (!Number.isSafeInteger(duplicateCount) || duplicateCount < 0) {
        throw new RangeError("duplicateCount debe ser un entero no negativo");
    }
    let generatedBooks = [];
    let ISBNs = new Set();
    for (let i = 0; i < n; i++) {
        let generateISBN = generateRandomISBN();
        while (ISBNs.has(generateISBN)) {
            generateISBN = generateRandomISBN();
        }
        ISBNs.add(generateISBN);
        const book = {
            isbn: generateISBN,
            title: generateRandomTitle(),
            author: generateRandomAuthor(),
            year: generateRandomYear(),
            loans: Math.floor(Math.random() * 501)
        };
        generatedBooks.push(book);
    }
    if (duplicateCount > 0) {
        const original = generatedBooks[0];
        if (!original) {
            throw new RangeError("Se necesita al menos un libro para crear copias");
        }
        original.branch = "Sede 1";
        for (let i = 0; i < duplicateCount; i++) {
            generatedBooks.push({ ...original, branch: `Sede ${i + 2}` });
        }
    }
    return generatedBooks;
}

module.exports = { generarCatalogo };
