-- ─────────────────────────────────────────────────────────
-- Eatero – Patch Script
-- Fix 1: Vegan filter — mark Sprout & Seed and Nourish Bowl as vegan-capable
-- Fix 2: Add menu items for Restaurant 5 (Lean & Clean Eats)
-- Fix 3: Add menu items for Restaurant 8 (Fit Bites)
-- Run: psql -U eatero_user -d eatero_db -f patch.sql
-- ─────────────────────────────────────────────────────────

-- ── FIX Issue 3: Mark vegan restaurants correctly ────────
-- Sprout & Seed (id=6) and Nourish Bowl (id=7) are already is_pure_veg=TRUE
-- The vegan filter in restaurant.js pushes both 'veg' AND 'vegan' for isPureVeg=true
-- So no DB change needed for restaurants — the JS filter fix below handles it.
-- However we DO need to tag some menu items with diet_type='vegan' so the
-- vegan diet filter on the menu page works correctly.

UPDATE menu_items
SET diet_type = 'vegan'
WHERE restaurant_id IN (6, 7)   -- Sprout & Seed, Nourish Bowl
  AND diet_type = 'veg';        -- all their items are plant-based → vegan

-- ── FIX Issue 4 & 5: Add menu items for Restaurant 5 (Lean & Clean Eats) ──
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(5, 'Chicken Quinoa Bowl',    'Lean chicken breast with tri-colour quinoa.',   320, 'bowl',     'nonveg', 420, 40, 'high-protein,lean-protein,balanced',        TRUE),
(5, 'Tuna Salad Bowl',        'Fresh tuna with mixed greens and olive oil.',   340, 'salad',    'nonveg', 380, 38, 'high-protein,omega-3,lean-protein',         TRUE),
(5, 'Egg White Bhurji Bowl',  'Spiced egg white scramble with multigrain roti.',200, 'bowl',   'nonveg', 220, 28, 'high-protein,low-cal,lean-protein',         TRUE),
(5, 'Veg Quinoa Power Bowl',  'Quinoa with roasted veggies and hummus.',       260, 'bowl',     'veg',    310, 12, 'balanced,high-fibre,gluten-free',           TRUE),
(5, 'Green Smoothie',         'Spinach, apple, ginger and flaxseed blend.',    150, 'smoothie', 'veg',    140,  5, 'detox,low-cal,immunity',                    TRUE),
(5, 'Multigrain Roti',        'Soft multigrain roti, no maida.',                45, 'roti',     'veg',     95,  4, 'multi-grain,balanced,high-energy',          TRUE),
(5, 'Lentil Soup',            'High-protein red lentil soup with spices.',     140, 'soup',     'veg',    180, 11, 'high-protein,immunity,balanced',            TRUE),
(5, 'Greek Yogurt Parfait',   'Greek yogurt layered with granola and berries.',170, 'dessert',  'veg',    210, 12, 'probiotic,immunity,balanced',               TRUE);

-- ── FIX Issue 5: Add menu items for Restaurant 8 (Fit Bites) ────────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(8, 'Masala Oats Bowl',       'Savoury oats cooked with veggies and spices.',  160, 'bowl',     'veg',    250,  9, 'high-fibre,balanced,complex-carbs',         TRUE),
(8, 'Paneer Power Bowl',      'Grilled paneer with brown rice and greens.',    280, 'bowl',     'veg',    430, 26, 'high-protein,balanced',                     TRUE),
(8, 'Sprouted Moong Salad',   'Protein-rich sprouted moong with lemon.',       160, 'salad',    'veg',    190, 14, 'high-protein,detox,low-cal',                TRUE),
(8, 'Chicken Tikka Bowl',     'Tandoori chicken tikka with brown rice.',       310, 'bowl',     'nonveg', 460, 42, 'high-protein,lean-protein,balanced',        TRUE),
(8, 'Boiled Egg Rice Bowl',   'Brown rice with boiled eggs and stir-fried greens.',240,'bowl',  'nonveg', 390, 30, 'high-protein,balanced,whole-grain',         TRUE),
(8, 'Turmeric Milk Smoothie', 'Warm haldi milk with nuts — immunity booster.', 140, 'smoothie', 'veg',    160,  5, 'immunity,antioxidant,balanced',             TRUE),
(8, 'Bajra Roti',             'Iron-rich pearl millet flatbread.',              40, 'roti',     'veg',     85,  3, 'gluten-free,low-cal,low-carb',              TRUE),
(8, 'Tomato Lentil Soup',     'Thick tomato and masoor dal soup.',             130, 'soup',     'veg',    170, 10, 'high-protein,immunity,detox',               TRUE),
(8, 'Date & Nut Energy Ball', 'No-sugar dessert made with dates and nuts.',    120, 'dessert',  'veg',    180,  4, 'high-energy,balanced,natural-sugar',        TRUE);

-- Verify
SELECT r.name AS restaurant, COUNT(m.id) AS menu_item_count
FROM restaurants r
LEFT JOIN menu_items m ON m.restaurant_id = r.id AND m.is_available = TRUE
GROUP BY r.id, r.name
ORDER BY r.id;