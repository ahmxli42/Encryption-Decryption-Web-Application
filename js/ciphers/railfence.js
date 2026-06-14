/**
 * RAIL FENCE CIPHER
 * Transposition cipher using a zigzag pattern
 */

export const encrypt = (text, rails) => {
    rails = parseInt(rails);
    if (isNaN(rails) || rails < 2 || rails > 10) {
        throw new Error("Rails must be an integer between 2 and 10");
    }

    const fence = Array.from({ length: rails }, () => []);
    let rail = 0;
    let direction = 1; // 1 for down, -1 for up

    for (let char of text) {
        fence[rail].push(char);
        rail += direction;

        if (rail === rails - 1 || rail === 0) {
            direction *= -1;
        }
    }

    // Prepare visualization: full grid with nulls for empty spaces
    const visualization = Array.from({ length: rails }, () => new Array(text.length).fill(null));
    let vRail = 0;
    let vDir = 1;
    for (let i = 0; i < text.length; i++) {
        visualization[vRail][i] = text[i];
        vRail += vDir;
        if (vRail === rails - 1 || vRail === 0) vDir *= -1;
    }

    const result = fence.flat().join('');
    return { result, visualization };
};

export const decrypt = (text, rails) => {
    rails = parseInt(rails);
    if (isNaN(rails) || rails < 2 || rails > 10) {
        throw new Error("Rails must be an integer between 2 and 10");
    }

    const fence = Array.from({ length: rails }, () => new Array(text.length).fill(null));
    
    // Mark positions in the fence
    let rail = 0;
    let direction = 1;
    for (let i = 0; i < text.length; i++) {
        fence[rail][i] = '*';
        rail += direction;
        if (rail === rails - 1 || rail === 0) direction *= -1;
    }

    // Fill the marked positions with actual characters
    let charIndex = 0;
    for (let r = 0; r < rails; r++) {
        for (let c = 0; c < text.length; c++) {
            if (fence[r][c] === '*' && charIndex < text.length) {
                fence[r][c] = text[charIndex++];
            }
        }
    }

    // Read in zigzag
    let result = '';
    rail = 0;
    direction = 1;
    for (let i = 0; i < text.length; i++) {
        result += fence[rail][i];
        rail += direction;
        if (rail === rails - 1 || rail === 0) direction *= -1;
    }

    return result;
};

export default { encrypt, decrypt };
