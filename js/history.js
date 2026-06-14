import { historyAPI } from './api.js';

let currentPage = 1;
let currentFilters = { cipher: null, operation: null };

export const initHistorySection = async () => {
    const section = document.getElementById('section-history');
    if (!section) return;

    // Show section (handled by app.js router usually)
    
    // Set up filter listeners
    const cipherFilter = document.getElementById('filter-cipher');
    const opFilter = document.getElementById('filter-operation');
    const clearBtn = document.getElementById('btn-clear-filters');
    const clearAllBtn = document.getElementById('btn-clear-all-history');

    if (cipherFilter) cipherFilter.onchange = (e) => {
        currentFilters.cipher = e.target.value || null;
        loadHistory(1);
    };
    if (opFilter) opFilter.onchange = (e) => {
        currentFilters.operation = e.target.value || null;
        loadHistory(1);
    };
    if (clearBtn) clearBtn.onclick = () => {
        if (cipherFilter) cipherFilter.value = "";
        if (opFilter) opFilter.value = "";
        currentFilters = { cipher: null, operation: null };
        loadHistory(1);
    };
    if (clearAllBtn) clearAllBtn.onclick = async () => {
        if (confirm("Are you sure you want to delete ALL history? This cannot be undone.")) {
            await historyAPI.clearAll();
            loadHistory(1);
            loadStats();
        }
    };

    loadHistory(1);
    loadStats();
};

export const loadHistory = async (page = 1) => {
    currentPage = page;
    const historyList = document.getElementById('history-list');
    if (!historyList) return;

    historyList.innerHTML = '<div class="loading">Loading history...</div>';

    try {
        const data = await historyAPI.getAll(page, 20, currentFilters.cipher, currentFilters.operation);
        renderHistoryList(data.items);
        renderPagination(data.page, data.pages);
    } catch (error) {
        historyList.innerHTML = `<div class="error">Failed to load history: ${error.message}</div>`;
    }
};

const renderHistoryList = (items) => {
    const historyList = document.getElementById('history-list');
    if (items.length === 0) {
        historyList.innerHTML = '<div class="empty-state">No history found matching your filters.</div>';
        return;
    }

    historyList.innerHTML = items.map(item => renderHistoryItem(item)).join('');
    
    // Add click listeners
    historyList.querySelectorAll('.history-item').forEach(el => {
        const id = el.dataset.id;
        const item = items.find(i => i.id == id);
        
        el.onclick = (e) => {
            if (e.target.closest('.btn-favorite') || e.target.closest('.btn-delete')) return;
            showHistoryModal(item);
        };

        const favBtn = el.querySelector('.btn-favorite');
        favBtn.onclick = async (e) => {
            e.stopPropagation();
            const newFav = !item.is_favorite;
            await historyAPI.update(id, { is_favorite: newFav });
            item.is_favorite = newFav;
            favBtn.classList.toggle('active', newFav);
            favBtn.innerHTML = newFav ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
        };

        const delBtn = el.querySelector('.btn-delete');
        delBtn.onclick = async (e) => {
            e.stopPropagation();
            if (confirm("Delete this entry?")) {
                await historyAPI.delete(id);
                el.remove();
                loadStats();
            }
        };
    });
};

const renderHistoryItem = (item) => {
    const date = new Date(item.created_at).toLocaleString();
    const inputPreview = item.input_text.substring(0, 40) + (item.input_text.length > 40 ? '...' : '');
    
    return `
        <div class="history-item" data-id="${item.id}">
            <div class="history-info">
                <span class="badge badge-cipher">${item.cipher_name}</span>
                <span class="badge badge-op ${item.operation}">${item.operation}</span>
                <span class="history-text">${inputPreview}</span>
            </div>
            <div class="history-meta">
                <span class="history-date">${date}</span>
                <button class="btn-icon btn-favorite ${item.is_favorite ? 'active' : ''}" title="Favorite">
                    <i class="${item.is_favorite ? 'fas' : 'far'} fa-star"></i>
                </button>
                <button class="btn-icon btn-delete" title="Delete">
                    <i class="far fa-trash-alt"></i>
                </button>
            </div>
        </div>
    `;
};

const renderPagination = (current, total) => {
    const pagContainer = document.getElementById('history-pagination');
    if (!pagContainer) return;

    if (total <= 1) {
        pagContainer.innerHTML = '';
        return;
    }

    pagContainer.innerHTML = `
        <button class="btn-pag" ${current === 1 ? 'disabled' : ''} id="pag-prev">Previous</button>
        <span class="pag-info">Page ${current} of ${total}</span>
        <button class="btn-pag" ${current === total ? 'disabled' : ''} id="pag-next">Next</button>
    `;

    document.getElementById('pag-prev').onclick = () => loadHistory(current - 1);
    document.getElementById('pag-next').onclick = () => loadHistory(current + 1);
};

export const loadStats = async () => {
    try {
        const stats = await historyAPI.getStats();
        const row = document.getElementById('history-stats-row');
        if (!row) return;

        row.innerHTML = `
            <div class="stat-card">
                <span class="stat-label">Total Operations</span>
                <span class="stat-value">${stats.total_operations}</span>
            </div>
            <div class="stat-card">
                <span class="stat-label">Favorites</span>
                <span class="stat-value">${stats.favorite_count}</span>
            </div>
            <div class="stat-card">
                <span class="stat-label">Most Used</span>
                <span class="stat-value">${stats.most_used_cipher || 'N/A'}</span>
            </div>
            <div class="stat-card">
                <span class="stat-label">Chars Encrypted</span>
                <span class="stat-value">${stats.total_chars_encrypted}</span>
            </div>
        `;
    } catch (e) {
        console.error("Stats load failed:", e);
    }
};

const showHistoryModal = (item) => {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content history-modal">
            <div class="modal-header">
                <h3>Operation Details</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="modal-body">
                <div class="detail-row">
                    <span class="detail-label">Cipher:</span>
                    <span class="detail-value">${item.cipher_name}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Operation:</span>
                    <span class="detail-value">${item.operation}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Date:</span>
                    <span class="detail-value">${new Date(item.created_at).toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Execution Time:</span>
                    <span class="detail-value">${item.execution_time_ms.toFixed(2)}ms</span>
                </div>
                <div class="detail-group">
                    <label>Input Text:</label>
                    <pre class="code-box">${item.input_text}</pre>
                </div>
                <div class="detail-group">
                    <label>Output Text:</label>
                    <pre class="code-box">${item.output_text}</pre>
                </div>
                ${item.key_used ? `
                <div class="detail-group">
                    <label>Key/Parameters Used:</label>
                    <pre class="code-box">${item.key_used}</pre>
                </div>` : ''}
            </div>
            <div class="modal-footer">
                <button class="btn-primary btn-copy-output">Copy Output</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('.modal-close').onclick = () => modal.remove();
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

    modal.querySelector('.btn-copy-output').onclick = () => {
        navigator.clipboard.writeText(item.output_text);
        modal.querySelector('.btn-copy-output').textContent = 'Copied!';
        setTimeout(() => modal.querySelector('.btn-copy-output').textContent = 'Copy Output', 2000);
    };
};
