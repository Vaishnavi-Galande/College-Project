/**
 * cart-page.js — Renders the cart page items and totals
 * Auth-aware: checkout button triggers login check via Cart.proceedToCheckout()
 */

function renderCart() {
  const items  = Cart.get();
  const empty  = document.getElementById('emptyCart');
  const layout = document.getElementById('cartLayout');

  if (items.length === 0) {
    empty.style.display  = 'block';
    layout.style.display = 'none';
    return;
  }
  empty.style.display  = 'none';
  layout.style.display = 'grid';

  // Items list
  document.getElementById('cartItemsList').innerHTML = items.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}" />
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>₹${item.price} each</p>
        <div class="cart-qty">
          <button class="qty-btn" onclick="changeQty('${item.id}',${item.restId},-1)">−</button>
          <span class="qty-count">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}',${item.restId},1)">+</button>
          <button onclick="Cart.remove('${item.id}',${item.restId});renderCart();"
            style="margin-left:10px;color:var(--spice);font-size:.8rem;font-weight:600;background:none;border:none;cursor:pointer;">
            Remove
          </button>
        </div>
      </div>
      <span class="cart-item-price">₹${item.price * item.qty}</span>
    </div>`).join('');

  // Summary
  const sub = Cart.total();
  const gst = Math.round(sub * 0.05);
  const del = sub > 0 ? 40 : 0;
  const tot = sub + gst + del;
  document.getElementById('subtotal').textContent = `₹${sub}`;
  document.getElementById('gst').textContent      = `₹${gst}`;
  document.getElementById('totalAmt').textContent = `₹${tot}`;

  // Show auth hint if not logged in
  const hint = document.getElementById('authHint');
  if (hint) {
    hint.style.display = (typeof Auth !== 'undefined' && !Auth.isLoggedIn()) ? 'block' : 'none';
  }
}

function changeQty(id, restId, delta) {
  Cart.changeQty(id, restId, delta);
  renderCart();
}

// Navbar scroll
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

document.addEventListener('DOMContentLoaded', renderCart);
window.changeQty = changeQty;