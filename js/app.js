/**
 * MAIN APP CONTROLLER
 * Wires everything together with Backend API and the new Light Theme UI
 */

import ui from './ui.js';
import { cipherAPI, keygenAPI, authAPI, aiAPI, getToken, removeToken } from './api.js';
import { checkAuthOnLoad, currentUser } from './auth.js';
import { initHistorySection } from './history.js';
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
        if (nav) {
            if (window.scrollY > 20) {
                nav.classList.add('navbar-scrolled');
            } else {
                nav.classList.remove('navbar-scrolled');
            }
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
        await authAPI.getMe();
    } catch (err) {
        const banner = document.getElementById('offline-banner');
        if (banner) banner.style.display = 'block';
        window.state.isOffline = true;
    }
};

const setupGlobalHandlers = () => {
    window.showSection = (sectionId) => {
        ui.switchSection(sectionId);
        if (sectionId === 'history') initHistorySection();
        if (sectionId === 'library') loadLibrary();
        if (sectionId === 'profile') loadProfile();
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
            const infoName = document.getElementById('info-name');
            const infoIcon = document.getElementById('info-icon');
            const infoBadge = document.getElementById('info-badge');
            const infoDesc = document.getElementById('info-description');
            const infoSec = document.getElementById('info-security');
            const infoKeyType = document.getElementById('info-key-type');
            
            if (infoName) infoName.innerText = rating.name;
            if (infoIcon) infoIcon.innerText = getCipherEmoji(cipherId);
            if (infoBadge) {
                infoBadge.innerText = rating.type.toUpperCase();
                infoBadge.className = `badge badge-${rating.type.toLowerCase()}`;
            }
            if (infoDesc) infoDesc.innerText = rating.recommendation;
            if (infoSec) infoSec.innerText = `${rating.score}/10 (${rating.broken ? 'Broken' : 'Secure'})`;
            if (infoKeyType) infoKeyType.innerText = rating.keySpace;
            ui.animateStrengthBar(rating.score);
            
            const infoCard = document.getElementById('cipher-info-card');
            if (infoCard) infoCard.className = `cipher-info-card ${rating.type.toLowerCase()}`;
        }

        // Toggle Key Fields
        const keySection = document.getElementById('key-section');
        const rsaKeys = document.getElementById('rsa-keys');
        const decryptBtn = document.getElementById('decrypt-btn');
        const encryptBtn = document.getElementById('encrypt-btn');
        const keyActions = document.getElementById('key-actions');
        
        // Key visibility
        const noKeyCiphers = ['atbash', 'rot13', 'sha256', 'caesar'];
        if (keySection) keySection.style.display = noKeyCiphers.includes(cipherId) ? 'none' : 'block';
        if (rsaKeys) rsaKeys.style.display = (cipherId === 'rsa') ? 'block' : 'none';
        if (cipherId === 'rsa' && keySection) keySection.style.display = 'none';

        // SHA-256 special case
        if (cipherId === 'sha256') {
            if (decryptBtn) decryptBtn.style.display = 'none';
            if (encryptBtn) encryptBtn.textContent = 'HASH';
        } else {
            if (decryptBtn) decryptBtn.style.display = 'inline-flex';
            if (encryptBtn) encryptBtn.textContent = 'ENCRYPT';
        }

        // Key actions (Generate buttons)
        if (keyActions) {
            keyActions.innerHTML = '';
            if (cipherId === 'aes') {
                const btn = document.createElement('button');
                btn.className = 'btn btn-secondary';
                btn.style.padding = '8px 16px';
                btn.textContent = 'Generate AES Key';
                btn.onclick = generateAESKey;
                keyActions.appendChild(btn);
            }
            if (cipherId === 'caesar') {
                const btn = document.createElement('button');
                btn.className = 'btn btn-ghost';
                btn.style.fontSize = '12px';
                btn.textContent = '⚙️ Use custom shift (Default: 3)';
                btn.onclick = () => {
                    keySection.style.display = 'block';
                    btn.style.display = 'none';
                };
                keyActions.appendChild(btn);
            }
        }

        // Update key placeholder
        const keyInput = document.getElementById('cipher-key');
        if (keyInput) {
            if (cipherId === 'caesar') {
                keyInput.placeholder = "Shift (Default: 3)";
                keyInput.value = ""; 
            }
            else if (cipherId === 'railfence') keyInput.placeholder = "Enter rails (2-10)...";
            else keyInput.placeholder = "Enter keyword...";
        }
    };

const runAIAnalysis = async (input, output, cipher, key) => {
    const panel = document.getElementById('ai-analysis-panel');
    const status = document.getElementById('ai-status');
    const textEl = document.getElementById('ai-analysis-text');
    const bar = document.getElementById('ai-entropy-bar');
    const leakage = document.getElementById('ai-leakage-badge');
    const rec = document.getElementById('ai-recommendation-text');

    if (!panel || window.state.isOffline) return;

    panel.style.display = 'block';
    status.innerText = 'AI is analyzing security...';
    textEl.innerText = 'Thinking...';
    bar.style.width = '0%';
    leakage.className = 'badge badge-secure';
    leakage.innerText = 'Analyzing...';
    rec.innerText = 'Waiting for analysis...';

    try {
        const data = await aiAPI.analyze(cipher, input, output, key);
        status.innerText = 'Analysis Complete';
        ui.showTypewriterText(textEl, data.analysis, 10);
        bar.style.width = `${data.entropy_score * 100}%`;
        
        if (data.leakage_detected) {
            leakage.className = 'badge badge-broken';
            leakage.innerText = 'Leakage Detected';
        } else {
            leakage.className = 'badge badge-secure';
            leakage.innerText = 'No Leakage Detected';
        }
        
        rec.innerText = data.recommendation;
    } catch (err) {
        status.innerText = 'Analysis Failed';
        textEl.innerText = `Error: ${err.message}`;
        console.error("AI Analysis error:", err);
    }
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
        if (encryptBtn) {
            encryptBtn.classList.add('btn-loading');
            encryptBtn.disabled = true;
        }
        if (decryptBtn) {
            decryptBtn.classList.add('btn-loading');
            decryptBtn.disabled = true;
        }

        let result = '';
        let time = 0;

        try {
            if (!window.state.isOffline) {
                // Backend Mode
                let resp;
                if (window.state.selectedCipher === 'sha256') {
                    resp = await cipherAPI.hash(input, 'sha256');
                    result = resp.hash_hex;
                    time = resp.execution_time_ms || 0;
                } else {
                    let shift = null, rails = null;
                    if (window.state.selectedCipher === 'caesar') shift = parseInt(key) || 3;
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
            if (encryptBtn) {
                encryptBtn.classList.remove('btn-loading');
                encryptBtn.disabled = false;
            }
            if (decryptBtn) {
                decryptBtn.classList.remove('btn-loading');
                decryptBtn.disabled = false;
            }
            
            // Trigger AI Analysis for Encryption
            if (result && mode === 'encrypt') {
                runAIAnalysis(input, result, window.state.selectedCipher, key);
            } else {
                document.getElementById('ai-analysis-panel').style.display = 'none';
            }
        }
    };
};

const setupInputListeners = () => {
    const input = document.getElementById('input-text');
    if (input) {
        input.addEventListener('input', (e) => {
            const counter = document.getElementById('input-counter');
            if (counter) counter.innerText = `${e.target.value.length} chars`;
        });

        window.clearInput = () => {
            input.value = '';
            const counter = document.getElementById('input-counter');
            if (counter) counter.innerText = '0 chars';
            input.focus();
        };

        window.swapIO = () => {
            const output = document.getElementById('output-text');
            const temp = input.value;
            input.value = output.value;
            output.value = temp;
            const inCounter = document.getElementById('input-counter');
            const outCounter = document.getElementById('output-counter');
            if (inCounter) inCounter.innerText = `${input.value.length} chars`;
            if (outCounter) outCounter.innerText = `${output.value.length} chars`;
            ui.showNotification("Input and Output swapped", "info");
        };
    }

    window.copyOutput = () => {
        const output = document.getElementById('output-text');
        if (output) ui.copyToClipboard(output.value);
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
        const keyInput = document.getElementById('cipher-key');
        if (keyInput) keyInput.value = data.key_hex;
        window.state.aesKey = data.key_hex;
        ui.showNotification("Secure AES-256 Key generated", "success");
    } catch (err) {
        const { keyHex } = await aes.generateKey();
        const keyInput = document.getElementById('cipher-key');
        if (keyInput) keyInput.value = keyHex;
        window.state.aesKey = keyHex;
        ui.showNotification("AES Key generated (local)", "info");
    }
};

window.generateRSAKeys = async () => {
    try {
        const data = await keygenAPI.generateRSA(2048);
        const pub = document.getElementById('rsa-public-key');
        const priv = document.getElementById('rsa-private-key');
        if (pub) pub.value = data.public_key_pem;
        if (priv) priv.value = data.private_key_pem;
        ui.showNotification("RSA-2048 Key Pair generated", "success");
    } catch (err) {
        const keys = await rsa.generateKeyPair();
        const pub = document.getElementById('rsa-public-key');
        const priv = document.getElementById('rsa-private-key');
        if (pub) pub.value = keys.publicKeyPem;
        if (priv) priv.value = keys.privateKeyPem;
        ui.showNotification("RSA Key Pair generated (local)", "info");
    }
};

// --- KEY GEN SECTION HANDLERS ---
window.deriveKey = async () => {
    const input = document.getElementById('passphrase-input');
    const result = document.getElementById('derived-key-result');
    if (!input || !input.value) return ui.showNotification("Enter passphrase", "warning");

    try {
        const data = await keygenAPI.deriveFromPassphrase(input.value);
        if (result) result.innerText = `Derived Key: ${data.derived_key_hex}\nStrength: ${data.strength_score}/10`;
    } catch (err) {
        ui.showNotification("Derivation failed", "error");
    }
};

window.generateRandomPassphrase = async () => {
    const result = document.getElementById('random-passphrase-result');
    try {
        const data = await keygenAPI.randomPassphrase();
        if (result) result.innerText = data.passphrase;
    } catch (err) {
        ui.showNotification("Generation failed", "error");
    }
};

// --- LIBRARY SECTION HANDLERS ---
const loadLibrary = async () => {
    const list = document.getElementById('library-list');
    if (!list) return;
    list.innerHTML = '<div class="spinner"></div>';

    try {
        const ciphers = await cipherAPI.getCiphers();
        list.innerHTML = ciphers.map(c => `
            <div class="stat-card">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <h3>${c.name}</h3>
                    <span class="badge badge-${c.type.toLowerCase()}">${c.type}</span>
                </div>
                <p class="text-muted" style="margin: 12px 0;">${c.description}</p>
                <div style="font-size: 12px; display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                    <div><strong>Security:</strong> ${c.security_score}/10</div>
                    <div><strong>Year:</strong> ${c.year_created}</div>
                </div>
            </div>
        `).join('');
    } catch (err) {
        list.innerHTML = '<p>Failed to load cipher library.</p>';
    }
};

// --- PROFILE SECTION HANDLERS ---
const loadProfile = () => {
    const user = currentUser;
    if (!user) return;

    const username = document.getElementById('profile-username');
    const email = document.getElementById('profile-email');
    const avatar = document.getElementById('profile-avatar');
    
    if (username) username.innerText = user.username;
    if (email) email.innerText = user.email;
    if (avatar) avatar.innerText = user.username.charAt(0).toUpperCase();

    const form = document.getElementById('profile-form');
    if (form) {
        form.onsubmit = async (e) => {
            e.preventDefault();
            const newUsername = document.getElementById('update-username').value;
            const newEmail = document.getElementById('update-email').value;
            
            const data = {};
            if (newUsername) data.username = newUsername;
            if (newEmail) data.email = newEmail;
            
            if (Object.keys(data).length === 0) return;

            try {
                const updated = await authAPI.update(data);
                ui.showNotification("Profile updated successfully", "success");
                loadProfile(); // Refresh
            } catch (err) {
                ui.showNotification(err.message, "error");
            }
        };
    }
};

// --- BRUTE FORCE ---
window.runBruteForce = async () => {
    const input = document.getElementById('brute-input').value;
    const btn = document.getElementById('run-brute-btn');
    if (!input) return ui.showNotification("Enter ciphertext first", "warning");

    if (btn) {
        btn.classList.add('btn-loading');
        btn.disabled = true;
    }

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
        if (btn) {
            btn.classList.remove('btn-loading');
            btn.disabled = false;
        }
    }
};

// --- FREQUENCY ANALYSIS ---
window.runFrequencyAnalysis = () => {
    const input = document.getElementById('analysis-input').value;
    if (!input) return ui.showNotification("Enter text to analyze", "warning");

    const results = document.getElementById('analysis-results');
    if (results) results.style.display = 'block';
    const data = frequency.analyzeFrequency(input);
    ui.showFrequencyChart(data.frequencies);
    
    const ic = data.indexOfCoincidence;
    const icEl = document.getElementById('stat-ic');
    if (icEl) icEl.innerText = ic.toFixed(4);
    
    const detected = frequency.detectCipher(input);
    const detEl = document.getElementById('stat-detected');
    if (detEl) detEl.innerText = detected;
    
    // Add staggered animations to stat cards
    document.querySelectorAll('.stat-card').forEach((card, i) => {
        card.classList.add(`stagger-${i+1}`);
    });
};

