/**
 * VIGENERE CIPHER
 * Polyalphabetic substitution using a keyword
 */

export const encrypt = (text, keyword) => {
    if (!keyword || !/^[a-zA-Z]+$/.test(keyword)) {
        throw new Error("Keyword must be non-empty and contains letters only");
    }

    keyword = keyword.toUpperCase();
    let keyIndex = 0;
    const steps = [];

    const result = text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const isUpperCase = char === char.toUpperCase();
            const charCode = char.toUpperCase().charCodeAt(0) - 65;
            const keyChar = keyword[keyIndex % keyword.length];
            const keyShift = keyChar.charCodeAt(0) - 65;
            
            const encryptedCode = (charCode + keyShift) % 26;
            const encryptedChar = String.fromCharCode(encryptedCode + 65);
            
            steps.push({
                char,
                keyChar,
                shift: keyShift,
                output: isUpperCase ? encryptedChar : encryptedChar.toLowerCase()
            });

            keyIndex++;
            return isUpperCase ? encryptedChar : encryptedChar.toLowerCase();
        }
        return char;
    }).join('');

    return { result, steps };
};

export const decrypt = (text, keyword) => {
    if (!keyword || !/^[a-zA-Z]+$/.test(keyword)) {
        throw new Error("Keyword must be non-empty and contains letters only");
    }

    keyword = keyword.toUpperCase();
    let keyIndex = 0;
    const steps = [];

    const result = text.split('').map(char => {
        if (char.match(/[a-z]/i)) {
            const isUpperCase = char === char.toUpperCase();
            const charCode = char.toUpperCase().charCodeAt(0) - 65;
            const keyChar = keyword[keyIndex % keyword.length];
            const keyShift = keyChar.charCodeAt(0) - 65;
            
            // Adding 26 before modulo handles negative results
            const decryptedCode = (charCode - keyShift + 26) % 26;
            const decryptedChar = String.fromCharCode(decryptedCode + 65);

            steps.push({
                char,
                keyChar,
                shift: keyShift,
                output: isUpperCase ? decryptedChar : decryptedChar.toLowerCase()
            });

            keyIndex++;
            return isUpperCase ? decryptedChar : decryptedChar.toLowerCase();
        }
        return char;
    }).join('');

    return { result, steps };
};

export default { encrypt, decrypt };
