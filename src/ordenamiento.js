
// Compare books by publication year from oldest to newest.
function byYear(a, b) {
    return a.year - b.year
}

// Sort a copy by swapping out-of-order neighbors and count comparisons and swaps.
function bubbleSort(array, compare) {
    let copy = [...array]
    let comparisons = 0
    let swaps = 0
    for (let i = 0; i < copy.length - 1; i++) {
        // The first loop keeps track of the number of passes.
        for (let j = 0; j < copy.length - i - 1; j++) {
            // The second loop compares the element next to each other and swap them if they're in the wrong order.
            // if the result of compare is grater than 0, it means that the second element should come first.
            comparisons++;
            if (compare(copy[j], copy[j + 1]) > 0) {
                [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
                swaps++;
            }
        }
    }
    return {
        sortedArray: copy,
        comparisons,
        swaps
    }
}

// Sort a copy with adjacent swaps and stop after a pass with no swaps.
function bubbleSortOptimized(array, compare) {
    const copy = [...array];
    let comparisons = 0;
    // Use swaps as a total counter
    let swaps = 0;
    for (let i = 0; i < copy.length - 1; i++) {
        // swapped as a flag for the current pass.
        let swapped = false;
        for (let j = 0; j < copy.length - i - 1; j++) {
            comparisons++;
            if (compare(copy[j], copy[j + 1]) > 0) {
                [copy[j], copy[j + 1]] = [copy[j + 1], copy[j]];
                swaps++;
                swapped = true;
            }
        }
        if (!swapped) {
            break;
        }
    }
    return { sortedArray: copy, comparisons, swaps };
}

// Sort a copy by selecting the minimum on each pass and count comparisons and swaps.
function selectionSort(array, compare) {
    let copy = [...array]
    let comparisons = 0
    let swaps = 0
    for (let i = 0; i < copy.length - 1; i++) {
        let minIndex = i
        for (let j = i + 1; j < copy.length; j++) {
            comparisons++
            if (compare(copy[j], copy[minIndex]) < 0) {
                minIndex = j
            }
        }
        if (minIndex !== i) {
            [copy[i], copy[minIndex]] = [copy[minIndex], copy[i]]
            swaps++
        }
    }
    return {
        sortedArray: copy,
        comparisons,
        swaps
    }
}

// Sort a copy by inserting each item into the ordered prefix and count comparisons, shifts, and insertions.
function insertionSort(array, compare) {
    const copy = [...array];
    let comparisons = 0;
    let shifts = 0;
    let insertions = 0;
    for (let i = 1; i < copy.length; i++) {
        const key = copy[i];
        let j = i - 1;
        while (j >= 0) {
            comparisons++;
            if (compare(copy[j], key) <= 0) {
                break;
            }
            copy[j + 1] = copy[j];
            shifts++;
            j--;
        }
        if (j + 1 !== i) {
            copy[j + 1] = key;
            insertions++;
        }
    }
    return {
        sortedArray: copy,
        comparisons,
        swaps: 0,
        shifts,
        insertions
    };
}

// Compare authors first, then titles when authors compare as equal.
function byAuthorAndTitle(bookA, bookB) {
    const authorsComparison = bookA.author.localeCompare(bookB.author, "es", {
        sensitivity: "base"
    });
    if (authorsComparison !== 0) {
        return authorsComparison;
    }
    return bookA.title.localeCompare(bookB.title, "es", {
        sensitivity: "base"
    });
}

// Compare books from most to fewest loans.
function byLoansDescending(bookA, bookB) {
    return bookB.loans - bookA.loans;
}

// Reverse a comparator's order by swapping its arguments.
function reverseComparator(compare) {
    return (a, b) => compare(b, a);
}

// The merge function combines two already sorted arrays into one sorted array.
function merge(left, right, compare) {
    const result = []
    let i = 0
    let j = 0
    while (i < left.length && j < right.length) {
        // The <= 0 makes the merge stable by taking the left item first when two items compare as equal
        if (compare(left[i], right[j]) <= 0) {
            result.push(left[i])
            i++
        } else {
            result.push(right[j])
            j++
        }
    }
    // concat() creates a new array by joining arrays end to end.
    return result.concat(left.slice(i)).concat(right.slice(j))
}

// mergeSort sorts an entire array in the order defined by compare.
function mergeSort(array, compare) {
    if (array.length <= 1) {
        return [...array]
    }
    const middle = Math.floor(array.length / 2)
    const left = array.slice(0, middle)
    const right = array.slice(middle)
    return merge(
        mergeSort(left, compare),
        mergeSort(right, compare),
        compare
    )
}

// Count exactly one comparison per call to the supplied comparator.
function measureMergeSort(array, compare) {
    let comparisons = 0
    const sortedArray = mergeSort(array, (a, b) => {
        comparisons++
        return compare(a, b)
    })
    return { sortedArray, comparisons }
}

// Partition the inclusive range around its last element using Lomuto's scheme.
function partition(array, start, end, compare) {
    // The pivot is the element used to divide the current section of the array
    const pivot = array[end]
    let i = start - 1
    for (let j = start; j < end; j++) {
        if (compare(array[j], pivot) <= 0) {
            i++
            [array[i], array[j]] = [array[j], array[i]]
        }
    }
    [array[i + 1], array[end]] = [array[end], array[i + 1]]
    return i + 1
}

// Recurse on the smaller partition and iterate over the larger one to bound stack depth.
function quickSortRecursive(array, start, end, compare, random) {
    while (start < end) {
        if (random) {
            const chosen = start + Math.floor(random() * (end - start + 1))
            const pivot = array[chosen]
            array[chosen] = array[end]
            array[end] = pivot
        }
        const pivotIndex = partition(array, start, end, compare)
        if (pivotIndex - start < end - pivotIndex) {
            quickSortRecursive(array, start, pivotIndex - 1, compare, random)
            start = pivotIndex + 1
        } else {
            quickSortRecursive(array, pivotIndex + 1, end, compare, random)
            end = pivotIndex - 1
        }
    }
}

// Sort a shallow copy using the last element of each partition as the pivot.
function quickSort(array, compare) {
    const copy = [...array]
    quickSortRecursive(copy, 0, copy.length - 1, compare)
    return copy
}

// Sort the supplied array in place using a random pivot from each partition.
function quickSortRandomInPlace(array, compare, random = Math.random) {
    quickSortRecursive(array, 0, array.length - 1, compare, random)
    return array
}

// Count each call to the comparator, including when two elements tie.
function measureQuickSort(array, compare) {
    let comparisons = 0
    const sortedArray = quickSort(array, (a, b) => {
        comparisons++
        return compare(a, b)
    })
    return { sortedArray, comparisons }
}

// Measure the random-pivot variant on a copy so the lab can reuse its input.
function measureQuickSortRandom(array, compare, random = Math.random) {
    let comparisons = 0
    const sortedArray = quickSortRandomInPlace([...array], (a, b) => {
        comparisons++
        return compare(a, b)
    }, random)
    return { sortedArray, comparisons }
}

// Return the most borrowed books, preserving catalog order when loan counts tie.
function topBorrowed(books, k) {
    const limit = Math.min(Math.trunc(k), books.length);
    if (!(limit > 0)) return [];

    return mergeSort(books, byLoansDescending).slice(0, limit);
}

// Select only the requested positions, keeping the original index as a tie-breaker.
function topBorrowedSelection(books, k) {
    const limit = Math.min(Math.trunc(k), books.length);
    if (!(limit > 0)) return [];

    const positions = books.map((_, index) => index);
    for (let i = 0; i < limit; i++) {
        let maxIndex = i;
        for (let j = i + 1; j < positions.length; j++) {
            const candidate = positions[j];
            const best = positions[maxIndex];
            const comparison = byLoansDescending(books[candidate], books[best]);
            if (comparison < 0 || (comparison === 0 && candidate < best)) {
                maxIndex = j;
            }
        }
        [positions[i], positions[maxIndex]] = [positions[maxIndex], positions[i]];
    }
    return positions.slice(0, limit).map((index) => books[index]);
}

// Fold accents and case while keeping punctuation and spacing.
function normalizeText(text) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// Use code-unit order so titles sharing a literal prefix remain contiguous.
function compareNormalizedText(left, right) {
    if (left < right) return -1;
    if (left > right) return 1;
    return 0;
}

// Compare titles for the catalog used by autocomplete.
function byTitle(bookA, bookB) {
    return compareNormalizedText(normalizeText(bookA.title), normalizeText(bookB.title));
}

// Find the first position at or after the prefix in a catalog ordered by byTitle.
function firstPrefixPosition(sortedBooks, prefix) {
    const normalizedPrefix = normalizeText(prefix);
    let left = 0;
    let right = sortedBooks.length;
    while (left < right) {
        const middle = Math.floor((left + right) / 2);
        const normalizedBookTitle = normalizeText(sortedBooks[middle].title);
        if (compareNormalizedText(normalizedBookTitle, normalizedPrefix) < 0) {
            left = middle + 1;
        } else {
            right = middle;
        }
    }
    return left;
}

// Return up to max consecutive matches from a catalog ordered by byTitle.
function autocomplete(sortedBooks, prefix, max) {
    const limit = Math.min(Math.trunc(max), sortedBooks.length);
    if (!(limit > 0)) return [];

    const firstPosition = firstPrefixPosition(sortedBooks, prefix);
    const normalizedPrefix = normalizeText(prefix);
    const results = [];
    for (let index = firstPosition; index < sortedBooks.length && results.length < limit; index++) {
        const currentBook = sortedBooks[index];
        if (!normalizeText(currentBook.title).startsWith(normalizedPrefix)) break;
        results.push(currentBook);
    }
    return results;
}

module.exports = {
    byYear,
    byAuthorAndTitle,
    byLoansDescending,
    reverseComparator,
    bubbleSort,
    bubbleSortOptimized,
    selectionSort,
    insertionSort,
    mergeSort,
    measureMergeSort,
    partition,
    quickSort,
    quickSortRandomInPlace,
    measureQuickSort,
    measureQuickSortRandom,
    topBorrowed,
    topBorrowedSelection,
    normalizeText,
    byTitle,
    firstPrefixPosition,
    autocomplete,
    porAnio: byYear,
    porAutorYTitulo: byAuthorAndTitle,
    porPrestamosDesc: byLoansDescending,
    invertir: reverseComparator,
    topPrestados: topBorrowed,
    topPrestadosSeleccion: topBorrowedSelection,
    normalizarTexto: normalizeText,
    porTitulo: byTitle,
    primeraPosicionPrefijo: firstPrefixPosition,
    autocompletar: autocomplete
};
