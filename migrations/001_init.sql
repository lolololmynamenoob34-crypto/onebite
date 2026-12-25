CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE menu_items (
  id INTEGER PRIMARY KEY, category TEXT NOT NULL, name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '', price INTEGER, available INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE gallery (id INTEGER PRIMARY KEY, url TEXT NOT NULL, caption TEXT NOT NULL);
CREATE TABLE bookings (
  id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL,
  date TEXT NOT NULL, time TEXT NOT NULL, guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 20),
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','declined','cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX one_active_booking ON bookings (phone, date, time) WHERE status IN ('pending','confirmed');
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL);

INSERT INTO settings VALUES
 ('address','Gada Complex, opposite IB, Humnabad, Karnataka'),
 ('phone','097411 68873'),
 ('phone_alt','084970 22031'),
 ('hours','11:00 AM to 10:00 PM, every day'),
 ('instagram','https://www.instagram.com/onebitehumnabad/'),
 ('notice','');
-- Public listings mention these dish types, but menu items and prices still require owner confirmation.
INSERT INTO menu_items (category,name,description) VALUES
 ('Pizza','Veg pizza',''),
 ('Burgers','Burgers','Ask for today''s varieties.'),
 ('Momos','Momos','Ask for today''s fillings.'),
 ('Chicken','Chicken dishes','Ask for today''s options.'),
 ('Drinks','Coffee','');
