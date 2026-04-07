-- ─────────────────────────────────────────────────────────
-- Eatero – Patch Script
-- Fix 1: Vegan filter — mark Sprout & Seed and Nourish Bowl as vegan-capable
-- Fix 2: Add menu items for Restaurant 5 (Lean & Clean Eats)
-- Fix 3: Add menu items for Restaurant 8 (Fit Bites)
-- Fix 4: Add menu items for Restaurant 4 (The Quinoa Kitchen)
-- Fix 5: Add menu items for Restaurant 6 (Sprout & Seed)
-- Fix 6: Add menu items for Restaurant 7 (Nourish Bowl)
-- Fix 7: Update image_url for all menu_items (category-based)
-- Fix 8: Update image_url for all restaurants (cuisine-based)
-- Run: psql -U eatero_user -d eatero_db -f Patch.sql
-- ─────────────────────────────────────────────────────────

-- ── FIX 1: Mark vegan restaurants correctly ────────────────────────────────
-- Sprout & Seed (id=6) and Nourish Bowl (id=7) are already is_pure_veg=TRUE
-- Tag their menu items with diet_type='vegan' so the vegan filter works correctly.

UPDATE menu_items
SET diet_type = 'vegan'
WHERE restaurant_id IN (6, 7)
  AND diet_type = 'veg';

-- ── FIX 2: Add menu items for Restaurant 5 (Lean & Clean Eats) ────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(5, 'Chicken Quinoa Bowl',    'Lean chicken breast with tri-colour quinoa.',    320, 'bowl',     'nonveg', 420, 40, 'high-protein,lean-protein,balanced',      TRUE),
(5, 'Tuna Salad Bowl',        'Fresh tuna with mixed greens and olive oil.',    340, 'salad',    'nonveg', 380, 38, 'high-protein,omega-3,lean-protein',       TRUE),
(5, 'Egg White Bhurji Bowl',  'Spiced egg white scramble with multigrain roti.',200, 'bowl',    'nonveg', 220, 28, 'high-protein,low-cal,lean-protein',       TRUE),
(5, 'Veg Quinoa Power Bowl',  'Quinoa with roasted veggies and hummus.',        260, 'bowl',     'veg',    310, 12, 'balanced,high-fibre,gluten-free',         TRUE),
(5, 'Green Smoothie',         'Spinach, apple, ginger and flaxseed blend.',     150, 'smoothie', 'veg',    140,  5, 'detox,low-cal,immunity',                  TRUE),
(5, 'Multigrain Roti',        'Soft multigrain roti, no maida.',                 45, 'roti',     'veg',     95,  4, 'multi-grain,balanced,high-energy',        TRUE),
(5, 'Lentil Soup',            'High-protein red lentil soup with spices.',      140, 'soup',     'veg',    180, 11, 'high-protein,immunity,balanced',           TRUE),
(5, 'Greek Yogurt Parfait',   'Greek yogurt layered with granola and berries.', 170, 'dessert',  'veg',    210, 12, 'probiotic,immunity,balanced',             TRUE);

-- ── FIX 3: Add menu items for Restaurant 8 (Fit Bites) ────────────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(8, 'Masala Oats Bowl',       'Savoury oats cooked with veggies and spices.',   160, 'bowl',     'veg',    250,  9, 'high-fibre,balanced,complex-carbs',       TRUE),
(8, 'Paneer Power Bowl',      'Grilled paneer with brown rice and greens.',     280, 'bowl',     'veg',    430, 26, 'high-protein,balanced',                   TRUE),
(8, 'Sprouted Moong Salad',   'Protein-rich sprouted moong with lemon.',        160, 'salad',    'veg',    190, 14, 'high-protein,detox,low-cal',              TRUE),
(8, 'Chicken Tikka Bowl',     'Tandoori chicken tikka with brown rice.',        310, 'bowl',     'nonveg', 460, 42, 'high-protein,lean-protein,balanced',      TRUE),
(8, 'Boiled Egg Rice Bowl',   'Brown rice with boiled eggs and stir-fried greens.',240, 'bowl', 'nonveg', 390, 30, 'high-protein,balanced,whole-grain',       TRUE),
(8, 'Turmeric Milk Smoothie', 'Warm haldi milk with nuts — immunity booster.',  140, 'smoothie', 'veg',    160,  5, 'immunity,antioxidant,balanced',           TRUE),
(8, 'Bajra Roti',             'Iron-rich pearl millet flatbread.',               40, 'roti',     'veg',     85,  3, 'gluten-free,low-cal,low-carb',            TRUE),
(8, 'Tomato Lentil Soup',     'Thick tomato and masoor dal soup.',              130, 'soup',     'veg',    170, 10, 'high-protein,immunity,detox',             TRUE),
(8, 'Date & Nut Energy Ball', 'No-sugar dessert made with dates and nuts.',     120, 'dessert',  'veg',    180,  4, 'high-energy,balanced,natural-sugar',      TRUE);

-- ── FIX 4: Add menu items for Restaurant 4 (The Quinoa Kitchen) ───────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(4, 'Classic Quinoa Bowl',    'Quinoa with roasted veggies and tahini.',         240, 'bowl',     'veg',    320, 12, 'balanced,high-fibre,gluten-free',         TRUE),
(4, 'Hummus Veggie Wrap',     'Whole wheat wrap with hummus and greens.',        200, 'salad',    'veg',    280, 10, 'balanced,high-fibre,low-cal',             TRUE),
(4, 'Lemon Herb Soup',        'Light lemon soup with herbs and chickpeas.',      140, 'soup',     'veg',    150,  8, 'immunity,low-cal,detox',                  TRUE),
(4, 'Falafel Power Bowl',     'Baked falafel with quinoa and greens.',           260, 'bowl',     'veg',    380, 14, 'high-protein,balanced,high-fibre',        TRUE),
(4, 'Greek Salad Bowl',       'Fresh cucumber, tomato, olives with feta.',       210, 'salad',    'veg',    220,  8, 'low-cal,antioxidant,balanced',            TRUE),
(4, 'Quinoa Kheer',           'Healthy quinoa dessert with coconut milk.',       170, 'dessert',  'veg',    210,  6, 'gluten-free,balanced,natural-sugar',      TRUE),
(4, 'Mint Lemonade Smoothie', 'Fresh mint and lemon detox drink.',               130, 'smoothie', 'veg',    120,  2, 'detox,low-cal,immunity',                  TRUE),
(4, 'Multigrain Pita',        'Healthy multigrain pita bread.',                   50, 'roti',     'veg',     90,  4, 'multi-grain,balanced,high-energy',        TRUE);

-- ── FIX 5: Add menu items for Restaurant 6 (Sprout & Seed) ────────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(6, 'Sprouted Moong Bowl',    'Sprouted moong with lemon and spices.',           190, 'bowl',     'vegan',  260, 14, 'high-protein,detox,low-cal',              TRUE),
(6, 'Raw Vegan Salad',        'Mixed greens with seeds and lemon dressing.',     180, 'salad',    'vegan',  180,  7, 'low-cal,detox,antioxidant',               TRUE),
(6, 'Vegan Tomato Soup',      'Creamy tomato soup with coconut milk.',           130, 'soup',     'vegan',  130,  4, 'immunity,low-cal,detox',                  TRUE),
(6, 'Seed & Grain Bowl',      'Mixed seeds and ancient grains power bowl.',      220, 'bowl',     'vegan',  310, 11, 'balanced,high-fibre,omega-3',             TRUE),
(6, 'Chia Berry Smoothie',    'Chia seeds blended with mixed berries.',          150, 'smoothie', 'vegan',  160,  5, 'antioxidant,immunity,omega-3',            TRUE),
(6, 'Jowar Bajra Roti',       'Mixed millet flatbread, fully plant-based.',       45, 'roti',     'vegan',   85,  3, 'gluten-free,low-cal,whole-grain',         TRUE),
(6, 'Vegan Date Pudding',     'No-sugar date and nut pudding.',                  160, 'dessert',  'vegan',  200,  4, 'natural-sugar,high-energy,balanced',      TRUE),
(6, 'Turmeric Ginger Broth',  'Anti-inflammatory turmeric broth.',               110, 'soup',     'vegan',   80,  3, 'immunity,detox,antioxidant',              TRUE);

-- ── FIX 6: Add menu items for Restaurant 7 (Nourish Bowl) ─────────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags, is_available) VALUES
(7, 'Acai Power Smoothie',    'Acai berries blended with banana and almond milk.',170, 'smoothie','veg',    220,  6, 'antioxidant,immunity,high-energy',        TRUE),
(7, 'Green Goddess Smoothie', 'Spinach, kiwi, cucumber and flaxseed.',           150, 'smoothie', 'veg',    160,  5, 'detox,low-cal,immunity',                  TRUE),
(7, 'Protein Smoothie Bowl',  'Thick smoothie bowl topped with granola.',        210, 'bowl',     'veg',    320, 12, 'high-protein,balanced,high-energy',       TRUE),
(7, 'Nourish Grain Bowl',     'Wholesome grains with roasted veggies.',          220, 'bowl',     'veg',    300, 10, 'balanced,high-fibre,whole-grain',         TRUE),
(7, 'Detox Green Salad',      'Cucumber, spinach, mint with lemon dressing.',    160, 'salad',    'veg',    150,  5, 'detox,low-cal,antioxidant',               TRUE),
(7, 'Immunity Soup',          'Ginger, turmeric and vegetable broth.',           120, 'soup',     'veg',    100,  4, 'immunity,detox,antioxidant',              TRUE),
(7, 'Ragi Banana Smoothie',   'Ragi and banana energy smoothie.',                140, 'smoothie', 'veg',    200,  5, 'high-energy,complex-carbs,balanced',      TRUE),
(7, 'Coconut Chia Pudding',   'Overnight chia with coconut and mango.',          160, 'dessert',  'veg',    210,  5, 'omega-3,high-fibre,natural-sugar',        TRUE);

-- ── FIX 7: Update image_url for menu_items (category-based) ───────────────
UPDATE menu_items SET image_url = CASE category
  WHEN 'bowl'     THEN 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
  WHEN 'salad'    THEN 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400'
  WHEN 'soup'     THEN 'https://images.unsplash.com/photo-1547592180-85f173990554?w=400'
  WHEN 'smoothie' THEN 'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=400'
  WHEN 'roti'     THEN 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400'
  WHEN 'rice'     THEN 'https://images.unsplash.com/photo-1536304993881-ff86e0c9a50c?w=400'
  WHEN 'dessert'  THEN 'https://images.unsplash.com/photo-1488477181212-4fc4d357f8d5?w=400'
  ELSE                 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400'
END
WHERE image_url IS NULL;

-- ── FIX 8: Update image_url for restaurants (cuisine-based) ───────────────
UPDATE restaurants SET image_url = CASE cuisine
  WHEN 'Salads & Bowls'   THEN 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400'
  WHEN 'Indian Healthy'   THEN 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
  WHEN 'Grills & Bowls'   THEN 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400'
  WHEN 'Mediterranean'    THEN 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=400'
  WHEN 'Multi-cuisine'    THEN 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400'
  WHEN 'Vegan Café'       THEN 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400'
  WHEN 'Smoothies & More' THEN 'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=400'
  WHEN 'Indian & Fusion'  THEN 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400'
  ELSE                         'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400'
END
WHERE image_url IS NULL;

-- ── Verify everything ──────────────────────────────────────────────────────
SELECT r.name AS restaurant, COUNT(m.id) AS menu_item_count
FROM restaurants r
LEFT JOIN menu_items m ON m.restaurant_id = r.id AND m.is_available = TRUE
GROUP BY r.id, r.name
ORDER BY r.id;