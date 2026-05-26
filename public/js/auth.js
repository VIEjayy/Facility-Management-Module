/* ── Client Authentication Controller ── */

const SUBTYPE_MAP = {
  admin: [['gbmo','GBMO'], ['vp_administration','VP for Administration']],
  staff: [['venue_coordinator','Venue Coordinator'], ['security','Security Staff'], ['accountant','CFO'], ['head_of_staff','Head of Staff'], ['ict_head','ICT Head'], ['janitorial','Janitorial'], ['technical','Technical Staff'], ['electrician','Electrician'], ['sound_operator','Sound Operator']],
  student: [['7-10th_grade','7–10th Grade (JHS)'], ['11-12th_grade','11–12th Grade (SHS)'], ['college','College Student']],
  faculty: [['regular','Regular Faculty'], ['advisor','Organization Advisor'], ['coordinator','Activities Coordinator'], ['sac','Dean of Student Affairs'], ['dean','Dean / Principal']],
  guest: [['external_client','External Client']],
};

// Check Session on startup (redirect if logged in)
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (token && window.location.pathname.endsWith('login.html')) {
    window.location.href = '/index.html';
  }
  
  if (document.getElementById('reg-role')) {
    handleRoleChange(); // populate defaults
  }
});

// Tab switcher between login and registration
window.switchTab = (tab) => {
  document.querySelectorAll('.auth-tab').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(el => el.classList.remove('active'));
  
  document.getElementById(`tab-${tab}`).classList.add('active');
  document.getElementById(`form-${tab}`).classList.add('active');
};

// Dynamic role specific form inputs
window.handleRoleChange = () => {
  const role = document.getElementById('reg-role').value;
  const idnumGroup = document.getElementById('idnum-group');
  const subtypeGroup = document.getElementById('subtype-group');
  const subtypeSelect = document.getElementById('reg-subtype');
  const subs = SUBTYPE_MAP[role] || [];
  
  // Show student ID group only if student
  idnumGroup.style.display = role === 'student' ? 'block' : 'none';
  
  // Setup subtypes select dropdown
  if (subs.length === 0) {
    subtypeGroup.style.display = 'none';
    subtypeSelect.innerHTML = '';
  } else {
    subtypeGroup.style.display = 'block';
    subtypeSelect.innerHTML = `<option value="">— None —</option>` + 
      subs.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('');
  }
};

// Login submit handler
window.handleLoginSubmit = async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-pwd').value;
  
  const submitBtn = document.getElementById('btn-login-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Verifying...';

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    if (data) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      toast('Welcome back! Logging in...', 'success');
      setTimeout(() => {
        window.location.href = '/index.html';
      }, 1000);
    }
  } catch (err) {
    // apiRequest already toasted error
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign In';
  }
};

// Registration submit handler
window.handleRegisterSubmit = async (e) => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-pwd').value;
  const role = document.getElementById('reg-role').value;
  const department = document.getElementById('reg-dept').value;
  const subtype = document.getElementById('reg-subtype').value;
  const idNumber = document.getElementById('reg-idnum').value;
  
  const submitBtn = document.getElementById('btn-register-submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Registering...';

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role, department, subtype, idNumber })
    });
    
    if (data) {
      toast('Registration successful! Please sign in.', 'success');
      setTimeout(() => {
        switchTab('login');
        document.getElementById('login-email').value = email;
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }, 1500);
    }
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Create Account';
  }
};
