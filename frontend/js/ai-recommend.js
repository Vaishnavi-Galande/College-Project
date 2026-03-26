/**
 * ai-recommend.js — AI Meal Recommendation
 * Calls Java backend: POST /api/ai/recommend { goal, diet, allergies }
 */

const GOAL_LABELS = {
  'weight-loss': 'Weight Loss',
  'muscle-gain': 'Muscle Gain',
  'balanced':    'Balanced Diet',
  'energy':      'High Energy',
  'immunity':    'Immunity Boost',
  'detox':       'Detox',
};

let selectedGoal = '';

function setGoal(goal, btn) {
  selectedGoal = goal;
  document.querySelectorAll('.goal-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

async function getRecommendations() {
  if (!selectedGoal) { showToast('Please select a health goal first 🎯'); return; }

  const dietPref  = document.getElementById('dietPref').value;
  const allergies = document.getElementById('allergies').value;

  const resultsEl = document.getElementById('aiResults');
  const loadEl    = document.getElementById('aiLoading');
  const cardsEl   = document.getElementById('aiCards');

  resultsEl.style.display = 'block';
  loadEl.style.display    = 'block';
  cardsEl.style.display   = 'none';
  resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

  try {
    const res  = await fetch(`${API_BASE}/api/ai/recommend`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goal:      selectedGoal,
        diet:      dietPref   || 'any',
        allergies: allergies  || ''
      })
    });
    const data = await res.json();

    loadEl.style.display  = 'none';
    cardsEl.style.display = 'block';

    document.getElementById('aiResultTitle').textContent =
      `✨ Best dishes for ${GOAL_LABELS[selectedGoal]}`;

    const grid  = document.getElementById('recGrid');
    const items = data.recommended || [];

    if (items.length === 0) {
      grid.innerHTML = `<p style="color:var(--grey-500);text-align:center;padding:30px;grid-column:1/-1;">
        No dishes match your filters. Try adjusting your preferences.
      </p>`;
      return;
    }

    grid.innerHTML = items.map(item => `
      <div class="food-card">
        <img src="${item.imageUrl || defaultFoodImg(item.category)}" alt="${item.name}" loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300&q=70'" />
        <div class="food-card-body">
          <div style="display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
            ${item.calories    ? `<span style="font-size:.68rem;background:rgba(160,187,76,.15);color:var(--dark);padding:2px 8px;border-radius:50px;border:1px solid var(--green);">🔥 ${item.calories} cal</span>` : ''}
            ${item.proteinGrams? `<span style="font-size:.68rem;background:rgba(201,108,66,.1);color:var(--spice);padding:2px 8px;border-radius:50px;border:1px solid var(--spice);">💪 ${item.proteinGrams}g protein</span>` : ''}
          </div>
          <h4>${item.name}</h4>
          <p>${item.description || ''}</p>
          <div class="food-card-footer">
            <span class="food-price">₹${item.price}</span>
            <button class="add-btn" onclick="Cart.add({
              id:${item.id},
              restId:${item.restaurantId || 1},
              name:'${item.name.replace(/'/g,"\\'")}',
              price:${item.price},
              img:'${item.imageUrl || defaultFoodImg(item.category)}'
            })">+</button>
          </div>
        </div>
      </div>`).join('');

  } catch (err) {
    console.error('AI recommend error:', err);
    loadEl.style.display  = 'none';
    cardsEl.style.display = 'block';
    document.getElementById('recGrid').innerHTML = `
      <p style="color:#e74c3c;text-align:center;padding:30px;grid-column:1/-1;">
        Could not load recommendations. Make sure the backend is running.
      </p>`;
  }
}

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

function resetRec() {
  selectedGoal = '';
  document.querySelectorAll('.goal-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('aiResults').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Navbar scroll ─────────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
});

document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadge();
  if (typeof Auth !== 'undefined') Auth.updateNavUser();
});

window.setGoal            = setGoal;
window.getRecommendations = getRecommendations;
window.resetRec           = resetRec;