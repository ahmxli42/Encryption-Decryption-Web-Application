/**
 * CAESAR CIPHER
 * Shifts each letter by a fixed value (0-25)
 */

export const encrypt = (text, shift) => {
    shift = parseInt(shift);
    if (isNaN(shift) || shift < 0 || shift > 25) {
        throw new Error("Shift must be an integer between 0 and 25");
    }

    return text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            const isUpperCase = code >= 65 && code <= 90;
            const base = isUpperCase ? 65 : 97;
            return String.fromCharCode(((code - base + shift) % 26) + base);
        }
        return char;
    }).join('');
};

export const decrypt = (text, shift) => {
    shift = parseInt(shift);
    if (isNaN(shift) || shift < 0 || shift > 25) {
        throw new Error("Shift must be an integer between 0 and 25");
    }
    
    // Decrypting is just encrypting with a reverse shift
    return encrypt(text, (26 - shift) % 26);
};

export const bruteForce = (text) => {
    const results = [];
    for (let shift = 0; shift < 26; shift++) {
        results.push({
            shift,
            result: encrypt(text, shift)
        });
    }
    return results;
};

export default { encrypt, decrypt, bruteForce };
