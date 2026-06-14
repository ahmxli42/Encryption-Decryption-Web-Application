// Central API module — ALL fetch calls go through here
// This replaces direct cipher module calls in app.js

const API_BASE = 'http://localhost:8000';

// Token management
const getToken = () => localStorage.getItem('crypt_token');
const setToken = (token) => localStorage.setItem('crypt_token', token);
const removeToken = () => localStorage.removeItem('crypt_token');

// Base fetch wrapper with auth headers + error handling
async function apiFetch(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...options.headers
    };
    
    const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    
    if (response.status === 401) {
        // Don't redirect if we are already on login.html to avoid loops
        if (!window.location.pathname.includes('login.html')) {
            removeToken();
            window.location.href = 'login.html';
        }
        return;
    }
    
    if (response.status === 429) {
        const data = await response.json();
        throw new Error(`Rate limit: ${data.message}. Retry in ${data.retry_after}s`);
    }
    
    if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: 'Request failed' }));
        let msg = 'Request failed';
        if (typeof err.detail === 'string') msg = err.detail;
        else if (Array.isArray(err.detail)) msg = err.detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
        else if (err.error) msg = err.error;
        throw new Error(msg);
    }
    
    return response.json();
}

// Auth API
export const authAPI = {
    register: (username, email, password) =>
        apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) }),
    
    login: (email, password) =>
        apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    
    logout: () =>
        apiFetch('/auth/logout', { method: 'POST' }),
    
    getMe: () =>
        apiFetch('/auth/me'),
    
    update: (data) =>
        apiFetch('/auth/update', { method: 'PUT', body: JSON.stringify(data) })
};

// Cipher API
export const cipherAPI = {
    encrypt: (text, cipher, key, shift, rails) =>
        apiFetch('/api/encrypt', { method: 'POST', body: JSON.stringify({ text, cipher: cipher.toLowerCase(), operation: 'encrypt', key, shift, rails }) }),
    
    decrypt: (text, cipher, key, shift, rails) =>
        apiFetch('/api/decrypt', { method: 'POST', body: JSON.stringify({ text, cipher: cipher.toLowerCase(), operation: 'decrypt', key, shift, rails }) }),
    
    hash: (text, algorithm) =>
        apiFetch('/api/hash', { method: 'POST', body: JSON.stringify({ text, algorithm }) }),
    
    bruteForce: (text) =>
        apiFetch('/api/bruteforce', { method: 'POST', body: JSON.stringify({ text, cipher: 'caesar' }) }),
    
    frequency: (text) =>
        apiFetch('/api/frequency', { method: 'POST', body: JSON.stringify({ text }) }),
    
    getCiphers: () =>
        apiFetch('/api/ciphers')
};

// History API
export const historyAPI = {
    getAll: (page = 1, perPage = 20, cipher = null, operation = null) => {
        const params = new URLSearchParams({ page, per_page: perPage });
        if (cipher) params.append('cipher', cipher);
        if (operation) params.append('operation', operation);
        return apiFetch(`/history?${params}`);
    },
    
    getOne: (id) => apiFetch(`/history/${id}`),
    
    delete: (id) => apiFetch(`/history/${id}`, { method: 'DELETE' }),
    
    clearAll: () => apiFetch('/history/clear/all', { method: 'DELETE' }),
    
    update: (id, data) => apiFetch(`/history/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    
    getFavorites: () => apiFetch('/history/favorites'),
    
    getStats: () => apiFetch('/history/stats')
};

// Keygen API
export const keygenAPI = {
    generateAES: (keySize = 256) =>
        apiFetch('/keygen/aes', { method: 'POST', body: JSON.stringify({ key_size: keySize }) }),
    
    generateRSA: (keySize = 2048) =>
        apiFetch('/keygen/rsa', { method: 'POST', body: JSON.stringify({ key_size: keySize }) }),
    
    deriveFromPassphrase: (passphrase) =>
        apiFetch('/keygen/passphrase', { method: 'POST', body: JSON.stringify({ passphrase }) }),
    
    randomPassphrase: () =>
        apiFetch('/keygen/random-passphrase')
};

// AI API
export const aiAPI = {
    analyze: (cipher, input_text, output_text, key) =>
        apiFetch('/ai/analyze', { 
            method: 'POST', 
            body: JSON.stringify({ cipher, input_text, output_text, key }) 
        })
};

export { getToken, setToken, removeToken };
