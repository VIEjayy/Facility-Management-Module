/* ── User Management UI Controller ── */
import { apiRequest } from './api.js';

const SUBTYPE_MAP = {
  admin: [['gbmo','GBMO'], ['vp_administration','VP for Administration']],
  staff: [['venue_coordinator','Venue Coordinator'], ['security','Security Staff'], ['accountant','CFO'], ['head_of_staff','Head of Staff'], ['ict_head','ICT Head'], ['janitorial','Janitorial'], ['technical','Technical Staff'], ['electrician','Electrician'], ['sound_operator','Sound Operator']],
  student: [['7-10th_grade','7–10th Grade (JHS)'], ['11-12th_grade','11–12th Grade (SHS)'], ['college','College Student']],
  faculty: [['regular','Regular Faculty'], ['advisor','Organization Advisor'], ['coordinator','Activities Coordinator'], ['sac','Dean of Student Affairs'], ['dean','Dean / Principal']],
  guest: [['external_client','External Client']],
};

const ROLE_COLORS = { admin: '#5B3FA8', faculty: '#1A5FAD', staff: '#B8520A', student: '#2A7A50', guest: '#585450' };
const ROLE_BADGE = { admin: 'badge-purple', faculty: 'badge-blue', staff: 'badge-orange', student: 'badge-green', guest: 'badge-gray' };
const CATS = [
  { role: 'student', label: 'Students', bg: '#2A7A50' },
  { role: 'faculty', label: 'Faculty', bg: '#1A5FAD' },
  { role: 'staff', label: 'Staff', bg: '#B8520A' },
  { role: 'admin', label: 'Admins', bg: '#5B3FA8' },
  { role: 'guest', label: 'Guests', bg: '#585450' },
];

export function getSubtypeLabel(role, subtype) {
  if (!subtype) return null;
  const map = SUBTYPE_MAP[role] || [];
  return map.find(s => s[0] === subtype)?.[1] || subtype;
}

export function updateSubtype() {
  const role = document.getElementById('user-role').value;
  const group = document.getElementById('subtype-group');
  const idGroup = document.getElementById('id-group');
  const sel = document.getElementById('user-subtype');
  const subs = SUBTYPE_MAP[role] || [];

  idGroup.style.display = role === 'student' ? 'block' : 'none';

  if (subs.length === 0) { group.style.display = 'none'; return; }
  group.style.display = 'block';
  sel.innerHTML = `<option value="">— None —</option>` + subs.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('');
}

export function userRowHTML(u) {
  const initials = u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const subtypeLabel = getSubtypeLabel(u.role, u.subtype);
  
  return `
    <div class="user-row">
      <div class="user-row-avatar" style="background:${ROLE_COLORS[u.role] || '#888'}">${initials}</div>
      <div class="user-row-info">
        <div class="user-row-name">${u.name}</div>
        <div class="user-row-meta">${u.email}${u.department ? ' · ' + u.department : ''}</div>
        <div class="user-row-badges">
          <span class="badge ${ROLE_BADGE[u.role] || 'badge-gray'}">${u.role.charAt(0).toUpperCase() + u.role.slice(1)}</span>
          ${subtypeLabel ? `<span class="badge badge-gray" style="font-size:10px">${subtypeLabel}</span>` : ''}
          ${!u.isVerified ? `<span class="pending-tag">⚠ Pending Verification</span>` : ''}
        </div>
      </div>
      <div class="user-row-actions">
        ${!u.isVerified ? `<button class="btn btn-ghost btn-sm" style="color:var(--green);border-color:#86EFAC" onclick="verifyUser('${u.id}')">Verify</button>` : ''}
        <button class="btn btn-ghost btn-sm" onclick="openEditUser('${u.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn btn-danger btn-sm" onclick="deleteUser('${u.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
        </button>
      </div>
    </div>`;
}

export function renderUsers() {
  const q = (document.getElementById('user-search')?.value || '').toLowerCase();
  const all = state.users;

  document.getElementById('stat-users').textContent = all.length;
  document.getElementById('stat-admins').textContent = all.filter(u => u.role === 'admin').length;
  document.getElementById('stat-staff').textContent = all.filter(u => u.role === 'staff').length;
  document.getElementById('stat-students').textContent = all.filter(u => u.role === 'student').length;
  document.getElementById('nav-user-count').textContent = all.length;
  document.getElementById('user-count-desc').textContent = all.length + ' total accounts · Click a category to view filtered list';

  // Render Categories Grid with dynamic numbers
  document.getElementById('cat-grid').innerHTML = CATS.map(c => `
    <button class="cat-btn" style="background:${c.bg}" onclick="openCatModal('${c.role}')">
      <div class="cat-count">${all.filter(u => u.role === c.role).length}</div>
      <div class="cat-label">${c.label}</div>
      <div class="cat-view">View all →</div>
    </button>
  `).join('');

  // Render main users directory sorted by date
  const filtered = all.filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  const list = document.getElementById('users-list');
  
  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
        <p>No users found</p>
      </div>`;
    return;
  }

  list.innerHTML = filtered.map(u => userRowHTML(u)).join('');
}

export function openCatModal(role) {
  state.catFilter = role;
  document.getElementById('cat-search').value = '';
  const cat = CATS.find(c => c.role === role);
  document.getElementById('cat-modal-title').textContent = (cat?.label || role) + ' Directory';
  renderCatUsers();
  openModal('modal-cat');
}

export function renderCatUsers() {
  const q = document.getElementById('cat-search').value.toLowerCase();
  const filtered = state.users.filter(u => u.role === state.catFilter)
    .filter(u => !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  
  const el = document.getElementById('cat-users-list');
  el.innerHTML = filtered.length 
    ? filtered.map(u => userRowHTML(u)).join('') 
    : `<div class="empty-state"><p>No users found in this category.</p></div>`;
}

// Verify User
export async function verifyUser(id) {
  try {
    const res = await apiRequest(`/auth/verify/${id}`, {
      method: 'POST'
    });
    if (res) {
      toast(res.message);
      await loadAllData();
      if (document.getElementById('modal-cat').classList.contains('open')) {
        renderCatUsers();
      }
    }
  } catch (error) {
    console.error('Failed to verify user:', error);
  }
}

// Add user modal
export function openAddUser() {
  document.getElementById('user-edit-id').value = '';
  document.getElementById('user-name').value = '';
  document.getElementById('user-email').value = '';
  document.getElementById('user-role').value = 'student';
  document.getElementById('user-dept').value = '';
  document.getElementById('user-idnum').value = '';
  document.getElementById('user-pwd').value = '';
  document.getElementById('pwd-label').textContent = 'Password *';
  document.getElementById('user-modal-title').textContent = 'Add User';
  updateSubtype();
  openModal('modal-user');
}

// Edit user modal
export function openEditUser(id) {
  const u = state.users.find(x => x.id === id);
  if (!u) return;

  document.getElementById('user-edit-id').value = u.id;
  document.getElementById('user-name').value = u.name;
  document.getElementById('user-email').value = u.email;
  document.getElementById('user-role').value = u.role;
  document.getElementById('user-dept').value = u.department || '';
  document.getElementById('user-idnum').value = u.idNumber || '';
  document.getElementById('user-pwd').value = '';
  document.getElementById('pwd-label').textContent = 'New Password (leave blank to keep)';
  document.getElementById('user-modal-title').textContent = 'Edit User — ' + u.name;
  updateSubtype();
  
  // Set timeout to ensure subtype dropdown options are rendered first
  setTimeout(() => {
    document.getElementById('user-subtype').value = u.subtype || '';
  }, 10);
  
  openModal('modal-user');
}

// Save User
export async function saveUser() {
  const name = document.getElementById('user-name').value.trim();
  const email = document.getElementById('user-email').value.trim();
  const role = document.getElementById('user-role').value;
  const department = document.getElementById('user-dept').value.trim();
  const subtype = document.getElementById('user-subtype').value || '';
  const idNumber = document.getElementById('user-idnum').value.trim();
  const password = document.getElementById('user-pwd').value;
  const editId = document.getElementById('user-edit-id').value;

  if (!name || !email || !role) {
    toast('Name, email, and role are required fields.', 'error');
    return;
  }

  if (!editId && !password) {
    toast('Password is required for new accounts.', 'error');
    return;
  }

  try {
    if (editId) {
      // Edit
      const res = await apiRequest(`/users/${editId}`, {
        method: 'PUT',
        body: JSON.stringify({ name, email, role, department, subtype, idNumber, password })
      });
      if (res) {
        toast(`${name} updated successfully.`);
      }
    } else {
      // Create via registration endpoint (standard registration hashes it)
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role, department, subtype, idNumber })
      });
      if (res) {
        toast(`${name} added successfully.`);
      }
    }

    closeModal('modal-user');
    await loadAllData();
    if (document.getElementById('modal-cat').classList.contains('open')) {
      renderCatUsers();
    }
  } catch (error) {
    console.error('Failed to save user:', error);
  }
}

// Delete user
export function deleteUser(id) {
  const u = state.users.find(x => x.id === id);
  if (!u) return;

  if (state.currentUser.id === id) {
    toast('Security warning: You cannot delete your own administrative account.', 'error');
    return;
  }

  document.getElementById('delete-title').textContent = 'Delete User';
  document.getElementById('delete-desc').innerHTML = `Are you sure you want to remove <strong>${u.name}</strong>? All their actions and permissions will be deleted. This cannot be undone.`;
  
  document.getElementById('delete-confirm-btn').className = 'btn btn-primary btn-danger';
  document.getElementById('delete-confirm-btn').onclick = async () => {
    try {
      const res = await apiRequest(`/users/${id}`, {
        method: 'DELETE'
      });
      if (res) {
        toast(`${u.name} removed successfully.`);
      }
      closeModal('modal-delete');
      await loadAllData();
      if (document.getElementById('modal-cat').classList.contains('open')) {
        renderCatUsers();
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };
  openModal('modal-delete');
}

// Bind to window for globals
window.updateSubtype = updateSubtype;
window.renderUsers = renderUsers;
window.openCatModal = openCatModal;
window.renderCatUsers = renderCatUsers;
window.verifyUser = verifyUser;
window.openAddUser = openAddUser;
window.openEditUser = openEditUser;
window.saveUser = saveUser;
window.deleteUser = deleteUser;
