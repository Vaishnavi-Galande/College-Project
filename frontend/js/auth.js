/**
 * auth.js — Authentication & session utilities
 * FIX: userId now properly stored from backend login/signup response
 * API_BASE defined here once — do NOT redeclare in other JS files
 */

const API_BASE = 'http://localhost:8080';

const Auth = {

  _getSession() {
    try { return JSON.parse(localStorage.getItem('eatero_session')) || null; }
    catch { return null; }
  },
  _saveSession(user) {
    localStorage.setItem('eatero_session', JSON.stringify(user));
  },
  _clearSession() {
    localStorage.removeItem('eatero_session');
    localStorage.removeItem('eatero_token');
  },

  validateEmail(email)  { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()); },
  validatePhone(phone)  { return /^[6-9]\d{9}$/.test(phone.replace(/\D/g, '')); },
  validatePassword(pw)  { return pw.length >= 8 && /[a-zA-Z]/.test(pw) && /\d/.test(pw); },
  validateName(name)    { return name.trim().length >= 2; },

  // ── Signup ──────────────────────────────────────────────────────────────────
  async signup({ name, email, phone, password }) {
    const errors = [];
    if (!Auth.validateName(name))         errors.push('Name must be at least 2 characters.');
    if (!Auth.validateEmail(email))       errors.push('Please enter a valid email address.');
    if (!Auth.validatePhone(phone))       errors.push('Enter a valid 10-digit Indian mobile number.');
    if (!Auth.validatePassword(password)) errors.push('Password must be ≥ 8 characters and include letters and numbers.');
    if (errors.length) return { ok: false, errors };

    try {
      const res  = await fetch(`${API_BASE}/api/auth/signup`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:        name.trim(),
          email:       email.trim().toLowerCase(),
          password:    password,
          phoneNumber: phone.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, errors: [data.error || 'Signup failed. Please try again.'] };

      // ✅ FIX: fetch userId right after signup via login
      // Signup response only returns token+name+email, so we login immediately to get userId
      const loginRes  = await fetch(`${API_BASE}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });
      const loginData = await loginRes.json();

      const session = {
        id:    loginData.userId || null,   // ✅ real userId from DB
        name:  data.name  || name.trim(),
        email: data.email || email.trim().toLowerCase(),
        phone: phone.trim()
      };
      Auth._saveSession(session);
      localStorage.setItem('eatero_token', data.token);
      return { ok: true, user: session };

    } catch (err) {
      console.error('Signup error:', err);
      return { ok: false, errors: ['Cannot connect to server. Is the backend running on port 8080?'] };
    }
  },

  // ── Login ───────────────────────────────────────────────────────────────────
  async login({ email, password }) {
    const errors = [];
    if (!Auth.validateEmail(email)) errors.push('Please enter a valid email address.');
    if (!password)                  errors.push('Please enter your password.');
    if (errors.length) return { ok: false, errors };

    try {
      const res  = await fetch(`${API_BASE}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email:    email.trim().toLowerCase(),
          password: password
        })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, errors: [data.error || 'Login failed. Please try again.'] };

      const session = {
        id:    data.userId,   // ✅ real userId from DB — needed for order placement
        name:  data.name,
        email: data.email,
        phone: data.phone || ''
      };
      Auth._saveSession(session);
      localStorage.setItem('eatero_token', data.token);
      return { ok: true, user: session };

    } catch (err) {
      console.error('Login error:', err);
      return { ok: false, errors: ['Cannot connect to server. Is the backend running on port 8080?'] };
    }
  },

  getSession()  { return Auth._getSession(); },
  isLoggedIn()  { return !!Auth._getSession(); },
  logout()      { Auth._clearSession(); },

  // ── Orders (local cache for order history display) ──────────────────────────
  _ordersKey(userId) { return `eatero_orders_${userId}`; },
  getOrders(userId) {
    try { return JSON.parse(localStorage.getItem(Auth._ordersKey(userId))) || []; }
    catch { return []; }
  },
  saveOrder(userId, order) {
    const orders = Auth.getOrders(userId);
    orders.push(order);
    localStorage.setItem(Auth._ordersKey(userId), JSON.stringify(orders));
  },

  requireAuth(redirectTo) {
    if (!Auth.isLoggedIn()) {
      const dest = redirectTo || window.location.href;
      sessionStorage.setItem('eatero_redirect', dest);
      window.location = 'profile.html?next=' + encodeURIComponent(dest);
      return false;
    }
    return true;
  },

  updateNavUser() {
    const btn     = document.getElementById('navProfileBtn');
    const session = Auth.getSession();
    if (btn && session) {
      btn.setAttribute('title', session.name);
      btn.innerHTML = `<span style="
        width:28px;height:28px;border-radius:50%;background:var(--green);
        color:white;font-weight:700;font-size:.8rem;display:flex;
        align-items:center;justify-content:center;line-height:1;
      ">${session.name.charAt(0).toUpperCase()}</span>`;
    }
  }
};

// ── Field error helpers ───────────────────────────────────────────────────────
function showFieldError(inputId, msg) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.style.borderColor = '#e74c3c';
  let err = el.parentNode.querySelector('.field-err');
  if (!err) {
    err = document.createElement('p');
    err.className = 'field-err';
    err.style.cssText = 'color:#e74c3c;font-size:.78rem;margin-top:4px;';
    el.parentNode.appendChild(err);
  }
  err.textContent = msg;
}

function clearFieldErrors(...inputIds) {
  inputIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.borderColor = '';
    const err = el.parentNode.querySelector('.field-err');
    if (err) err.remove();
  });
}

window.Auth             = Auth;
window.showFieldError   = showFieldError;
window.clearFieldErrors = clearFieldErrors;