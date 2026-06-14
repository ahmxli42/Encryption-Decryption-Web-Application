/**
 * ROT13 CIPHER
 * Special case of Caesar cipher with shift of 13
 */

export const encrypt = (text) => {
    return text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const code = char.charCodeAt(0);
            const isUpperCase = code >= 65 && code <= 90;
            const base = isUpperCase ? 65 : 97;
            return String.fromCharCode(((code - base + 13) % 26) + base);
        }
        return char;
    }).join('');
};

export const decrypt = (text) => {
    // ROT13 is its own inverse
    return encrypt(text);
};

export default { encrypt, decrypt };
