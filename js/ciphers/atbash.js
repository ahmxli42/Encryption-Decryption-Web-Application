/**
 * ATBASH CIPHER
 * Symmetric substitution: A <-> Z, B <-> Y, etc.
 */

export const encrypt = (text) => {
    return text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const isUpperCase = char === char.toUpperCase();
            const charCode = char.toUpperCase().charCodeAt(0);
            const reversedCode = 90 - (charCode - 65);
            const reversedChar = String.fromCharCode(reversedCode);
            return isUpperCase ? reversedChar : reversedChar.toLowerCase();
        }
        return char;
    }).join('');
};

export const decrypt = (text) => {
    // Atbash is its own inverse
    return encrypt(text);
};

export default { encrypt, decrypt };
