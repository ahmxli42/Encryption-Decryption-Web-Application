/**
 * AES-256 GCM
 * Uses browser Web Crypto API
 */

export const generateKey = async () => {
    const key = await window.crypto.subtle.generateKey(
        {
            name: "AES-GCM",
            length: 256,
        },
        true,
        ["encrypt", "decrypt"]
    );

    const exported = await window.crypto.subtle.exportKey("raw", key);
    const keyHex = Array.from(new Uint8Array(exported))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

    return { key, keyHex };
};

export const encrypt = async (text, key) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encrypted = await window.crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv
        },
        key,
        data
    );

    const encryptedArray = new Uint8Array(encrypted);
    const ciphertextBase64 = btoa(String.fromCharCode(...encryptedArray));
    const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');

    return {
        ciphertext: ciphertextBase64,
        iv: ivHex
    };
};

export const decrypt = async (ciphertextBase64, key, ivHex) => {
    const encryptedData = new Uint8Array(
        atob(ciphertextBase64).split('').map(char => char.charCodeAt(0))
    );
    
    const iv = new Uint8Array(
        ivHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
    );

    const decrypted = await window.crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: iv
        },
        key,
        encryptedData
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
};

// Helper to import a key from hex
export const importKeyFromHex = async (hexString) => {
    const rawKey = new Uint8Array(
        hexString.match(/.{1,2}/g).map(byte => parseInt(byte, 16))
    );
    
    return await window.crypto.subtle.importKey(
        "raw",
        rawKey,
        "AES-GCM",
        true,
        ["encrypt", "decrypt"]
    );
};

export default { generateKey, encrypt, decrypt, importKeyFromHex };
