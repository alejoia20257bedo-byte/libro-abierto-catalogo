const books = require("./muestra");

console.table(books.slice(0, 5));

// Extract each book's publication year for the oldest and newest year calculations.
const years = books.map(book => book.year);
// Add each book's loans to the running total.
const totalLoans = books.reduce((total, book) => total + book.loans, 0);

console.log("Año más antiguo:", Math.min(...years));
console.log("Año más reciente:", Math.max(...years));
console.log("Total de préstamos:", totalLoans);
