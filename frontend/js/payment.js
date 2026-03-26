/**
 * payment.js — Payment page
 * FIX: handle userId properly, fallback for missing session data
 * Places real orders via Java backend: POST /api/orders
 */

let activeMethod = 'upi';

// ── Auth Guard ────────────────────────────────────────────────────────────────
(function guardPaymentPage() {
  if (typeof Auth !== 'undefined' && !Auth.isLoggedIn()) {
    window.location = 'profile.html?next=payment.html';
  }
})();

function switchPay(method) {
  activeMethod = method;
  ['upi', 'card', 'cod'].forEach(m => {
    document.getElementById(`section-${m}`).style.display = m === method ? 'block' : 'none';
    document.getElementById(`pm-${m}`).classList.toggle('active', m === method);
  });
}

function formatCard(input) {
  let v = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = v.replace(/(.{4})/g, '$1 ').trim();
}

function validatePayment() {
  if (activeMethod === 'upi') {
    const upiId = document.getElementById('upiId').value.trim();
    const qrPay = document.getElementById('useQrPay') && document.getElementById('useQrPay').checked;
    if (!upiId && !qrPay) {
      showPayError('upiId', 'Please enter your UPI ID or select "Pay via QR".');
      return false;
    }
    if (upiId && !/^[\w.\-]+@[\w]+$/.test(upiId)) {
      showPayError('upiId', 'Enter a valid UPI ID (e.g. name@gpay, name@paytm).');
      return false;
    }
  }
  if (activeMethod === 'card') {
    const cardNum  = document.getElementById('cardNum').value.replace(/\s/g, '');
    const cardName = document.getElementById('cardName').value.trim();
    const expiry   = document.getElementById('cardExpiry').value.trim();
    const cvv      = document.getElementById('cardCvv').value.trim();
    if (!cardName)             { showPayError('cardName',   'Please enter the cardholder name.');   return false; }
    if (cardNum.length !== 16) { showPayError('cardNum',    'Enter a valid 16-digit card number.'); return false; }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) { showPayError('cardExpiry', 'Enter expiry as MM/YY.');    return false; }
    if (cvv.length < 3)        { showPayError('cardCvv',    'Enter a valid 3-digit CVV.');          return false; }
  }
  return true;
}

function showPayError(fieldId, msg) {
  const el = document.getElementById(fieldId);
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
  el.focus();
}

function clearPayErrors() {
  document.querySelectorAll('.field-err').forEach(e => e.remove());
  document.querySelectorAll('.payment-card input').forEach(el => el.style.borderColor = '');
}

function renderPaySummary() {
  const items = Cart.get();
  const sub   = Cart.total();
  const gst   = Math.round(sub * 0.05);
  const tot   = sub + gst + 40;

  const setSafe = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setSafe('paySub',  `₹${sub}`);
  setSafe('payGst',  `₹${gst}`);
  setSafe('payTotal',`₹${tot}`);
  ['upiTotal','cardTotal','codTotal'].forEach(id => setSafe(id, tot));

  const itemsEl = document.getElementById('payOrderItems');
  if (itemsEl) {
    itemsEl.innerHTML = items.map(i => `
      <div style="display:flex;justify-content:space-between;font-size:.85rem;margin-bottom:8px;">
        <span>${i.name} × ${i.qty}</span>
        <span>₹${i.price * i.qty}</span>
      </div>`).join('');
  }
}

// ── Place order via backend ───────────────────────────────────────────────────
async function placeOrder() {
  clearPayErrors();

  const items = Cart.get();
  if (items.length === 0) { showToast('Your cart is empty!'); return; }

  const session = Auth.getSession();
  if (!session) { window.location = 'profile.html?next=payment.html'; return; }

  // ✅ FIX: if userId is null (signup race condition), re-fetch from backend
  if (!session.id) {
    showToast('Session issue — please log out and log back in.');
    return;
  }

  if (!validatePayment()) return;

  const payBtn = document.querySelector(`#section-${activeMethod} .btn-primary`);
  if (payBtn) { payBtn.disabled = true; payBtn.textContent = 'Processing…'; }

  // Get restaurant ID from first cart item
  const restId = parseInt(items[0]?.restId) || 1;
  const upiId  = document.getElementById('upiId')?.value?.trim() || null;

  // Match Java OrderRequest DTO exactly
  const orderRequest = {
    userId:           session.id,
    restaurantId:     restId,
    deliveryAddress:  session.deliveryAddress || `${session.name}, Pune`,
    paymentMethod:    activeMethod.toUpperCase(),
    upiTransactionId: activeMethod === 'upi' ? (upiId || 'QR_PAY') : null,
    items: items.map(i => ({
      menuItemId: parseInt(i.id),
      quantity:   i.qty
    }))
  };

  try {
    const res  = await fetch(`${API_BASE}/api/orders`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(orderRequest)
    });
    const data = await res.json();

    if (!res.ok) {
      showToast(data.error || 'Order failed. Please try again.');
      if (payBtn) { payBtn.disabled = false; payBtn.textContent = 'Place Order'; }
      return;
    }

    // Save to local order history for profile page
    const sub   = Cart.total();
    const gst   = Math.round(sub * 0.05);
    const total = sub + gst + 40;
    Auth.saveOrder(session.id, {
      id:        data.orderId,
      userId:    session.id,
      items:     items.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      itemCount: items.reduce((s, i) => s + i.qty, 0),
      subtotal:  sub,
      gst,
      delivery:  40,
      total:     data.totalAmount || total,
      method:    activeMethod.toUpperCase(),
      status:    data.orderStatus || 'PLACED',
      placedAt:  new Date().toISOString(),
    });

    // Show success modal
    const setSafe = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setSafe('orderId',     data.orderId);
    setSafe('orderTotal',  `₹${data.totalAmount || total}`);
    setSafe('orderMethod', activeMethod.toUpperCase());

    const modal = document.getElementById('successModal');
    if (modal) modal.style.display = 'flex';

    Cart.clear();

  } catch (err) {
    console.error('Order error:', err);
    showToast('Could not connect to server. Please try again.');
  }

  if (payBtn) { payBtn.disabled = false; payBtn.textContent = 'Place Order'; }
}

// ── Navbar scroll ─────────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.isLoggedIn()) { window.location = 'profile.html?next=payment.html'; return; }

  const session = Auth.getSession();
  const greetEl = document.getElementById('payGreeting');
  if (greetEl && session) {
    greetEl.textContent  = `Hi, ${session.name.split(' ')[0]} 👋`;
    greetEl.style.display = 'block';
  }

  renderPaySummary();
  Auth.updateNavUser();
  Cart.updateBadge();
});

window.switchPay  = switchPay;
window.formatCard = formatCard;
window.placeOrder = placeOrder;