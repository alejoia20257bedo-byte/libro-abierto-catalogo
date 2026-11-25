
// A comparator is a function that tells a sorting algorithm which of two elements should come first.
function byYear(a, b) {
    return a.year - b.year
}

// Bubble Sort works by comparing neighboring elements and swapping them whenever they're in the wrong order.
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

module.exports = {
    byYear,
    porAnio: byYear,
    bubbleSort,
    bubbleSortOptimized,
    selectionSort,
    insertionSort
};
