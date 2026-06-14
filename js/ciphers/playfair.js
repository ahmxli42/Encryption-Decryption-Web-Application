/**
 * PLAYFAIR CIPHER
 * Digraph substitution using a 5x5 key square
 */

export const generateKeySquare = (keyword) => {
    keyword = keyword.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'; // No J
    const uniqueChars = [...new Set(keyword + alphabet)];
    
    const square = [];
    for (let i = 0; i < 5; i++) {
        square.push(uniqueChars.slice(i * 5, i * 5 + 5));
    }
    return square;
};

const findPosition = (square, char) => {
    for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 5; c++) {
            if (square[r][c] === char) return { r, c };
        }
    }
    return null;
};

export const encrypt = (text, keyword) => {
    if (!keyword) throw new Error("Keyword is required for Playfair cipher");
    const square = generateKeySquare(keyword);
    
    // Prepare text: uppercase, remove non-alphabetic, replace J with I
    let preparedText = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '');
    
    // Handle repeated letters in pairs
    let processedText = '';
    for (let i = 0; i < preparedText.length; i++) {
        processedText += preparedText[i];
        if (i < preparedText.length - 1 && preparedText[i] === preparedText[i + 1]) {
            processedText += 'X';
        }
    }
    
    if (processedText.length % 2 !== 0) processedText += 'X';
    
    let result = '';
    for (let i = 0; i < processedText.length; i += 2) {
        const p1 = findPosition(square, processedText[i]);
        const p2 = findPosition(square, processedText[i+1]);
        
        if (p1.r === p2.r) {
            // Same row: shift right
            result += square[p1.r][(p1.c + 1) % 5];
            result += square[p2.r][(p2.c + 1) % 5];
        } else if (p1.c === p2.c) {
            // Same column: shift down
            result += square[(p1.r + 1) % 5][p1.c];
            result += square[(p2.r + 1) % 5][p2.c];
        } else {
            // Rectangle: swap corners
            result += square[p1.r][p2.c];
            result += square[p2.r][p1.c];
        }
    }
    
    return { result, keySquare: square };
};

export const decrypt = (text, keyword) => {
    if (!keyword) throw new Error("Keyword is required for Playfair cipher");
    const square = generateKeySquare(keyword);
    
    const preparedText = text.toUpperCase().replace(/[^A-Z]/g, '');
    if (preparedText.length % 2 !== 0) throw new Error("Invalid ciphertext length");
    
    let result = '';
    for (let i = 0; i < preparedText.length; i += 2) {
        const p1 = findPosition(square, preparedText[i]);
        const p2 = findPosition(square, preparedText[i+1]);
        
        if (p1.r === p2.r) {
            // Same row: shift left
            result += square[p1.r][(p1.c + 4) % 5];
            result += square[p2.r][(p2.c + 4) % 5];
        } else if (p1.c === p2.c) {
            // Same column: shift up
            result += square[(p1.r + 4) % 5][p1.c];
            result += square[(p2.r + 4) % 5][p2.c];
        } else {
            // Rectangle: swap corners
            result += square[p1.r][p2.c];
            result += square[p2.r][p1.c];
        }
    }
    
    return result;
};

export default { encrypt, decrypt, generateKeySquare };
