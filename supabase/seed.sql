-- La Farine Bakery - Seed Data
-- INR prices (in paise: ₹350 = 35000)

-- Products
insert into public.products (name, slug, description, category, price_cents, image_url, is_featured) values
('Sourdough Country Loaf', 'sourdough', 'Naturally leavened and fermented over 24 hours, our signature loaf has a deep golden crust and an open, tangy crumb. Made with organic bread flour, whole wheat, and a mature starter we have kept alive since opening day.', 'Breads', 35000, 'https://placehold.co/600x600/C8732A/FFFFFF?text=Sourdough', true),
('Almond Croissant', 'almond-croissant', 'A twice-baked classic — our flaky butter croissant is split, filled with house-made frangipane, topped with sliced almonds and a dusting of powdered sugar.', 'Pastries', 19500, 'https://placehold.co/600x600/4A2C17/FFFFFF?text=Croissant', true),
('Dark Chocolate Tart', 'chocolate-tart', 'An intensely chocolate tart made with 70% Valrhona dark chocolate and a buttery pâte sucrée shell. Finished with flaky sea salt.', 'Cakes', 26000, 'https://placehold.co/600x600/1C0F07/FFFFFF?text=Choc+Tart', true),
('Lavender Earl Grey Cake', 'lavender-cake', 'A three-layer celebration cake with Earl Grey-infused sponge, lavender-scented Swiss meringue buttercream, and a drizzle of honey. Serves 8-10.', 'Cakes', 150000, 'https://placehold.co/600x600/D4A847/FFFFFF?text=Lavender', true),
('Pain au Chocolat', 'pain-chocolat', 'Two batons of dark chocolate wrapped in our laminated dough and baked until the outside shatters. Best eaten warm.', 'Pastries', 17500, 'https://placehold.co/600x600/C8732A/FFFFFF?text=Pain+Choc', true),
('Country Miche', 'country-miche', 'A dense, earthy loaf made with a blend of whole wheat, rye, and spelt. Long cold fermentation develops a complex, slightly nutty flavor.', 'Breads', 37500, 'https://placehold.co/600x600/4A2C17/FFFFFF?text=Miche', true),
('Cortado', 'cortado', 'Equal parts single-origin espresso and warm, silky milk. Served in a small glass — the perfect anchor to any pastry.', 'Drinks', 19000, 'https://placehold.co/600x600/3B1F10/FFFFFF?text=Cortado', true),
('Maple Pecan Sticky Bun', 'sticky-bun', 'A soft, yeasted bun baked over a bed of maple syrup, butter, and toasted pecans. Flipped out of the pan while still hot.', 'Pastries', 22000, 'https://placehold.co/600x600/C8732A/FFFFFF?text=Sticky+Bun', true),
('Honey Oat Loaf', 'honey-oat', 'A soft, slightly sweet sandwich loaf made with stone-milled oats and wildflower honey from a farm in Uttarakhand.', 'Breads', 31000, 'https://placehold.co/600x600/D4A847/1C0F07?text=Honey+Oat', true),
('Pear & Almond Galette', 'galette', 'A free-form tart with cinnamon-roasted pears, almond cream, and a buttery rustic crust. Served with crème fraîche.', 'Seasonal', 24000, 'https://placehold.co/600x600/4A2C17/FFFFFF?text=Galette', true),
('Espresso', 'espresso', 'A single-origin shot pulled to order. We rotate between two Ethiopian and one Colombian lot. Bright, clean, with a honeyed finish.', 'Drinks', 13500, 'https://placehold.co/600x600/1C0F07/FFFFFF?text=Espresso', true),
('Challah Braid', 'challah', 'A six-strand braid, egg-washed to a deep bronze, and scattered with poppy seeds. Rich, tender, and just slightly sweet.', 'Breads', 39500, 'https://placehold.co/600x600/D4A847/1C0F07?text=Challah', true);

-- Hours
insert into public.hours (day_name, open_time, close_time, is_closed, sort_order) values
('Monday', '07:00', '19:00', false, 1),
('Tuesday', '07:00', '19:00', false, 2),
('Wednesday', '07:00', '19:00', false, 3),
('Thursday', '07:00', '19:00', false, 4),
('Friday', '07:00', '20:00', false, 5),
('Saturday', '08:00', '20:00', false, 6),
('Sunday', '08:00', '17:00', false, 7);

-- Testimonials
insert into public.testimonials (name, role, content, rating) values
('Priya Sharma', 'Regular', 'The sourdough here is the closest I have found to the bread I grew up eating in Mumbai. Absolutely world-class.', 5),
('Rahul Mehta', 'Food Writer', 'La Farine understands that good bread takes time. Their country miche is a revelation — earthy, tangy, and deeply satisfying.', 5),
('Ananya Kapoor', 'Pastry Chef', 'The almond croissant is my Sunday ritual. The frangipane is perfectly balanced — not too sweet, incredibly nutty.', 5),
('Vikram Singh', 'Neighbor', 'I walk past three cafes to get my cortado here. Worth every step. The beans are always perfectly pulled.', 4),
('Neha Patel', 'Event Planner', 'We ordered the Lavender Earl Grey cake for our wedding. It was stunning and every guest asked for the bakery name.', 5);

-- Blog posts
insert into public.blog_posts (title, slug, excerpt, content, author, published, published_at) values
('The Science of Sourdough: Why We Wait 24 Hours', 'science-of-sourdough', 'A deep dive into our slow fermentation process and why patience makes for a better loaf.', E'<p>Every morning at 4am, our starter — a living culture we have kept alive since 2014 — gets its first feeding of the day. By the time you bite into a slice of our Country Loaf, that same starter has been working for over 24 hours.</p><h2>Why so long?</h2><p>Slow fermentation does two things: it develops complex flavor compounds that you simply cannot get from rapid-rise baking, and it breaks down gluten proteins, making the bread easier to digest. The tang in our sourdough comes from lactic and acetic acids produced during the long, cold fermentation.</p><p>We mix our dough at 6pm, let it bulk ferment overnight, shape it at 4am, proof it for another few hours, and bake by 8am. That is 26 hours from mixing to loaf.</p>', 'La Farine Bakery', true, now() - interval '3 days'),
('Meet the Milling: Why We Grind Our Own Flour', 'meet-the-milling', 'Stone-milling our grains in-house has changed the way we think about bread.', E'<p>Last year we brought in an Austrian stone mill and started grinding our own grains. It was one of the best decisions we have ever made.</p><p>Freshly milled flour has a nuttiness and sweetness that pre-milled flour loses within days of grinding. The oils in the germ oxidize quickly, so flour that has been sitting on a shelf for weeks tastes flat by comparison.</p><p>We mill organic wheat, rye, and spelt in small batches, usually within 24 hours of mixing the dough. The difference in flavor is unmistakable — our Country Miche has never tasted better.</p>', 'La Farine Bakery', true, now() - interval '7 days'),
('Our Coffee Program: Beyond the Pastry Pairing', 'our-coffee-program', 'How we source, roast, and pull our espresso — and why it matters.', E'<p>We take coffee as seriously as we take butter. Our espresso program started with a simple question: if we are going to serve pastries, should not the coffee be just as good?</p><p>We work directly with a small roaster in Gurgaon who sources single-origin beans from Ethiopia and Colombia. The current rotation is a washed Yirgacheffe that has bright citrus notes and a honeyed finish — it cuts through butter and pairs perfectly with our almond croissant.</p><p>Our baristas train for weeks before they are allowed behind the machine. Every shot is pulled to order, dialed in throughout the day as temperature and humidity shift.</p>', 'La Farine Bakery', true, now() - interval '14 days');

-- Site settings
insert into public.site_settings (key, value) values
('store_name', '"La Farine Bakehouse"'),
('store_tagline', '"A neighborhood bakery, on a first-name basis."'),
('store_address', '"Galleria Market, DLF Phase 4, Gurgaon, Haryana 122002"'),
('store_phone', '"+91 98765 43210"'),
('store_email', '"hello@lafarine.in"'),
('delivery_fee_threshold', '30000'),
('delivery_fee_amount', '5000'),
('currency', '"INR"'),
('social_instagram', '"https://instagram.com/lafarine.in"'),
('social_facebook', '"https://facebook.com/lafarine.in"'),
('social_twitter', '"https://x.com/lafarine.in"');
