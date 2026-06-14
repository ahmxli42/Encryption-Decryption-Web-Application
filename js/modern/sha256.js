/**
 * SHA-256 HASH
 * Uses browser Web Crypto API
 */

export const hash = async (text) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
};

export const hash256 = hash;

export const compareHash = async (text, hashHex) => {
    const computedHash = await hash(text);
    return computedHash === hashHex;
};

export default { hash, hash256, compareHash };
