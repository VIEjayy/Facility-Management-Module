// Input validation and sanitization helpers for the facility module

export const validateEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email.trim());
};

export const sanitizeString = (str) => {
  if (!str || typeof str !== 'string') return '';
  // Basic XSS mitigation: escape characters
  return str
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
};

export const validatePassword = (pwd) => {
  return pwd && typeof pwd === 'string' && pwd.length >= 6;
};

export const validateDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return false;
  // YYYY-MM-DD format check
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(dateStr)) return false;
  
  const timestamp = Date.parse(dateStr);
  return !isNaN(timestamp);
};
