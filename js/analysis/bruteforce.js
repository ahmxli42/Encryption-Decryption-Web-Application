/**
 * BRUTE FORCE ANALYSIS
 * Specifically for Caesar Cipher
 */

import { encrypt } from '../ciphers/caesar.js';

const COMMON_WORDS = ["the","and","is","in","it","of","to","a","that","was","for","on","are","with","as","at","be","by","from"];

export const caesarBruteForce = (ciphertext) => {
    const results = [];
    
    for (let shift = 0; shift < 26; shift++) {
        const result = encrypt(ciphertext, shift);
        let score = 0;
        
        const words = result.toLowerCase().split(/\W+/);
        for (const word of words) {
            if (COMMON_WORDS.includes(word)) {
                score++;
            }
        }
        
        results.push({
            shift,
            result,
            score,
            isLikelyEnglish: score >= 2
        });
    }
    
    // Sort by score descending, then by isLikelyEnglish
    return results.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.isLikelyEnglish - a.isLikelyEnglish;
    });
};

export default { caesarBruteForce };
