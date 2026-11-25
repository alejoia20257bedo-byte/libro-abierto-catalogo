const { buscarPorTitulo } = require("./busqueda");
const sampleBooks = require("./muestra");

const measurements = [];
for (const size of [100, 1000, 10000]) {
    // Generate a distinct title for each position so the first match is predictable.
    const books = Array.from({ length: size }, (_, index) => ({
        title: `Libro de prueba ${index + 1}`
    }));
    const middleIndex = Math.floor((size - 1) / 2);

    measurements.push({
        Catálogo: size,
        Primero: buscarPorTitulo(books, books[0].title).comparisons,
        Medio: buscarPorTitulo(books, books[middleIndex].title).comparisons,
        Último: buscarPorTitulo(books, books[size - 1].title).comparisons,
        Ausente: buscarPorTitulo(books, "Título inexistente").comparisons
    });
}

console.table(measurements);

const { book, comparisons } = buscarPorTitulo(sampleBooks, "Delirio");
console.log(`${book.title}: ${comparisons} comparaciones`);
