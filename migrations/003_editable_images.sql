ALTER TABLE menu_items ADD COLUMN image_url TEXT NOT NULL DEFAULT '';
INSERT OR IGNORE INTO settings (key, value) VALUES
('image_home_hero','https://img02.restaurantguru.com/c720-Restaurant-One-Bite-Humnabad-interior.jpg'),
('image_home_pizza','https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'),
('image_home_burger','https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg'),
('image_home_momos','https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'),
('image_home_fries','https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg'),
('image_menu_hero','https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'),
('image_menu_bottom','https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg'),
('image_order_hero','https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'),
('image_gallery_food','https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'),
('image_gallery_dish','https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg'),
('image_gallery_interior','https://img02.restaurantguru.com/c720-Restaurant-One-Bite-Humnabad-interior.jpg');
