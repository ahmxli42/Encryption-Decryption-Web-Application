/**
 * FREQUENCY ANALYSIS
 * Analyzes character frequencies and detects cipher types
 */

const ENGLISH_FREQUENCIES = {
    E: 0.127, T: 0.091, A: 0.082, O: 0.075, I: 0.070, N: 0.067, S: 0.063, H: 0.061, 
    R: 0.060, D: 0.043, L: 0.040, U: 0.028, M: 0.024, W: 0.023, F: 0.022, G: 0.020, 
    Y: 0.020, P: 0.019, B: 0.015, V: 0.010, K: 0.008, J: 0.0015, X: 0.0015, Q: 0.001, 
    Z: 0.0007
};

export const analyzeFrequency = (text) => {
    const counts = {};
    const filteredText = text.toUpperCase().replace(/[^A-Z]/g, '');
    const total = filteredText.length;

    if (total === 0) return { frequencies: {}, mostCommon: [], indexOfCoincidence: 0 };

    for (let char of filteredText) {
        counts[char] = (counts[char] || 0) + 1;
    }

    const frequencies = {};
    for (let char = 65; char <= 90; char++) {
        const c = String.fromCharCode(char);
        frequencies[c] = (counts[c] || 0) / total;
    }

    const mostCommon = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(entry => entry[0]);

    // Index of Coincidence calculation
    let icSum = 0;
    for (let count of Object.values(counts)) {
        icSum += count * (count - 1);
    }
    const indexOfCoincidence = total > 1 ? icSum / (total * (total - 1)) : 0;

    return { frequencies, mostCommon, indexOfCoincidence };
};

export const compareToEnglish = (frequencies) => {
    let similarity = 0;
    for (let char in ENGLISH_FREQUENCIES) {
        similarity += Math.abs((frequencies[char] || 0) - ENGLISH_FREQUENCIES[char]);
    }
    // Convert error to 0-100 score (lower error = higher score)
    return Math.max(0, 100 - (similarity * 50));
};

export const detectCipher = (text) => {
    const { indexOfCoincidence } = analyzeFrequency(text);
    
    if (indexOfCoincidence > 0.06) return "Likely Monoalphabetic (Caesar/Atbash)";
    if (indexOfCoincidence > 0.04) return "Likely Polyalphabetic (Vigenere)";
    return "Likely Random or Modern Encryption";
};

export default { analyzeFrequency, compareToEnglish, detectCipher, ENGLISH_FREQUENCIES };
