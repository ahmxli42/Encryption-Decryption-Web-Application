/**
 * CIPHER STRENGTH RATINGS
 * Categorizes each cipher by security level and properties
 */

export const ALL_RATINGS = {
    caesar: {
        name: "Caesar",
        score: 1,
        keySpace: "25",
        broken: true,
        yearBroken: "~100 BC",
        attack: "Brute force (26 attempts)",
        recommendation: "Do not use for real data",
        color: "#FF3366",
        year: "~100 BC",
        type: "Classical"
    },
    vigenere: {
        name: "Vigenere",
        score: 3,
        keySpace: "26^L (L=key length)",
        broken: true,
        yearBroken: "1863",
        attack: "Kasiski examination / Frequency analysis",
        recommendation: "Historical interest only",
        color: "#FF3366",
        year: "1553",
        type: "Classical"
    },
    atbash: {
        name: "Atbash",
        score: 1,
        keySpace: "1 (No key)",
        broken: true,
        yearBroken: "Ancient times",
        attack: "Known cipher / Reverse lookup",
        recommendation: "Extremely insecure",
        color: "#FF3366",
        year: "~600 BC",
        type: "Classical"
    },
    railfence: {
        name: "Rail Fence",
        score: 2,
        keySpace: "9 (2-10 rails)",
        broken: true,
        yearBroken: "Ancient times",
        attack: "Anagramming / Brute force",
        recommendation: "Use for puzzles only",
        color: "#FF3366",
        year: "Ancient",
        type: "Classical"
    },
    playfair: {
        name: "Playfair",
        score: 4,
        keySpace: "25! (~1.5 × 10^25)",
        broken: true,
        yearBroken: "WWI era",
        attack: "Digraph frequency analysis",
        recommendation: "Stronger than monoalphabetic, but broken",
        color: "#FFCC00",
        year: "1854",
        type: "Classical"
    },
    rot13: {
        name: "ROT13",
        score: 1,
        keySpace: "1 (Fixed shift)",
        broken: true,
        yearBroken: "N/A",
        attack: "Trivial rotation",
        recommendation: "Only for hiding spoilers",
        color: "#FF3366",
        year: "1980s (Usenet)",
        type: "Classical"
    },
    aes: {
        name: "AES-256",
        score: 10,
        keySpace: "2^256 (~1.1 × 10^77)",
        broken: false,
        yearBroken: "N/A",
        attack: "Side-channel (theoretical)",
        recommendation: "Current industry standard",
        color: "#00FF88",
        year: "1998",
        type: "Modern"
    },
    rsa: {
        name: "RSA-2048",
        score: 9,
        keySpace: "Factorization of 617-digit number",
        broken: false,
        yearBroken: "N/A",
        attack: "Shor's algorithm (Quantum)",
        recommendation: "Safe for now, use with AES",
        color: "#00D4FF",
        year: "1977",
        type: "Modern"
    },
    sha256: {
        name: "SHA-256",
        score: 10,
        keySpace: "2^256 possible hashes",
        broken: false,
        yearBroken: "N/A",
        attack: "Collision attack (theoretical)",
        recommendation: "Standard for integrity/passwords",
        color: "#00FF88",
        year: "2001",
        type: "Hash"
    }
};

export const rateCipher = (cipherId) => {
    return ALL_RATINGS[cipherId] || null;
};

export default { rateCipher, ALL_RATINGS };
