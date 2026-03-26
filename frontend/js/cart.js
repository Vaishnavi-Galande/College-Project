/**
 * cart.js — Shared cart utilities
 * FIX: normalize item IDs to strings — backend sends integers, causing +/- mismatch
 */

const Cart = {
  get() {
    try { return JSON.parse(localStorage.getItem('eatero_cart')) || []; }
    catch { return []; }
  },
  save(items) {
    localStorage.setItem('eatero_cart', JSON.stringify(items));
    Cart.updateBadge();
  },
  add(item) {
    const cart   = Cart.get();
    const id     = String(item.id);
    const restId = String(item.restId);
    const idx    = cart.findIndex(c => String(c.id) === id && String(c.restId) === restId);
    if (idx > -1) {
      cart[idx].qty++;
    } else {
      cart.push({ ...item, id, restId, qty: 1 });
    }
    Cart.save(cart);
    showToast(`${item.name} added to cart 🛒`);
  },
  remove(id, restId) {
    Cart.save(Cart.get().filter(c =>
      !(String(c.id) === String(id) && String(c.restId) === String(restId))
    ));
  },
  changeQty(id, restId, delta) {
    const cart = Cart.get();
    const idx  = cart.findIndex(c => String(c.id) === String(id) && String(c.restId) === String(restId));
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    Cart.save(cart);
  },
  total() {
    return Cart.get().reduce((s, c) => s + c.price * c.qty, 0);
  },
  count() {
    return Cart.get().reduce((s, c) => s + c.qty, 0);
  },
  clear() {
    localStorage.removeItem('eatero_cart');
    Cart.updateBadge();
  },
  updateBadge() {
    const el = document.getElementById('cartCount');
    if (el) el.textContent = Cart.count();
  },

  proceedToCheckout() {
    if (Cart.get().length === 0) {
      showToast('Your cart is empty! Add some items first.');
      return;
    }
    if (typeof Auth !== 'undefined' && !Auth.isLoggedIn()) {
      Cart._showLoginPrompt();
      return;
    }
    window.location = 'payment.html';
  },

  _showLoginPrompt() {
    const old = document.getElementById('authPromptModal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'authPromptModal';
    modal.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;
      display:flex;align-items:center;justify-content:center;padding:20px;`;
    modal.innerHTML = `
      <div style="background:white;border-radius:16px;padding:40px 32px;text-align:center;
        max-width:380px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.2);">
        <div style="font-size:3rem;margin-bottom:12px;">🔒</div>
        <h3 style="font-family:var(--font-head);font-size:1.5rem;color:var(--dark);margin-bottom:8px;">Login Required</h3>
        <p style="color:var(--grey-500);font-size:.92rem;line-height:1.6;margin-bottom:28px;">
          Sign in to place your order.
        </p>
        <a href="profile.html?next=payment.html"
           style="display:block;background:var(--spice);color:white;padding:13px 20px;
                  border-radius:8px;font-weight:600;font-size:1rem;margin-bottom:12px;text-decoration:none;">
          Login / Sign Up
        </a>
        <button onclick="document.getElementById('authPromptModal').remove()"
          style="background:none;border:1.5px solid var(--grey-200);border-radius:8px;
                 padding:11px 20px;width:100%;font-size:.9rem;font-weight:500;cursor:pointer;color:var(--dark);">
          Continue Browsing
        </button>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  }
};

function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
  if (typeof Auth !== 'undefined') Auth.updateNavUser();
});