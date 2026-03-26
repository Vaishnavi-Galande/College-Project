/**
 * profile.js — Login, Signup, Logout, Profile display, Order History
 * Calls Java backend via Auth utility (auth.js)
 */

function switchTab(tab) {
  document.getElementById('loginForm').style.display  = tab === 'login'  ? 'block' : 'none';
  document.getElementById('signupForm').style.display = tab === 'signup' ? 'block' : 'none';
  document.getElementById('loginTab').classList.toggle('active',  tab === 'login');
  document.getElementById('signupTab').classList.toggle('active', tab === 'signup');
  document.querySelectorAll('.field-err').forEach(e => e.remove());
  document.querySelectorAll('#authCard input').forEach(el => el.style.borderColor = '');
  const fb = document.getElementById('formFeedback');
  if (fb) fb.style.display = 'none';
}

function showFormError(msg) {
  const fb = document.getElementById('formFeedback');
  if (!fb) return;
  fb.textContent = msg;
  fb.style.display = 'block';
  fb.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ── LOGIN — now async ────────────────────────────────────────────────────────
async function login() {
  document.querySelectorAll('#loginForm .field-err').forEach(e => e.remove());
  document.querySelectorAll('#loginForm input').forEach(el => el.style.borderColor = '');
  const fb = document.getElementById('formFeedback');
  if (fb) fb.style.display = 'none';

  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  let hasError = false;
  if (!email) {
    showFieldError('loginEmail', 'Email address is required.');
    hasError = true;
  } else if (!Auth.validateEmail(email)) {
    showFieldError('loginEmail', 'Please enter a valid email address.');
    hasError = true;
  }
  if (!password) {
    showFieldError('loginPassword', 'Password is required.');
    hasError = true;
  }
  if (hasError) return;

  // Show loading state on button
  const btn = document.querySelector('#loginForm .btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Logging in...'; }

  const result = await Auth.login({ email, password }); // ✅ await added

  if (btn) { btn.disabled = false; btn.textContent = 'Login to Eatero'; }

  if (!result.ok) {
    const msg = result.errors[0];
    if (msg.toLowerCase().includes('email') || msg.toLowerCase().includes('account')) {
      showFieldError('loginEmail', msg);
    } else if (msg.toLowerCase().includes('password')) {
      showFieldError('loginPassword', msg);
    } else {
      showFormError(msg);
    }
    return;
  }

  showToast(`Welcome back, ${result.user.name.split(' ')[0]}! 💚`);
  setLoggedIn(result.user);

  const params = new URLSearchParams(window.location.search);
  const next   = params.get('next');
  if (next) {
    setTimeout(() => window.location = decodeURIComponent(next), 600);
  }
}

// ── SIGNUP — now async ───────────────────────────────────────────────────────
async function signup() {
  document.querySelectorAll('#signupForm .field-err').forEach(e => e.remove());
  document.querySelectorAll('#signupForm input').forEach(el => el.style.borderColor = '');
  const fb = document.getElementById('formFeedback');
  if (fb) fb.style.display = 'none';

  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const phone    = document.getElementById('signupPhone').value.trim();
  const password = document.getElementById('signupPassword').value;
  const confirm  = document.getElementById('signupConfirm').value;

  let hasError = false;
  if (!name) {
    showFieldError('signupName', 'Full name is required.');
    hasError = true;
  } else if (!Auth.validateName(name)) {
    showFieldError('signupName', 'Name must be at least 2 characters.');
    hasError = true;
  }
  if (!email) {
    showFieldError('signupEmail', 'Email address is required.');
    hasError = true;
  } else if (!Auth.validateEmail(email)) {
    showFieldError('signupEmail', 'Please enter a valid email address.');
    hasError = true;
  }
  if (!phone) {
    showFieldError('signupPhone', 'Mobile number is required.');
    hasError = true;
  } else if (!Auth.validatePhone(phone)) {
    showFieldError('signupPhone', 'Enter a valid 10-digit Indian mobile number (starts with 6–9).');
    hasError = true;
  }
  if (!password) {
    showFieldError('signupPassword', 'Password is required.');
    hasError = true;
  } else if (!Auth.validatePassword(password)) {
    showFieldError('signupPassword', 'Password must be ≥ 8 characters and include letters and numbers.');
    hasError = true;
  }
  if (password && confirm !== password) {
    showFieldError('signupConfirm', 'Passwords do not match.');
    hasError = true;
  }
  if (hasError) return;

  // Show loading state on button
  const btn = document.querySelector('#signupForm .btn-primary');
  if (btn) { btn.disabled = true; btn.textContent = 'Creating account...'; }

  const result = await Auth.signup({ name, email, phone, password }); // ✅ await added

  if (btn) { btn.disabled = false; btn.textContent = 'Create Account'; }

  if (!result.ok) {
    const msg = result.errors[0];
    if (msg.toLowerCase().includes('email')) {
      showFieldError('signupEmail', msg);
    } else {
      showFormError(msg);
    }
    return;
  }

  showToast(`Welcome to Eatero, ${result.user.name.split(' ')[0]}! 💚`);
  setLoggedIn(result.user);

  const params = new URLSearchParams(window.location.search);
  const next   = params.get('next');
  if (next) {
    setTimeout(() => window.location = decodeURIComponent(next), 600);
  }
}

// ── LOGOUT ───────────────────────────────────────────────────────────────────
function logout() {
  Auth.logout();
  document.getElementById('profileCard').style.display = 'none';
  document.getElementById('authCard').style.display    = 'block';
  const btn = document.getElementById('navProfileBtn');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-user"></i>';
  showToast('Logged out successfully. See you soon! 👋');
}

// ── SET LOGGED IN STATE ──────────────────────────────────────────────────────
function setLoggedIn(user) {
  document.getElementById('authCard').style.display    = 'none';
  document.getElementById('profileCard').style.display = 'block';
  document.getElementById('profileName').textContent   = user.name;
  document.getElementById('profileEmail').textContent  = user.email;
  document.getElementById('profilePhone').textContent  = user.phone || '—';
  document.getElementById('avatarLetter').textContent  = user.name.charAt(0).toUpperCase();
  Auth.updateNavUser();
  renderOrderHistory(user.id);
}

// ── ORDER HISTORY ────────────────────────────────────────────────────────────
function renderOrderHistory(userId) {
  const orders = Auth.getOrders(userId).slice().reverse();
  const oList  = document.getElementById('ordersList');
  const noOrd  = document.getElementById('noOrders');

  if (!orders || orders.length === 0) {
    noOrd.style.display = 'block';
    oList.innerHTML     = '';
    return;
  }
  noOrd.style.display = 'none';
  oList.innerHTML = orders.map(o => {
    const date = new Date(o.placedAt).toLocaleDateString('en-IN', {
      day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
    });
    const itemList = o.items.map(i => `${i.name} ×${i.qty}`).join(', ');
    return `
      <div style="border:1px solid var(--grey-200);border-radius:10px;padding:16px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
          <div>
            <p style="font-weight:700;font-size:.95rem;color:var(--dark);margin-bottom:2px;">
              Order #${o.id}
            </p>
            <p style="font-size:.78rem;color:var(--grey-500);">${date}</p>
          </div>
          <span style="font-size:.78rem;background:rgba(160,187,76,.15);color:var(--dark);padding:3px 12px;border-radius:50px;border:1px solid var(--green);white-space:nowrap;">
            ✅ ${o.status}
          </span>
        </div>
        <p style="font-size:.82rem;color:var(--grey-500);margin:10px 0 6px;line-height:1.5;">${itemList}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span style="font-size:.82rem;color:var(--grey-500);">
            ${o.itemCount} item${o.itemCount > 1 ? 's' : ''} • Paid via ${o.method}
          </span>
          <span style="font-weight:700;color:var(--dark);font-size:.95rem;">₹${o.total}</span>
        </div>
      </div>`;
  }).join('');
}

// ── NAVBAR SCROLL ────────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

// ── ON PAGE LOAD ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const user = Auth.getSession();
  if (user) {
    setLoggedIn(user);
  } else {
    const params = new URLSearchParams(window.location.search);
    const next   = params.get('next');
    if (next) {
      const hint = document.getElementById('loginRequiredHint');
      if (hint) hint.style.display = 'block';
    }
  }
});

window.switchTab = switchTab;
window.login     = login;
window.signup    = signup;
window.logout    = logout;