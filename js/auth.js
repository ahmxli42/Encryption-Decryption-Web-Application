import { authAPI, getToken, removeToken } from './api.js';

let currentUser = null;

export const checkAuthOnLoad = async () => {
    const token = getToken();
    if (!token) {
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
        return;
    }

    try {
        currentUser = await authAPI.getMe();
        if (currentUser) {
            showUserInfo(currentUser);
        }
    } catch (error) {
        console.error("Auth check failed:", error);
        removeToken();
        if (!window.location.pathname.includes('login.html')) {
            window.location.href = 'login.html';
        }
    }
};

const showUserInfo = (user) => {
    const sidebarTop = document.querySelector('.sidebar-header'); // Adjust selector if needed
    if (sidebarTop) {
        // Create user info element
        const userInfo = document.createElement('div');
        userInfo.className = 'user-profile-info';
        userInfo.innerHTML = `
            <div class="user-avatar">${user.username.charAt(0).toUpperCase()}</div>
            <div class="user-details">
                <span class="username">${user.username}</span>
            </div>
        `;
        
        // Find logo and insert after
        const logo = sidebarTop.querySelector('.logo');
        if (logo) {
            // Check if already exists
            const existing = sidebarTop.querySelector('.user-profile-info');
            if (existing) existing.remove();
            logo.after(userInfo);
        }
    }

    // Add logout button at bottom of sidebar
    const sidebar = document.querySelector('.sidebar-nav'); // Adjust selector
    if (sidebar) {
        let logoutBtn = document.getElementById('btn-logout');
        if (!logoutBtn) {
            logoutBtn = document.createElement('button');
            logoutBtn.id = 'btn-logout';
            logoutBtn.className = 'nav-item logout-btn';
            logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> <span>Logout</span>';
            logoutBtn.onclick = handleLogout;
            sidebar.appendChild(logoutBtn);
        }
    }
};

export const handleLogout = async () => {
    try {
        await authAPI.logout();
    } catch (e) {
        console.error("Logout error:", e);
    }
    removeToken();
    window.location.href = 'login.html';
};

export { currentUser };
