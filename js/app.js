/**
 * MAIN APP CONTROLLER
 * Wires everything together with Backend API and the new Light Theme UI
 */

import ui from './ui.js';
import { cipherAPI, keygenAPI, authAPI, getToken, removeToken } from './api.js';
import { checkAuthOnLoad } from './auth.js';
// We'll keep the fallback modules for offline mode
import caesar from './ciphers/caesar.js';
import vigenere from './ciphers/vigenere.js';
import atbash from './ciphers/atbash.js';
import railfence from './ciphers/railfence.js';
import playfair from './ciphers/playfair.js';
import rot13 from './ciphers/rot13.js';
import aes from './modern/aes.js';
import rsa from './modern/rsa.js';
import sha256 from './modern/sha256.js';

import bruteforce from './analysis/bruteforce.js';
import frequency from './analysis/frequency.js';
import strength from './analysis/strength.js';

// --- STATE ---
window.state = {
    selectedCipher: 'caesar',
    currentTab: 'all',
    inputText: '',
    outputText: '',
    currentKey: '',
    aesKey: null,
    rsaKeyPair: null,
    lastOperationTime: 0,
    isOffline: false,
    historyPage: 1
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Auth check
    await checkAuthOnLoad();

    // 2. Setup UI
    ui.initSidebarAnimations();
    setupGlobalHandlers();
    
    // 3. Set default cipher
    window.selectCipher('caesar');
    
    // 4. Setup event listeners for inputs
    setupInputListeners();
    
    // 5. Check backend status
    checkBackendStatus();

    // 6. Scroll listener for navbar
    window.addEventListener('scroll', () => {
        const nav = document.getElementById('main-navbar');
        if (window.scrollY > 20) {
            nav.classList.add('navbar-scrolled');
        } else {
            nav.classList.remove('navbar-scrolled');
        }
    });

    // 7. Ripple effect handler
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn');
        if (btn && !btn.classList.contains('btn-loading')) {
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        }
    });

    ui.showNotification("CryptLab Security Suite ready.", "info");
});

const checkBackendStatus = async () => {
    try {
        // Simple ping or just try to fetch profile
        await authAPI.getMe();
    } catch (err) {
        document.getElementById('offline-banner').style.display = 'block';
        window.state.isOffline = true;
    }
};

const setupGlobalHandlers = () => {
    window.showSection = (sectionId) => {
        ui.switchSection(sectionId);
        if (sectionId === 'history') loadHistory();
    };

    window.handleLogout = () => {
        removeToken();
        window.location.href = 'login.html';
    };

    window.filterCiphers = (type) => {
        window.state.currentTab = type;
        document.querySelectorAll('.type-tab').forEach(tab => {
            tab.classList.toggle('active', tab.textContent.toLowerCase() === type);
        });

        document.querySelectorAll('.cipher-pill').forEach(pill => {
            const pillType = pill.dataset.type;
            if (type === 'all' || pillType === type) {
                pill.style.display = 'inline-flex';
            } else {
                pill.style.display = 'none';
            }
        });
    };

    window.selectCipher = (cipherId) => {
        window.state.selectedCipher = cipherId;
        
        // Update pills UI
        document.querySelectorAll('.cipher-pill').forEach(pill => {
            pill.classList.toggle('active', pill.dataset.cipher === cipherId);
        });

        // Update Info Card
        const rating = strength.rateCipher(cipherId);
        if (rating) {
            document.getElementById('info-name').innerText = rating.name;
            document.getElementById('info-icon').innerText = getCipherEmoji(cipherId);
            document.getElementById('info-badge').innerText = rating.type.toUpperCase();
            document.getElementById('info-badge').className = `badge badge-${rating.type.toLowerCase()}`;
            document.getElementById('info-description').innerText = rating.recommendation;
            document.getElementById('info-security').innerText = `${rating.score}/10 (${rating.broken ? 'Broken' : 'Secure'})`;
            document.getElementById('info-key-type').innerText = rating.keySpace;
            ui.animateStrengthBar(rating.score);
            
            const infoCard = document.getElementById('cipher-info-card');
            infoCard.className = `cipher-info-card ${rating.type.toLowerCase()}`;
        }

        // Toggle Key Fields
        const keySection = document.getElementById('key-section');
        const rsaKeys = document.getElementById('rsa-keys');
        const decryptBtn = document.getElementById('decrypt-btn');
        const encryptBtn = document.getElementById('encrypt-btn');
        const keyActions = document.getElementById('key-actions');
        
        // Key visibility
        const noKeyCiphers = ['atbash', 'rot13', 'sha256'];
        keySection.style.display = noKeyCiphers.includes(cipherId) ? 'none' : 'block';
        rsaKeys.style.display = (cipherId === 'rsa') ? 'block' : 'none';
        if (cipherId === 'rsa') keySection.style.display = 'none';

        // SHA-256 special case
        if (cipherId === 'sha256') {
            decryptBtn.style.display = 'none';
            encryptBtn.textContent = 'HASH';
        } else {
            decryptBtn.style.display = 'inline-flex';
            encryptBtn.textContent = 'ENCRYPT';
        }

        // Key actions (Generate buttons)
        keyActions.innerHTML = '';
        if (cipherId === 'aes') {
            const btn = document.createElement('button');
            btn.className = 'btn btn-secondary';
            btn.style.padding = '8px 16px';
            btn.textContent = 'Generate AES Key';
            btn.onclick = generateAESKey;
            keyActions.appendChild(btn);
        }

        // Update key placeholder
        const keyInput = document.getElementById('cipher-key');
        if (cipherId === 'caesar') keyInput.placeholder = "Enter shift (0-25)...";
        else if (cipherId === 'railfence') keyInput.placeholder = "Enter rails (2-10)...";
        else keyInput.placeholder = "Enter keyword...";
    };

    window.handleCipherAction = async (mode) => {
        const input = document.getElementById('input-text').value;
        const key = document.getElementById('cipher-key').value;
        const outputEl = document.getElementById('output-text');
        const encryptBtn = document.getElementById('encrypt-btn');
        const decryptBtn = document.getElementById('decrypt-btn');

        if (!input) {
            ui.showNotification("Please enter some text first", "warning");
            document.getElementById('input-text').focus();
            return;
        }

        // Set loading states
        ui.setShimmer(outputEl, true);
        encryptBtn.classList.add('btn-loading');
        decryptBtn.classList.add('btn-loading');
        encryptBtn.disabled = true;
        decryptBtn.disabled = true;

        let result = '';
        let time = 0;

        try {
            if (!window.state.isOffline) {
                // Backend Mode
                let resp;
                if (window.state.selectedCipher === 'sha256') {
                    resp = await cipherAPI.hash(input, 'sha256');
                    result = resp.hash_hex;
                } else {
                    let shift = null, rails = null;
                    if (window.state.selectedCipher === 'caesar') shift = parseInt(key) || 0;
                    if (window.state.selectedCipher === 'railfence') rails = parseInt(key) || 2;
                    
                    if (mode === 'encrypt') {
                        if (window.state.selectedCipher === 'rsa') {
                            const pubKey = document.getElementById('rsa-public-key').value;
                            resp = await cipherAPI.encrypt(input, 'rsa', pubKey);
                        } else {
                            resp = await cipherAPI.encrypt(input, window.state.selectedCipher, key, shift, rails);
                        }
                    } else {
                        if (window.state.selectedCipher === 'rsa') {
                            const privKey = document.getElementById('rsa-private-key').value;
                            resp = await cipherAPI.decrypt(input, 'rsa', privKey);
                        } else {
                            resp = await cipherAPI.decrypt(input, window.state.selectedCipher, key, shift, rails);
                        }
                    }
                    result = resp.result;
                    time = resp.execution_time_ms;
                }
            } else {
                throw new Error("Offline");
            }
        } catch (err) {
            // Local Fallback
            const start = performance.now();
            try {
                result = await runLocalCipher(input, key, mode);
                time = performance.now() - start;
            } catch (localErr) {
                ui.showNotification(localErr.message, "error");
            }
        } finally {
            ui.setShimmer(outputEl, false);
            ui.showTypewriterText(outputEl, result);
            ui.updateStats(input, result, time);
            encryptBtn.classList.remove('btn-loading');
            decryptBtn.classList.remove('btn-loading');
            encryptBtn.disabled = false;
            decryptBtn.disabled = false;
        }
    };
};

const setupInputListeners = () => {
    const input = document.getElementById('input-text');
    input.addEventListener('input', (e) => {
        document.getElementById('input-counter').innerText = `${e.target.value.length} chars`;
    });

    window.clearInput = () => {
        input.value = '';
        document.getElementById('input-counter').innerText = '0 chars';
        input.focus();
    };

    window.swapIO = () => {
        const output = document.getElementById('output-text');
        const temp = input.value;
        input.value = output.value;
        output.value = temp;
        document.getElementById('input-counter').innerText = `${input.value.length} chars`;
        document.getElementById('output-counter').innerText = `${output.value.length} chars`;
        ui.showNotification("Input and Output swapped", "info");
    };

    window.copyOutput = () => {
        const output = document.getElementById('output-text');
        ui.copyToClipboard(output.value);
    };

    window.downloadOutput = () => {
        const text = document.getElementById('output-text').value;
        if (!text) return ui.showNotification("Nothing to download", "warning");
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cryptlab-output-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
};

const getCipherEmoji = (id) => {
    const map = {
        caesar: '🔤', vigenere: '🔑', atbash: '🔄', railfence: '🚂',
        playfair: '🎯', rot13: '♾️', aes: '🛡️', rsa: '🔐', sha256: '#️⃣'
    };
    return map[id] || '🔐';
};

const runLocalCipher = async (input, key, mode) => {
    switch (window.state.selectedCipher) {
        case 'caesar': return mode === 'encrypt' ? caesar.encrypt(input, key || 0) : caesar.decrypt(input, key || 0);
        case 'vigenere': return mode === 'encrypt' ? vigenere.encrypt(input, key).result : vigenere.decrypt(input, key).result;
        case 'atbash': return atbash.encrypt(input);
        case 'railfence': return mode === 'encrypt' ? railfence.encrypt(input, key || 2).result : railfence.decrypt(input, key || 2).result;
        case 'playfair': return mode === 'encrypt' ? playfair.encrypt(input, key).result : playfair.decrypt(input, key).result;
        case 'rot13': return rot13.encrypt(input);
        case 'sha256': return await sha256.hash(input);
        case 'aes':
            if (mode === 'encrypt') {
                const { ciphertext, iv } = await aes.encrypt(input, window.state.aesKey || key);
                return `CIPHERTEXT: ${ciphertext}\nIV: ${iv}`;
            } else {
                const parts = input.split('\n');
                const ct = parts[0].replace('CIPHERTEXT: ', '').trim();
                const iv = parts[1].replace('IV: ', '').trim();
                return await aes.decrypt(ct, window.state.aesKey || key, iv);
            }
        case 'rsa':
            if (mode === 'encrypt') return await rsa.encrypt(input, document.getElementById('rsa-public-key').value);
            else return await rsa.decrypt(input, document.getElementById('rsa-private-key').value);
        default: throw new Error("Cipher not supported locally");
    }
};

const generateAESKey = async () => {
    try {
        const data = await keygenAPI.generateAES(256);
        document.getElementById('cipher-key').value = data.key_hex;
        window.state.aesKey = data.key_hex;
        ui.showNotification("Secure AES-256 Key generated", "success");
    } catch (err) {
        const { keyHex } = await aes.generateKey();
        document.getElementById('cipher-key').value = keyHex;
        window.state.aesKey = keyHex;
        ui.showNotification("AES Key generated (local)", "info");
    }
};

window.generateRSAKeys = async () => {
    try {
        const data = await keygenAPI.generateRSA(2048);
        document.getElementById('rsa-public-key').value = data.public_key_pem;
        document.getElementById('rsa-private-key').value = data.private_key_pem;
        ui.showNotification("RSA-2048 Key Pair generated", "success");
    } catch (err) {
        const keys = await rsa.generateKeyPair();
        document.getElementById('rsa-public-key').value = keys.publicKeyPem;
        document.getElementById('rsa-private-key').value = keys.privateKeyPem;
        ui.showNotification("RSA Key Pair generated (local)", "info");
    }
};

// --- BRUTE FORCE ---
window.runBruteForce = async () => {
    const input = document.getElementById('brute-input').value;
    const btn = document.getElementById('run-brute-btn');
    if (!input) return ui.showNotification("Enter ciphertext first", "warning");

    btn.classList.add('btn-loading');
    btn.disabled = true;

    try {
        let results;
        if (!window.state.isOffline) {
            const resp = await cipherAPI.bruteForce(input);
            results = resp.results;
        } else {
            results = bruteforce.caesarBruteForce(input);
        }
        ui.showBruteForceResults(results);
    } catch (err) {
        ui.showNotification("Brute force failed", "error");
    } finally {
        btn.classList.remove('btn-loading');
        btn.disabled = false;
    }
};

// --- FREQUENCY ANALYSIS ---
window.runFrequencyAnalysis = () => {
    const input = document.getElementById('analysis-input').value;
    if (!input) return ui.showNotification("Enter text to analyze", "warning");

    document.getElementById('analysis-results').style.display = 'block';
    const data = frequency.analyzeFrequency(input);
    ui.showFrequencyChart(data.frequencies);
    
    const ic = data.indexOfCoincidence;
    document.getElementById('stat-ic').innerText = ic.toFixed(4);
    
    const detected = frequency.detectCipher(input);
    document.getElementById('stat-detected').innerText = detected;
    
    // Add staggered animations to stat cards
    document.querySelectorAll('.stat-card').forEach((card, i) => {
        card.classList.add(`stagger-${i+1}`);
    });
};

// --- HISTORY ---
const loadHistory = async () => {
    const list = document.getElementById('history-list');
    const empty = document.getElementById('history-empty');
    list.innerHTML = '<div class="spinner" style="margin: 40px auto;"></div>';
    empty.style.display = 'none';

    try {
        const data = await cipherAPI.getHistory(window.state.historyPage);
        const history = data.history;
        list.innerHTML = '';
        
        if (history.length === 0) {
            empty.style.display = 'block';
            return;
        }

        history.forEach((item, index) => {
            const div = document.createElement('div');
            div.className = `history-item stagger-${(index % 9) + 1} ${item.is_favorite ? 'favorited' : ''}`;
            div.innerHTML = `
                <div style="font-size: 24px;">${getCipherEmoji(item.cipher_type)}</div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; color: var(--text-primary);">${item.cipher_type.toUpperCase()}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${new Date(item.created_at).toLocaleString()}</div>
                </div>
                <div style="text-align: right;">
                    <button class="btn-ghost" onclick="toggleFavorite(${item.id})">${item.is_favorite ? '⭐' : '☆'}</button>
                    <button class="btn-ghost" onclick="deleteHistory(${item.id})">🗑️</button>
                </div>
            `;
            div.onclick = (e) => {
                if (e.target.tagName !== 'BUTTON') {
                    document.getElementById('input-text').value = item.input_text;
                    document.getElementById('output-text').value = item.output_text;
                    window.selectCipher(item.cipher_type);
                    window.showSection('encrypt');
                }
            };
            list.appendChild(div);
        });
    } catch (err) {
        list.innerHTML = '<p style="text-align:center; padding:20px;">Failed to load history.</p>';
    }
};

window.changeHistoryPage = (delta) => {
    window.state.historyPage = Math.max(1, window.state.historyPage + delta);
    loadHistory();
};

window.toggleFavorite = async (id) => {
    try {
        await cipherAPI.toggleFavorite(id);
        loadHistory(); // Reload to show update
        ui.showNotification("Favorite toggled", "success");
    } catch (err) {
        ui.showNotification("Failed to toggle favorite", "error");
    }
};

window.deleteHistory = async (id) => {
    if (!confirm("Delete this history item?")) return;
    try {
        await cipherAPI.deleteHistory(id);
        loadHistory();
        ui.showNotification("Item deleted", "info");
    } catch (err) {
        ui.showNotification("Failed to delete", "error");
    }
};
