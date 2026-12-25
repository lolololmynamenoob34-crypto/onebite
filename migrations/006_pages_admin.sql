CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, csrf TEXT NOT NULL, expires INTEGER NOT NULL);
INSERT OR IGNORE INTO settings(key,value) VALUES
('hero_slide_1',''),('hero_slide_2',''),('hero_slide_3',''),('hero_slide_4',''),('hero_slide_5',''),
('hero_slide_6',''),('hero_slide_7',''),('hero_slide_8',''),('hero_slide_9',''),('hero_slide_10','');
