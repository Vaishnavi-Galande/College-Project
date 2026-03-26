-- ─────────────────────────────────────────────────────────
-- Eatero Database Schema & Seed Data
-- Database: PostgreSQL 15+
-- Run on CentOS: psql -U eatero_user -d eatero_db -f schema.sql
-- ─────────────────────────────────────────────────────────

-- ── Setup (run as postgres superuser first) ──────────────
-- CREATE USER eatero_user WITH PASSWORD 'eatero_pass';
-- CREATE DATABASE eatero_db OWNER eatero_user;
-- GRANT ALL PRIVILEGES ON DATABASE eatero_db TO eatero_user;

-- ── Drop tables if re-running ────────────────────────────
DROP TABLE IF EXISTS order_items   CASCADE;
DROP TABLE IF EXISTS orders        CASCADE;
DROP TABLE IF EXISTS menu_items    CASCADE;
DROP TABLE IF EXISTS restaurants   CASCADE;
DROP TABLE IF EXISTS users         CASCADE;

-- ── Users ────────────────────────────────────────────────
CREATE TABLE users (
    id               SERIAL PRIMARY KEY,
    name             VARCHAR(100)        NOT NULL,
    email            VARCHAR(150) UNIQUE NOT NULL,
    password         VARCHAR(255)        NOT NULL,   -- BCrypt hash
    phone_number     VARCHAR(15),
    delivery_address TEXT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Restaurants ──────────────────────────────────────────
CREATE TABLE restaurants (
    id             SERIAL PRIMARY KEY,
    name           VARCHAR(150)     NOT NULL,
    cuisine        VARCHAR(100),
    owner_name     VARCHAR(100),
    contact_email  VARCHAR(150),
    contact_phone  VARCHAR(15),
    address        TEXT,
    image_url      TEXT,
    rating         DECIMAL(2,1) DEFAULT 4.0,
    delivery_time  VARCHAR(30),
    is_active      BOOLEAN DEFAULT TRUE,
    is_pure_veg    BOOLEAN DEFAULT FALSE,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Menu Items ───────────────────────────────────────────
CREATE TABLE menu_items (
    id              SERIAL PRIMARY KEY,
    restaurant_id   INTEGER REFERENCES restaurants(id) ON DELETE CASCADE,
    name            VARCHAR(150)    NOT NULL,
    description     TEXT,
    price           DECIMAL(8,2)    NOT NULL,
    category        VARCHAR(50),        -- bowl, salad, rice, roti, soup, smoothie, dessert
    diet_type       VARCHAR(20),        -- veg, nonveg, vegan
    image_url       TEXT,
    calories        INTEGER,
    protein_g       INTEGER,
    health_tags     VARCHAR(255),       -- comma-separated: high-protein,low-carb,gluten-free
    is_available    BOOLEAN DEFAULT TRUE
);

-- ── Orders ───────────────────────────────────────────────
CREATE TABLE orders (
    id                  SERIAL PRIMARY KEY,
    user_id             INTEGER REFERENCES users(id),
    restaurant_id       INTEGER REFERENCES restaurants(id),
    total_amount        DECIMAL(10,2)   NOT NULL,
    delivery_fee        DECIMAL(6,2)    DEFAULT 40.00,
    gst_amount          DECIMAL(8,2),
    delivery_address    TEXT,
    payment_method      VARCHAR(20),    -- UPI, CARD, COD
    payment_status      VARCHAR(20) DEFAULT 'PENDING',  -- PENDING, PAID, FAILED
    order_status        VARCHAR(30) DEFAULT 'PLACED',   -- PLACED, CONFIRMED, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    upi_transaction_id  VARCHAR(100),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Order Items ──────────────────────────────────────────
CREATE TABLE order_items (
    id              SERIAL PRIMARY KEY,
    order_id        INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id    INTEGER REFERENCES menu_items(id),
    quantity        INTEGER         NOT NULL,
    unit_price      DECIMAL(8,2)    NOT NULL    -- price at time of order
);

-- ── Indexes ──────────────────────────────────────────────
CREATE INDEX idx_users_email          ON users(email);
CREATE INDEX idx_orders_user          ON orders(user_id);
CREATE INDEX idx_orders_restaurant    ON orders(restaurant_id);
CREATE INDEX idx_menu_restaurant      ON menu_items(restaurant_id);
CREATE INDEX idx_menu_category        ON menu_items(category);
CREATE INDEX idx_menu_diet            ON menu_items(diet_type);

-- ─────────────────────────────────────────────────────────
-- SEED DATA
-- ─────────────────────────────────────────────────────────

-- ── Restaurants ──────────────────────────────────────────
INSERT INTO restaurants (name, cuisine, owner_name, contact_email, contact_phone, address, rating, delivery_time, is_pure_veg) VALUES
('Green Bowl Café',     'Salads & Bowls',    'Arjun Mehta',   'greenbowl@eatero.com',   '9801234567', 'Shop 3, Baner Road, Pune',       4.8, '20–30 min', FALSE),
('Millet House',        'Indian Healthy',    'Priya Sharma',  'millethouse@eatero.com', '9802345678', 'FC Road, Shivajinagar, Pune',    4.6, '25–35 min', TRUE),
('Protein Grill',       'Grills & Bowls',    'Rahul Verma',   'proteingrill@eatero.com','9803456789', 'Hinjewadi Phase 1, Pune',        4.7, '30–40 min', FALSE),
('The Quinoa Kitchen',  'Mediterranean',     'Sneha Joshi',   'quinoa@eatero.com',      '9804567890', 'Koregaon Park, Pune',            4.5, '20–35 min', TRUE),
('Lean & Clean Eats',   'Multi-cuisine',     'Vikram Nair',   'leanclan@eatero.com',    '9805678901', 'Viman Nagar, Pune',              4.9, '15–25 min', FALSE),
('Sprout & Seed',       'Vegan Café',        'Meera Kulkarni','sprout@eatero.com',       '9806789012', 'Aundh, Pune',                    4.4, '20–30 min', TRUE),
('Nourish Bowl',        'Smoothies & More',  'Aditya Singh',  'nourish@eatero.com',     '9807890123', 'Wakad, Pune',                    4.6, '10–20 min', TRUE),
('Fit Bites',           'Indian & Fusion',   'Pooja Desai',   'fitbites@eatero.com',    '9808901234', 'Ravet, Pune',                    4.5, '25–35 min', FALSE);

-- ── Menu Items – Restaurant 1 (Green Bowl Café) ──────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags) VALUES
(1, 'Avocado Quinoa Bowl',   'Creamy avocado with quinoa and seeds.',         230, 'bowl',     'veg',    320, 12, 'balanced,high-fibre,gluten-free'),
(1, 'Spinach Power Salad',   'Baby spinach with nuts and lemon dressing.',   190, 'salad',    'veg',    180,  8, 'low-cal,detox,antioxidant,immunity'),
(1, 'Millet Khichdi',        'Nutritious millet cooked with vegetables.',    170, 'rice',     'veg',    280,  9, 'high-fibre,balanced,whole-grain'),
(1, 'Green Detox Smoothie',  'Spinach, banana, ginger and chia seeds.',      160, 'smoothie', 'veg',    150,  6, 'detox,low-cal,immunity,vitamin-c'),
(1, 'Oats Porridge',         'Warm oats with honey and berries.',            150, 'bowl',     'veg',    270,  8, 'high-energy,complex-carbs,balanced'),
(1, 'Jowar Roti',            'Gluten-free jowar flatbread.',                  40, 'roti',     'veg',     90,  3, 'low-cal,gluten-free,low-carb'),
(1, 'Tomato Basil Soup',     'Fresh tomato with herbs.',                     120, 'soup',     'veg',    120,  4, 'low-cal,immunity,antioxidant,detox'),
(1, 'Chia Seed Pudding',     'Overnight chia with coconut milk.',            160, 'dessert',  'veg',    200,  6, 'high-fibre,detox,omega-3'),
(1, 'Grilled Chicken Bowl',  'Lean grilled chicken with greens.',            280, 'bowl',     'nonveg', 350, 32, 'high-protein,lean-protein,low-cal'),
(1, 'Egg White Omelette',    'High protein egg white with veggies.',         160, 'bowl',     'nonveg', 180, 24, 'high-protein,lean-protein,low-cal');

-- ── Menu Items – Restaurant 2 (Millet House) ─────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags) VALUES
(2, 'Millet Veg Bowl',       'Nutritious millet with roasted veggies.',      210, 'bowl',     'veg',    310,  9, 'high-fibre,balanced,whole-grain'),
(2, 'Multigrain Paratha',    'Stuffed paratha with multigrain flour.',        60, 'roti',     'veg',    200,  7, 'multi-grain,balanced,high-energy'),
(2, 'Brown Rice Biryani',    'Healthy biryani using fibre-rich brown rice.',  240, 'rice',     'veg',    360, 11, 'whole-grain,balanced,high-energy'),
(2, 'Paneer Tikka Bowl',     'Grilled paneer cubes with healthy grains.',    260, 'bowl',     'veg',    420, 28, 'high-protein,balanced'),
(2, 'Tomato Soup',           'Fresh tomato soup with basil.',                120, 'soup',     'veg',    120,  4, 'low-cal,immunity,detox'),
(2, 'Mango Smoothie',        'Refreshing mango smoothie.',                   150, 'smoothie', 'veg',    250,  5, 'high-energy,vitamin-c,immunity'),
(2, 'Fruit Yogurt Bowl',     'Greek yogurt topped with fruits.',             180, 'dessert',  'veg',    220, 10, 'probiotic,immunity,balanced'),
(2, 'Grilled Chicken Bowl',  'Lean grilled chicken with quinoa.',            290, 'bowl',     'nonveg', 390, 35, 'high-protein,lean-protein'),
(2, 'Egg Quinoa Bowl',       'Boiled eggs served with quinoa.',              240, 'bowl',     'nonveg', 380, 30, 'high-protein,balanced'),
(2, 'Veg Lettuce Wrap',      'Healthy lettuce wrap filled with veggies.',    180, 'salad',    'veg',    190,  8, 'low-cal,detox,low-carb');

-- ── Menu Items – Restaurant 3 (Protein Grill) ────────────
INSERT INTO menu_items (restaurant_id, name, description, price, category, diet_type, calories, protein_g, health_tags) VALUES
(3, 'Grilled Salmon Bowl',   'Omega-rich grilled salmon bowl.',              340, 'bowl',     'nonveg', 520, 42, 'high-protein,lean-protein,omega-3'),
(3, 'Turkey Protein Bowl',   'High protein turkey bowl.',                   320, 'bowl',     'nonveg', 480, 45, 'high-protein,lean-protein'),
(3, 'Chicken Avocado Salad', 'Chicken salad with avocado slices.',           300, 'salad',    'nonveg', 400, 35, 'high-protein,balanced'),
(3, 'Chicken Bone Broth',    'Nutrient rich chicken broth.',                 150, 'soup',     'nonveg', 100, 12, 'immunity,collagen,low-cal'),
(3, 'Veg Power Bowl',        'Healthy bowl of grains and veggies.',          230, 'bowl',     'veg',    310,  9, 'balanced,high-fibre'),
(3, 'Ragi Roti',             'Healthy roti made from ragi flour.',            50, 'roti',     'veg',     90,  3, 'gluten-free,low-cal,low-carb'),
(3, 'Spinach Detox Smoothie','Spinach banana detox smoothie.',               150, 'smoothie', 'veg',    160,  6, 'detox,immunity,antioxidant'),
(3, 'Berry Yogurt Bowl',     'Yogurt topped with fresh berries.',            180, 'dessert',  'veg',    220, 10, 'antioxidant,immunity,probiotic');

-- ── Demo User (password: demo1234, BCrypt hash) ──────────
INSERT INTO users (name, email, password, phone_number, delivery_address) VALUES
('Demo User', 'demo@eatero.com',
 '$2a$10$7EqJtq98hPqEX7fNZaFWoO7w0hFUFJc8Q2Y3bJfz5CYKHHCgVq/a.',
 '9999999999', 'Shop 11, Siddhivinayak Road, Ravet, Pune');

-- ─────────────────────────────────────────────────────────
-- Verify
-- ─────────────────────────────────────────────────────────
SELECT 'restaurants' AS table_name, COUNT(*) FROM restaurants
UNION ALL
SELECT 'menu_items',  COUNT(*) FROM menu_items
UNION ALL
SELECT 'users',       COUNT(*) FROM users;