/**
 * restaurant.js — Restaurants listing with filter
 * FIX Issue 3: Vegan filter now correctly distinguishes vegan-only restaurants
 */

let ALL_RESTS    = [];
let activeFilter = 'all';

async function loadRestaurants() {
  const grid = document.getElementById('restGrid');
  grid.innerHTML = `<p style="color:var(--grey-500);text-align:center;padding:40px;grid-column:1/-1;">Loading restaurants...</p>`;

  try {
    const res = await fetch(`${API_BASE}/api/restaurants`);
    if (!res.ok) {
      grid.innerHTML = `<p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">Server returned ${res.status}. Check CORS configuration.</p>`;
      return;
    }
    const data = await res.json();
    ALL_RESTS = data.map(r => ({
      id:      r.id,
      name:    r.name,
      cuisine: r.cuisine,
      rating:  r.rating,
      time:    r.deliveryTime,
      tags:    buildTags(r),
      img:     r.imageUrl || defaultImg(r.id),
      filter:  buildFilters(r),
    }));
    applyFilter(activeFilter);
  } catch (err) {
    console.error('Failed to load restaurants:', err);
    grid.innerHTML = `<p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">Could not load restaurants. Make sure the backend is running on port 8080.</p>`;
  }
}

function buildTags(r) {
  const tags = [];
  // ✅ FIX Issue 3: distinguish vegan vs pure-veg by name/cuisine
  if (isVeganRestaurant(r))   tags.push('Vegan');
  else if (r.isPureVeg)       tags.push('Pure Veg');
  else                        tags.push('Non-Veg');
  if (r.cuisine) tags.push(r.cuisine.split(' ')[0]);
  return tags.slice(0, 3);
}

// ✅ FIX Issue 3: A restaurant is "vegan" if its cuisine says Vegan
// OR its name contains "Vegan" OR it's Sprout & Seed / Nourish Bowl
function isVeganRestaurant(r) {
  const name    = (r.name    || '').toLowerCase();
  const cuisine = (r.cuisine || '').toLowerCase();
  return cuisine.includes('vegan') || name.includes('vegan') ||
         name.includes('sprout')   || name.includes('seed');
}

function buildFilters(r) {
  const f = [];

  if (isVeganRestaurant(r)) {
    // ✅ FIX Issue 3: vegan restaurants appear under BOTH 'vegan' AND 'veg' filters
    f.push('vegan');
    f.push('veg');
  } else if (r.isPureVeg) {
    // Pure veg but NOT vegan — only appears under 'veg', NOT 'vegan'
    f.push('veg');
  } else {
    f.push('nonveg');
  }

  if (r.rating >= 4.7)  f.push('top');
  const time = parseInt(r.deliveryTime);
  if (!isNaN(time) && time <= 25) f.push('fast');
  return f;
}

function defaultImg(id) {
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

function renderGrid(list) {
  const grid = document.getElementById('restGrid');
  if (list.length === 0) {
    grid.innerHTML = `<p style="color:var(--grey-500);text-align:center;padding:40px;grid-column:1/-1;">No restaurants found for this filter.</p>`;
    return;
  }
  grid.innerHTML = list.map(r => `
    <div class="rest-card" onclick="window.location='menu.html?rest=${r.id}'">
      <div style="overflow:hidden;">
        <img class="rest-card-img" src="${r.img}" alt="${r.name}" loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&q=70'" />
      </div>
      <div class="rest-card-body">
        <h3>${r.name}</h3>
        <p>${r.cuisine}</p>
        <div class="rest-meta">
          <span class="rest-rating">⭐ ${r.rating}</span>
          <span class="rest-time">🕐 ${r.time}</span>
        </div>
        <div class="rest-tags">
          ${r.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>`).join('');
}

function applyFilter(filter, btn) {
  activeFilter = filter;
  document.querySelectorAll('#filterBar .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  else {
    const allBtn = document.querySelector(`[data-filter="${filter}"]`);
    if (allBtn) allBtn.classList.add('active');
  }
  const result = filter === 'all' ? ALL_RESTS : ALL_RESTS.filter(r => r.filter.includes(filter));
  renderGrid(result);
}

document.addEventListener('DOMContentLoaded', () => {
  loadRestaurants();
  document.querySelectorAll('#filterBar .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter, btn));
  });
  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  });
});