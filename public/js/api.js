/* ── Client API Handler & Fetch Helper ── */

const API_BASE = '/api';

// Fetch wrapper with automatic JWT token attachment
export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  // Setup headers
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = {
    ...options,
    headers
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);
    
    // Check for authorization expiration (401 / 403)
    if (response.status === 401 || response.status === 403) {
      // If we are not already on the login page, redirect
      if (!window.location.pathname.endsWith('login.html')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login.html';
        return null;
      }
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Request failed.');
    }
    
    return data;
  } catch (error) {
    showToast(error.message, 'error');
    throw error;
  }
}

// ── TOAST MESSAGES UTILITY ──
export function showToast(msg, type = 'success') {
  const container = document.getElementById('toasts');
  if (!container) return;

  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:14px;height:14px;flex-shrink:0">
      ${type === 'success' 
        ? '<polyline points="20 6 9 17 4 12"/>' 
        : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
    </svg>
    <span>${msg}</span>
  `;
  container.appendChild(t);
  
  // Slide out and remove
  setTimeout(() => {
    t.style.animation = 'slideIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
    setTimeout(() => t.remove(), 200);
  }, 3000);
}
window.toast = showToast; // global shortcut
