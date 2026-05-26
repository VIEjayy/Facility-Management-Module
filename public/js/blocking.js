/* ── Facility Date Blocking UI Controller ── */
import { apiRequest } from './api.js';

export function openAddBlock() {
  const container = document.getElementById('block-fac-list');
  
  if (state.facilities.length === 0) {
    container.innerHTML = `<p style="font-size:13px;color:var(--text-3);padding:4px 0">No facilities registered yet. Create a facility first.</p>`;
  } else {
    container.innerHTML = state.facilities.map(f => `
      <div class="checkbox-item">
        <input type="checkbox" id="bfac-${f.id}" value="${f.id}" />
        <label for="bfac-${f.id}">${f.name}</label>
      </div>
    `).join('');
  }

  document.getElementById('block-start').value = '';
  document.getElementById('block-end').value = '';
  document.getElementById('block-reason').value = '';
  openModal('modal-block');
}

export async function saveBlock() {
  const selected = Array.from(document.querySelectorAll('#block-fac-list input:checked')).map(el => el.value);
  const start = document.getElementById('block-start').value;
  const end = document.getElementById('block-end').value;
  const reason = document.getElementById('block-reason').value.trim();

  if (selected.length === 0) {
    toast('Please select at least one facility to block.', 'error');
    return;
  }

  if (!start || !end || !reason) {
    toast('Start date, end date, and reason are required.', 'error');
    return;
  }

  if (new Date(end) < new Date(start)) {
    toast('End date cannot be earlier than the start date.', 'error');
    return;
  }

  try {
    const res = await apiRequest('/blocks', {
      method: 'POST',
      body: JSON.stringify({
        facilityIds: selected,
        dateStart: start,
        dateEnd: end,
        reason
      })
    });

    if (res) {
      toast(res.message || 'Facilities successfully blocked.');
      closeModal('modal-block');
      await loadAllData();
    }
  } catch (error) {
    console.error('Failed to create date blocks:', error);
  }
}

export function unblock(id) {
  const b = state.blocks.find(x => x.id === id);
  if (!b) return;

  document.getElementById('delete-title').textContent = 'Remove Date Block';
  document.getElementById('delete-desc').innerHTML = `Are you sure you want to remove the date block on <strong>${b.facilityName || 'this facility'}</strong>?<br/>The venue will become immediately available for reservations.`;
  
  document.getElementById('delete-confirm-btn').className = 'btn btn-primary';
  document.getElementById('delete-confirm-btn').textContent = 'Remove Block';
  document.getElementById('delete-confirm-btn').onclick = async () => {
    try {
      const res = await apiRequest(`/blocks/${id}`, {
        method: 'DELETE'
      });
      if (res) {
        toast('Date block removed successfully.');
      }
      closeModal('modal-delete');
      await loadAllData();
    } catch (error) {
      console.error('Failed to remove block:', error);
    }
  };
  openModal('modal-delete');
}

export function renderBlocking() {
  const now = new Date();
  // Reset time to zero to check date bounds fairly
  now.setHours(0,0,0,0);

  // Separate active from expired blocks
  const active = state.blocks.filter(b => new Date(b.date_end) >= now);
  const expired = state.blocks.filter(b => new Date(b.date_end) < now);

  document.getElementById('stat-active-blocks').textContent = active.length;
  document.getElementById('stat-expired-blocks').textContent = expired.length;
  document.getElementById('stat-fac-count2').textContent = state.facilities.length;
  document.getElementById('nav-block-count').textContent = active.length;

  const activeEl = document.getElementById('active-blocks-list');
  const canWrite = state.currentUser.isVerified && ['admin', 'staff'].includes(state.currentUser.role);

  if (active.length === 0) {
    activeEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
        <p>No active blocks — all facilities currently available</p>
      </div>`;
  } else {
    activeEl.innerHTML = active.map(b => `
      <div class="block-item">
        <div style="flex-shrink:0;margin-top:2px">
          <div style="width:36px;height:36px;background:var(--red-light);border-radius:var(--r-sm);display:flex;align-items:center;justify-content:center">
            <svg viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2" style="width:18px;height:18px"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
          </div>
        </div>
        <div class="block-item-info">
          <div class="block-item-name">${b.facilityName || 'Unknown Facility'} <span class="badge badge-red" style="margin-left:6px">Blocked</span></div>
          <div class="block-item-meta">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:13px;height:13px;vertical-align:-2px"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>${fmt(b.date_start)} — ${fmt(b.date_end)}</span>
          </div>
          <div class="block-item-reason">${b.reason}</div>
          <div class="block-item-by">Blocked by: <strong>${b.blocked_by}</strong></div>
        </div>
        ${canWrite ? `
          <button class="btn btn-danger btn-sm" onclick="unblock('${b.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:13px;height:13px"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
            Remove
          </button>
        ` : ''}
      </div>
    `).join('');
  }

  // Display past expired blocks logs
  const expCard = document.getElementById('expired-card');
  if (expired.length === 0) {
    expCard.style.display = 'none';
  } else {
    expCard.style.display = 'block';
    document.getElementById('expired-blocks-list').innerHTML = expired.slice(0, 10).map(b => `
      <div class="block-item" style="opacity:0.65">
        <div class="block-item-info" style="padding: 2px 0">
          <div style="font-size:13px;font-weight:700">${b.facilityName || 'Unknown Facility'} <span class="badge badge-gray" style="margin-left:6px">Expired</span></div>
          <div style="font-size:12px;color:var(--text-2);margin-top:4px">${fmt(b.date_start)} — ${fmt(b.date_end)} · ${b.reason}</div>
        </div>
      </div>
    `).join('');
  }
}

function fmt(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Bind to window for cross-module compatibility
window.openAddBlock = openAddBlock;
window.saveBlock = saveBlock;
window.unblock = unblock;
window.renderBlocking = renderBlocking;
