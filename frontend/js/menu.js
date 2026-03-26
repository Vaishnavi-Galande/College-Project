/**
 * menu.js — Menu page: fetch from backend, category filter, search, add to cart
 * FIX: safe API_BASE access + correct backend field names (category, dietType)
 */

// Safety fallback in case auth.js hasn't defined API_BASE yet
const _MENU_API_BASE = (typeof API_BASE !== 'undefined') ? API_BASE : 'http://localhost:8080';

let currentRest    = 1;
let currentCat     = 'all';
let currentDiet    = 'all';
let searchQuery    = '';
let ALL_MENU       = [];
let ALL_RESTS_META = [];

const CATS = ['all','bowl','salad','rice','roti','soup','smoothie','dessert'];

// ── Load restaurant list ──────────────────────────────────────────────────────
async function loadRestaurantList() {
  try {
    const res      = await fetch(`${_MENU_API_BASE}/api/restaurants`);
    ALL_RESTS_META = await res.json();
    buildRestSelector();
  } catch (err) {
    console.error('Failed to load restaurant list:', err);
  }
}

function buildRestSelector() {
  const rf = document.getElementById('restFilter');
  if (!rf) return;
  rf.innerHTML = '';
  ALL_RESTS_META.forEach(r => {
    const btn       = document.createElement('button');
    btn.className   = 'filter-btn' + (r.id === currentRest ? ' active' : '');
    btn.textContent = r.name;
    btn.onclick     = () => switchRest(r.id, btn);
    rf.appendChild(btn);
  });
}

async function switchRest(id, btn) {
  currentRest = id;
  currentCat  = 'all';
  searchQuery = '';
  document.querySelectorAll('#restFilter .filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const searchEl = document.getElementById('menuSearch');
  if (searchEl) searchEl.value = '';

  // Reset category sidebar
  document.querySelectorAll('.sidebar-cat-btn').forEach(b => b.classList.remove('active'));
  const allCatBtn = document.querySelector('.sidebar-cat-btn');
  if (allCatBtn) allCatBtn.classList.add('active');

  const rest   = ALL_RESTS_META.find(r => r.id === id);
  const nameEl = document.getElementById('currentRestName');
  if (nameEl && rest) nameEl.textContent = rest.name;

  await loadMenu();
}

// ── Fetch menu from backend ───────────────────────────────────────────────────
async function loadMenu() {
  const grid  = document.getElementById('menuGrid');
  const empty = document.getElementById('emptyMsg');
  if (grid) grid.innerHTML = `<p style="color:var(--grey-500);text-align:center;padding:40px;grid-column:1/-1;">Loading menu...</p>`;
  if (empty) empty.style.display = 'none';

  try {
    const url = `${_MENU_API_BASE}/api/restaurants/${currentRest}/menu`;
    const res = await fetch(url);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    ALL_MENU = await res.json();
    renderMenu();

  } catch (err) {
    console.error('Failed to load menu:', err);
    if (grid) grid.innerHTML = `
      <p style="color:#e74c3c;text-align:center;padding:40px;grid-column:1/-1;">
        Could not load menu. Make sure the backend is running on 
        <strong>http://localhost:8080</strong>
      </p>`;
  }
}

// ── Render menu items ─────────────────────────────────────────────────────────
function renderMenu() {
  const grid  = document.getElementById('menuGrid');
  const empty = document.getElementById('emptyMsg');

  const items = ALL_MENU.filter(item => {
    // Backend uses 'category' and 'dietType' fields
    const catOk  = currentCat  === 'all' || item.category === currentCat;
    const dietOk = currentDiet === 'all' || item.dietType === currentDiet;
    const srchOk = !searchQuery ||
      item.name.toLowerCase().includes(searchQuery) ||
      (item.description && item.description.toLowerCase().includes(searchQuery));
    return catOk && dietOk && srchOk;
  });

  if (items.length === 0) {
    if (grid)  grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  grid.innerHTML = items.map(item => {
    const imgSrc = item.imageUrl || defaultFoodImg(item.category);
    // Use item.id and currentRest — both as numbers, cart.js will stringify them
    return `
    <div class="food-card">
      <img src="${imgSrc}" alt="${item.name}" loading="lazy"
        onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=70'" />
      <div class="food-card-body">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
          <span style="font-size:.7rem;${item.dietType === 'nonveg' ? 'color:#b22222;' : 'color:var(--dark);'}">
            ${item.dietType === 'nonveg' ? '🔴 Non-Veg' : '🟢 Veg'}
          </span>
          ${item.calories     ? `<span style="font-size:.68rem;background:rgba(160,187,76,.15);color:var(--dark);padding:2px 8px;border-radius:50px;border:1px solid var(--green);">🔥 ${item.calories} cal</span>` : ''}
          ${item.proteinGrams ? `<span style="font-size:.68rem;background:rgba(201,108,66,.1);color:var(--spice);padding:2px 8px;border-radius:50px;border:1px solid var(--spice);">💪 ${item.proteinGrams}g</span>` : ''}
        </div>
        <h4>${item.name}</h4>
        <p>${item.description || ''}</p>
        <div class="food-card-footer">
          <span class="food-price">₹${item.price}</span>
          <button class="add-btn" onclick='Cart.add(${JSON.stringify({
            id:     item.id,
            restId: currentRest,
            name:   item.name,
            price:  item.price,
            img:    imgSrc
          })})'>+</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ── Default images by category ────────────────────────────────────────────────
function defaultFoodImg(cat) {
  const map = {
    bowl:     'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=70',
    salad:    'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&q=70',
    rice:     'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300&q=70',
    roti:     'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&q=70',
    soup:     'https://images.unsplash.com/photo-1547592180-85f173990554?w=300&q=70',
    smoothie: 'https://images.unsplash.com/photo-1638176066353-3e6fcf6e7dfa?w=300&q=70',
    dessert:  'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=300&q=70',
  };
  return map[cat] || map.bowl;
}

// ── Category sidebar ──────────────────────────────────────────────────────────
function buildCatSidebar() {
  const cb = document.getElementById('catButtons');
  if (!cb) return;
  cb.innerHTML = CATS.map(c => `
    <button class="sidebar-cat-btn ${c === currentCat ? 'active' : ''}" onclick="setCat('${c}',this)">
      ${c === 'all' ? '🍽️ All' : c.charAt(0).toUpperCase() + c.slice(1)}
    </button>`).join('');
}

function setCat(cat, btn) {
  currentCat = cat;
  document.querySelectorAll('.sidebar-cat-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderMenu();
}

function setDiet(diet, btn) {
  currentDiet = diet;
  document.querySelectorAll('[data-diet]').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderMenu();
}

function filterMenu() {
  searchQuery = document.getElementById('menuSearch').value.toLowerCase();
  renderMenu();
}

// ── Init ──────────────────────────────────────────────────────────────────────
async function init() {
  const params = new URLSearchParams(window.location.search);
  const restId = parseInt(params.get('rest'));
  if (restId) currentRest = restId;

  await loadRestaurantList();
  buildCatSidebar();
  await loadMenu();

  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
  });

  if (typeof Cart !== 'undefined') Cart.updateBadge();
  if (typeof Auth !== 'undefined') Auth.updateNavUser();
}

document.addEventListener('DOMContentLoaded', init);

window.setCat     = setCat;
window.setDiet    = setDiet;
window.filterMenu = filterMenu;
window.switchRest = switchRest;