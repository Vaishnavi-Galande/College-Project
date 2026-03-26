/**
 * main.js — Homepage & shared UI behaviours
 * Fetches featured restaurants from Java backend
 * FIX: Added proper error handling for non-JSON / CORS / 403 responses
 */

// ── Navbar scroll shadow ──────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

// ── Render a restaurant card ──────────────────────────────────────────────────
function renderRestCard(r) {
  const tags = [];
  if (r.isPureVeg !== undefined) {
    tags.push(r.isPureVeg ? 'Pure Veg' : 'Non-Veg');
  }
  if (r.cuisine) tags.push(r.cuisine.split(' ')[0]);

  const img = r.imageUrl || r.img || defaultRestImg(r.id);

  return `
    <div class="rest-card" onclick="window.location='menu.html?rest=${r.id}'">
      <div style="overflow:hidden;">
        <img class="rest-card-img" src="${img}" alt="${r.name}" loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=70'" />
      </div>
      <div class="rest-card-body">
        <h3>${r.name}</h3>
        <p>${r.cuisine}</p>
        <div class="rest-meta">
          <span class="rest-rating">⭐ ${r.rating}</span>
          <span class="rest-time">🕐 ${r.deliveryTime || r.time}</span>
        </div>
        <div class="rest-tags">
          ${tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>`;
}

function defaultRestImg(id) {
  const imgs = {
    1: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=70',
    2: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&q=70',
    3: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=70',
    4: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400&q=70',
    5: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=70',
    6: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=70',
    7: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400&q=70',
    8: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&q=70',
  };
  return imgs[id] || imgs[1];
}

// ── Load featured restaurants from backend ────────────────────────────────────
async function loadFeaturedRestaurants() {
  const featEl = document.getElementById('featuredRest');
  if (!featEl) return;

  featEl.innerHTML = `<p style="color:var(--grey-500);text-align:center;padding:40px;grid-column:1/-1;">Loading...</p>`;

  try {
    const res = await fetch(`${API_BASE}/api/restaurants`);

    // ✅ FIX: Check HTTP status before trying to parse JSON
    if (!res.ok) {
      const statusText = `HTTP ${res.status} – ${res.statusText}`;
      console.error('Backend returned error:', statusText);
      featEl.innerHTML = `<p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">
        Server error (${statusText}). Check that the backend is running on port 8080 and CORS is configured correctly.
      </p>`;
      return;
    }

    // ✅ FIX: Guard against non-JSON content-type
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      console.error('Backend returned non-JSON response. Content-Type:', contentType);
      featEl.innerHTML = `<p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">
        Unexpected response from server. Make sure the backend is running correctly.
      </p>`;
      return;
    }

    const data = await res.json();
    featEl.innerHTML = data.slice(0, 4).map(renderRestCard).join('');

  } catch (err) {
    console.error('Failed to load featured restaurants:', err);

    // ✅ Distinguish between network error and parse error
    let msg = 'Could not reach the backend. Make sure it is running on <strong>http://localhost:8080</strong>.';
    if (err instanceof SyntaxError) {
      msg = 'Backend returned an unexpected response (not JSON). Check for CORS/403 errors in the Network tab.';
    }

    featEl.innerHTML = `<p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">${msg}</p>`;
  }
}

// ── Hamburger menu toggle ─────────────────────────────────────────────────────
const ham = document.getElementById('hamburger');
if (ham) {
  ham.addEventListener('click', () => {
    const links   = document.querySelector('.nav-links');
    const actions = document.querySelector('.nav-actions');
    if (links)   links.style.display   = links.style.display   === 'flex' ? 'none' : 'flex';
    if (actions) actions.style.display = actions.style.display === 'flex' ? 'none' : 'flex';
  });
}

// ── On DOM ready ──────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadFeaturedRestaurants();
  if (typeof Auth !== 'undefined') Auth.updateNavUser();
  if (typeof Cart !== 'undefined') Cart.updateBadge();
});

window.renderRestCard = renderRestCard;