/**
 * UI CONTROLLER
 * Handles DOM manipulation, animations, and rendering for the Light Theme
 */

// --- UTILITIES ---

export const showTypewriterText = (element, text, speed = 5) => {
    const isInput = element.tagName === 'INPUT' || element.tagName === 'TEXTAREA';
    if (isInput) element.value = '';
    else element.textContent = '';
    
    let i = 0;
    const interval = setInterval(() => {
        if (i < text.length) {
            if (isInput) element.value += text[i];
            else element.textContent += text[i];
            
            element.scrollTop = element.scrollHeight;
            i++;
        } else {
            clearInterval(interval);
        }
    }, speed);
};

export const animateStrengthBar = (score) => {
    const fill = document.getElementById('strength-fill');
    const label = document.getElementById('strength-label');
    if (!fill) return;
    
    fill.className = 'strength-bar-fill'; // reset
    fill.classList.add(`strength-${score}`);
    
    const labels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const labelIdx = Math.min(Math.floor(score / 2), 5);
    if (label) label.textContent = `Security Level: ${labels[labelIdx]} (${score}/10)`;
};

export const showNotification = (message, type = 'info') => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✓',
        error: '✕',
        info: 'ℹ',
        warning: '⚠'
    };

    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || 'ℹ'}</div>
        <div class="toast-message">${message}</div>
        <div class="toast-close" onclick="this.parentElement.remove()">✕</div>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'toastSlideOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
};

export const copyToClipboard = async (text, button) => {
    if (!text) {
        showNotification("Nothing to copy!", "warning");
        return;
    }
    try {
        await navigator.clipboard.writeText(text);
        showNotification("Copied to clipboard!", "success");
        
        if (button) {
            const originalHTML = button.innerHTML;
            button.innerHTML = '<span>✓</span> Copied!';
            button.style.animation = 'morphCheck 0.3s ease';
            setTimeout(() => {
                button.innerHTML = originalHTML;
                button.style.animation = '';
            }, 2000);
        }
    } catch (err) {
        showNotification("Failed to copy", "error");
    }
};

export const setShimmer = (element, isActive) => {
    if (isActive) {
        element.classList.add('shimmer-loading');
    } else {
        element.classList.remove('shimmer-loading');
    }
};

// --- RENDERERS ---

export const showBruteForceResults = (results) => {
    const table = document.getElementById('brute-results-table');
    const container = document.getElementById('brute-results-container');
    if (!table) return;

    container.style.display = 'block';
    table.innerHTML = `
        <thead>
            <tr style="text-align: left; color: var(--text-muted); font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">
                <th style="padding: 12px 16px;">Shift</th>
                <th style="padding: 12px 16px;">Decrypted Text</th>
                <th style="padding: 12px 16px;">Score</th>
                <th style="padding: 12px 16px;">Match</th>
            </tr>
        </thead>
        <tbody id="brute-tbody"></tbody>
    `;

    const tbody = document.getElementById('brute-tbody');
    results.slice(0, 26).forEach((res, index) => {
        const row = document.createElement('tr');
        row.className = `brute-row stagger-${(index % 9) + 1} ${res.isLikelyEnglish ? 'likely' : ''}`;
        
        row.innerHTML = `
            <td>${res.shift}</td>
            <td style="max-width: 400px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${res.result}</td>
            <td>${res.score.toFixed(2)}</td>
            <td>${res.isLikelyEnglish ? '<span class="badge badge-secure">Likely English</span>' : '-'}</td>
        `;
        
        tbody.appendChild(row);
    });
};

export const showFrequencyChart = (frequencies) => {
    const chart = document.getElementById('freq-chart');
    if (!chart) return;
    chart.innerHTML = '';

    const maxFreq = Math.max(...Object.values(frequencies), 0.01);

    Object.entries(frequencies).forEach(([char, freq], index) => {
        const bar = document.createElement('div');
        bar.className = `freq-bar stagger-${(index % 9) + 1}`;
        
        const height = (freq / maxFreq) * 100;
        bar.style.height = `${height}%`;
        
        bar.innerHTML = `
            <div class="freq-label">${char}</div>
            <div class="freq-tooltip" style="position:absolute; top:-30px; left:50%; transform:translateX(-50%); background:var(--text-primary); color:white; padding:2px 6px; border-radius:4px; font-size:10px; display:none;">${(freq * 100).toFixed(1)}%</div>
        `;

        bar.onmouseover = () => bar.querySelector('.freq-tooltip').style.display = 'block';
        bar.onmouseout = () => bar.querySelector('.freq-tooltip').style.display = 'none';

        chart.appendChild(bar);
    });
};

export const switchSection = (sectionId) => {
    document.querySelectorAll('.app-section').forEach(s => s.style.display = 'none');
    const target = document.getElementById(`section-${sectionId}`);
    if (target) {
        target.style.display = 'block';
        target.style.animation = 'slideInUp 0.4s ease-out forwards';
    }
    
    document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.remove('active');
        if (n.onclick && n.onclick.toString().includes(sectionId)) {
            n.classList.add('active');
        }
    });

    const sectionNames = {
        encrypt: "Encryption Lab",
        bruteforce: "Brute Force Lab",
        analysis: "Frequency Analysis",
        keygen: "Key Generator",
        library: "Cipher Library",
        history: "Encryption History",
        profile: "My Profile"
    };
    const nameEl = document.getElementById('current-section-name');
    if (nameEl) nameEl.innerText = sectionNames[sectionId] || "CryptLab";
};

export const updateStats = (input, output, time) => {
    const inputCounter = document.getElementById('input-counter');
    const outputCounter = document.getElementById('output-counter');
    const execTime = document.getElementById('execution-time');

    if (inputCounter) inputCounter.innerText = `${input.length} chars`;
    if (outputCounter) outputCounter.innerText = `${output.length} chars`;
    if (execTime) execTime.innerText = `⚡ ${time.toFixed(2)}ms`;
};

export const initSidebarAnimations = () => {
    document.querySelectorAll('.nav-item').forEach((item, i) => {
        item.classList.add(`stagger-${(i % 9) + 1}`);
    });
};

export default {
    showTypewriterText,
    animateStrengthBar,
    showNotification,
    copyToClipboard,
    setShimmer,
    showBruteForceResults,
    showFrequencyChart,
    switchSection,
    updateStats,
    initSidebarAnimations
};
