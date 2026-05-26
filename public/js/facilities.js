/* ── Facilities View UI Controller ── */
import { apiRequest } from './api.js';

export function typeLabel(t) {
  const m = { hall: 'Hall / Auditorium', room: 'Room', field: 'Field', court: 'Court / Gym', lab: 'Laboratory', other: 'Other' };
  return m[t] || t;
}

export function typeBadge(t) {
  const m = { hall: 'badge-blue', room: 'badge-green', field: 'badge-green', court: 'badge-purple', lab: 'badge-amber', other: 'badge-gray' };
  return m[t] || 'badge-gray';
}

export function renderFacilities() {
  const q = (document.getElementById('fac-search')?.value || '').toLowerCase();
  const facs = state.facilities.filter(f => !q || f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q));

  // Update statistics
  document.getElementById('stat-total').textContent = state.facilities.length;
  document.getElementById('stat-halls').textContent = state.facilities.filter(f => f.type === 'hall').length;
  document.getElementById('stat-rooms').textContent = state.facilities.filter(f => f.type === 'room').length;
  document.getElementById('stat-other').textContent = state.facilities.filter(f => !['hall', 'room'].includes(f.type)).length;
  document.getElementById('nav-fac-count').textContent = state.facilities.length;

  const grid = document.getElementById('facilities-grid');
  if (facs.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
        <p>No facilities found</p>
      </div>`;
    return;
  }

  const canWrite = state.currentUser.isVerified && ['admin', 'staff'].includes(state.currentUser.role);
  const isAdmin = state.currentUser.role === 'admin';

  grid.innerHTML = facs.map(f => {
    // Check if currently blocked
    const activeBlock = state.blocks.find(b => b.facility_id === f.id && new Date(b.date_end) >= new Date());
    
    return `
      <div class="facility-card">
        ${activeBlock ? `<div class="badge badge-red" style="position:absolute;top:14px;right:14px">Blocked</div>` : ''}
        <div class="facility-card-name">${f.name}</div>
        <div class="facility-card-meta">
          <span class="badge ${typeBadge(f.type)}">${typeLabel(f.type)}</span>
        </div>
        <div style="font-size:13px;color:var(--text-2);margin-top:6px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Capacity: <strong>${f.capacity.toLocaleString()}</strong>
        </div>
        ${activeBlock ? `<div style="font-size:11px;color:var(--red);margin-top:6px;font-weight:500">⚠ Blocked until ${fmt(activeBlock.date_end)}</div>` : ''}
        <div class="facility-card-footer">
          <div style="font-size:11px;color:var(--text-3)">Added ${f.created_at}</div>
          ${canWrite ? `
            <div class="facility-card-actions">
              <button class="btn btn-ghost btn-sm" onclick="openEditFacility('${f.id}')">Edit</button>
              ${isAdmin ? `<button class="btn btn-danger btn-sm" onclick="deleteFacility('${f.id}')">Delete</button>` : ''}
            </div>
          ` : ''}
        </div>
      </div>`;
  }).join('');
}

// Open modal for add
export function openAddFacility() {
  document.getElementById('fac-edit-id').value = '';
  document.getElementById('fac-name').value = '';
  document.getElementById('fac-type').value = '';
  document.getElementById('fac-capacity').value = '';
  document.getElementById('fac-modal-title').textContent = 'Add Facility';
  openModal('modal-facility');
}

// Open modal for edit
export function openEditFacility(id) {
  const f = state.facilities.find(x => x.id === id);
  if (!f) return;
  
  document.getElementById('fac-edit-id').value = f.id;
  document.getElementById('fac-name').value = f.name;
  document.getElementById('fac-type').value = f.type;
  document.getElementById('fac-capacity').value = f.capacity;
  document.getElementById('fac-modal-title').textContent = 'Edit Facility — ' + f.name;
  openModal('modal-facility');
}

// Create or update facility
export async function saveFacility() {
  const name = document.getElementById('fac-name').value.trim();
  const type = document.getElementById('fac-type').value;
  const capacity = parseInt(document.getElementById('fac-capacity').value);
  const editId = document.getElementById('fac-edit-id').value;

  if (!name || !type || isNaN(capacity) || capacity <= 0) {
    toast('Please fill in all required fields correctly.', 'error');
    return;
  }

  try {
    if (editId) {
      // Edit mode
      const res = await apiRequest(`/facilities/${editId}`, {
        method: 'PUT',
        body: JSON.stringify({ name, type, capacity })
      });
      if (res) {
        toast(`${name} updated successfully.`);
      }
    } else {
      // Create mode
      const res = await apiRequest('/facilities', {
        method: 'POST',
        body: JSON.stringify({ name, type, capacity })
      });
      if (res) {
        toast(`${name} registered successfully.`);
      }
    }

    closeModal('modal-facility');
    await loadAllData(); // Reload UI
  } catch (error) {
    console.error('Failed to save facility:', error);
  }
}

// Delete facility
export function deleteFacility(id) {
  const f = state.facilities.find(x => x.id === id);
  if (!f) return;

  document.getElementById('delete-title').textContent = 'Delete Facility';
  document.getElementById('delete-desc').innerHTML = `Are you sure you want to remove <strong>${f.name}</strong>? This will permanently delete all associated date blocks. This action cannot be undone.`;
  
  document.getElementById('delete-confirm-btn').className = 'btn btn-primary btn-danger';
  document.getElementById('delete-confirm-btn').onclick = async () => {
    try {
      const res = await apiRequest(`/facilities/${id}`, {
        method: 'DELETE'
      });
      if (res) {
        toast(`${f.name} removed successfully.`);
      }
      closeModal('modal-delete');
      await loadAllData();
    } catch (error) {
      console.error('Failed to delete facility:', error);
    }
  };
  openModal('modal-delete');
}

function fmt(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Bind to window for cross-module compatibility
window.openAddFacility = openAddFacility;
window.openEditFacility = openEditFacility;
window.saveFacility = saveFacility;
window.deleteFacility = deleteFacility;
window.renderFacilities = renderFacilities;
