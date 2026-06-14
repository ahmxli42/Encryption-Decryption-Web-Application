/**
 * RSA-2048 OAEP
 * Uses browser Web Crypto API
 */

export const generateKeyPair = async () => {
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256",
        },
        true,
        ["encrypt", "decrypt"]
    );

    const publicKeyPem = await exportToPem(keyPair.publicKey, "public");
    const privateKeyPem = await exportToPem(keyPair.privateKey, "private");

    return {
        publicKey: keyPair.publicKey,
        privateKey: keyPair.privateKey,
        publicKeyPem,
        privateKeyPem
    };
};

export const encrypt = async (text, publicKey) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    
    // RSA OAEP has a limit: modulus length / 8 - 2 - 2 * hash length
    // For 2048-bit RSA and SHA-256, it's roughly 190 bytes.
    if (data.length > 190) {
        throw new Error("Text too long for 2048-bit RSA (max ~190 bytes)");
    }

    const encrypted = await window.crypto.subtle.encrypt(
        {
            name: "RSA-OAEP"
        },
        publicKey,
        data
    );

    return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
};

export const decrypt = async (ciphertextBase64, privateKey) => {
    const data = new Uint8Array(
        atob(ciphertextBase64).split('').map(char => char.charCodeAt(0))
    );

    const decrypted = await window.crypto.subtle.decrypt(
        {
            name: "RSA-OAEP"
        },
        privateKey,
        data
    );

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
};

export const exportToPem = async (key, type) => {
    const exported = await window.crypto.subtle.exportKey(
        type === "public" ? "spki" : "pkcs8",
        key
    );
    
    const b64 = btoa(String.fromCharCode(...new Uint8Array(exported)));
    const pem = `-----BEGIN ${type.toUpperCase()} KEY-----\n${b64.match(/.{1,64}/g).join('\n')}\n-----END ${type.toUpperCase()} KEY-----`;
    return pem;
};

export default { generateKeyPair, encrypt, decrypt, exportToPem };
