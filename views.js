export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tel = (p) => { const d = String(p ?? '').replace(/\D/g, '').replace(/^0/, ''); return 'tel:+91' + (d.length === 12 && d.startsWith('91') ? d.slice(2) : d); };
const maps = (a) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('One Bite ' + a);
const whatsappUrl = 'https://wa.me/917947144934';
const whatsappLabel = '07947144934';
const imageFor = (s, key, fallback) => s && s[key] === 'NONE' ? 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=' : (s && s[key] ? s[key] : fallback);
const photo = {
  hero: 'https://img02.restaurantguru.com/c720-Restaurant-One-Bite-Humnabad-interior.jpg',
  pizza: 'https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg',
  burger: 'https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg',
  momos: 'https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg',
  chicken: 'https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg',
  drinks: 'https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg',
  fries: 'https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg'
};
const categoryPhoto = (category = '') => {
  const c = category.toLowerCase();
  if (c.includes('pizza')) return photo.pizza;
  if (c.includes('burger')) return photo.burger;
  if (c.includes('momo') || c.includes('dumpling')) return photo.momos;
  if (c.includes('chicken')) return photo.chicken;
  if (c.includes('drink') || c.includes('coffee')) return photo.drinks;
  return photo.fries;
};

export function layout({ title, path = '', body, s, preview, admin = false }) {
  const nav = [['/', 'Home'], ['/menu', 'Menu'], ['/order', 'Order food'], ['/gallery', 'Gallery'], ['/visit', 'Find us']]
    .map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | One Bite Humnabad</title>
<meta name="description" content="One Bite Humnabad — pizza, burgers, momos and good food. Explore the menu and find us.">
<meta name="theme-color" content="#171b14">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=DM+Sans:wght@400;500;600;700&family=Nunito+Sans:wght@400;500;600;700;800;900&family=Playfair+Display:wght@600;700;800&display=swap" rel="stylesheet">
${preview || admin ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/menu.css"></head><body class="${admin ? 'admin-page' : ''}">
<a class="skip" href="#main">Skip to content</a>

<header class="site-header"><a class="logo" href="/" aria-label="One Bite home"><span class="logo-mark">OB</span><span class="logo-type">ONE BITE<small>HUMNABAD · GOOD FOOD, GOOD MOOD</small></span></a><nav aria-label="Main">${nav}<a class="nav-cta" href="/order"><span>Order now</span><b aria-hidden="true">↗</b></a></nav></header>
${s.notice ? `<p class="notice">${esc(s.notice)}</p>` : ''}
<main id="main">${body}</main>
<footer class="site-footer"><div class="footer-top"><a class="logo footer-logo" href="/"><span class="logo-mark">OB</span><span class="logo-type">ONE BITE<small>HUMNABAD · GOOD FOOD, GOOD MOOD</small></span></a><p>Come hungry.<br><em>Leave happy.</em></p><a class="footer-direction" href="${esc(maps(s.address))}" rel="noopener">Find us on the map <span>↗</span></a></div><div class="footer-bottom"><span>© One Bite · Humnabad, Karnataka</span><span>${esc(s.hours)}</span><a href="${tel(s.phone)}">Birthdays & parties: ${esc(s.phone)}</a><a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">WhatsApp: ${whatsappLabel} ↗</a><a href="mailto:info@onebite.co.in">Franchise enquiries: info@onebite.co.in</a></div></footer>
<script>
(() => {

 const hero = document.querySelector('[data-hero-carousel]');
 if (hero) {
   let slides = [];
   try { slides = JSON.parse(hero.dataset.heroSlides || '[]').filter(src => typeof src === 'string' && (src.startsWith('https://') || src.startsWith('/photos/'))); } catch {}
   const startCarousel = () => {
     if (!slides.length) return;
     hero.style.backgroundImage = 'url("' + slides[0] + '")';
     if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
     let index = 0;
     window.setInterval(() => {
       hero.classList.add('hero-image-changing');
       window.setTimeout(() => {
         index = (index + 1) % slides.length;
         hero.style.backgroundImage = 'url("' + slides[index] + '")';
         hero.classList.remove('hero-image-changing');
       }, 280);
     }, 5000);
   };
   fetch('/api/hero', { headers: { accept: 'application/json' } })
     .then(response => response.ok ? response.json() : null)
     .then(data => { if (data && Array.isArray(data.slides) && data.slides.length) slides = data.slides; startCarousel(); })
     .catch(startCarousel);
 }

 const filters = document.querySelectorAll('[data-menu-filter]');
 if (filters.length) {
   const groups = [...document.querySelectorAll('[data-menu-group]')];
   const count = document.querySelector('[data-menu-count]');
   filters.forEach(button => button.addEventListener('click', () => {
     const chosen = button.dataset.menuFilter;
     filters.forEach(item => { const active = item === button; item.classList.toggle('is-active', active); item.setAttribute('aria-pressed', String(active)); });
     let visible = 0;
     groups.forEach(group => { const show = chosen === 'All' || group.dataset.menuGroup === chosen; group.hidden = !show; if (show) visible += group.querySelectorAll('[data-menu-card]').length; });
     if (count) count.textContent = String(visible).padStart(2, '0') + ' PICKS TO EXPLORE';
   }));
 }

 const targets = document.querySelectorAll('.reveal');
 if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
   targets.forEach(el => el.classList.add('is-visible')); return;
 }
 const observer = new IntersectionObserver(entries => {
   entries.forEach(entry => {
     if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
   });
 }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
 targets.forEach(el => observer.observe(el));
})();
</script></body></html>`;
}

const price = (p) => (p == null ? '<span class="price unknown">Ask for price</span>' : `<span class="price">₹${p}</span>`);
const displayPrice = (i) => i.price_label ? `<span class="price">${esc(i.price_label)}</span>` : price(i.price);

export function menuList(items) {
  if (!items.length) return '<div class="menu-empty"><span>✳</span><h2>Menu coming soon.</h2><p>Call the restaurant to confirm today’s selection.</p></div>';
  const groups = Map.groupBy(items, (i) => i.category);
  return [...groups].map(([cat, list], index) => `<section class="menu-group reveal" data-menu-group="${esc(cat)}" style="--delay:${index * 35}ms"><div class="menu-group-head"><span class="section-index">${String(index + 1).padStart(2,'0')}</span><h2>${esc(cat)}</h2><span class="menu-rule"></span><span class="menu-count">${list.length.toString().padStart(2,'0')} ${list.length === 1 ? 'item' : 'items'}</span></div><div class="dish-grid menu-list-grid">${list.map((i, n) => `<article class="dish-card menu-item-row reveal" data-menu-card data-category="${esc(cat)}" style="--delay:${n * 20}ms"><div class="dish-copy"><div class="dish-title-row"><h3>${esc(i.name)}</h3>${displayPrice(i)}</div>${i.description ? `<p>${esc(i.description)}</p>` : ''}<div class="dish-card-foot"><span>ONEBITE · HUMNABAD</span><a href="/order" aria-label="Order ${esc(i.name)}">ORDER <b>↗</b></a></div></div></article>`).join('')}</div></section>`).join('');
}

export const home = (s, items) => `
<section class="hero">
  <div class="hero-image" role="img" aria-label="OneBite restaurant banner" data-hero-carousel data-hero-slides="${esc(JSON.stringify(Array.from({length:10}, (_,i) => s['hero_slide_' + (i + 1)]).filter(v => v && v !== 'NONE').slice(0,10).length ? Array.from({length:10}, (_,i) => s['hero_slide_' + (i + 1)]).filter(v => v && v !== 'NONE').slice(0,10) : [imageFor(s, 'image_home_hero', photo.hero)]))}" style="background-image:url('${imageFor(s, 'image_home_hero', photo.hero)}')"></div><div class="hero-shade"></div>
  <div class="hero-content"><p class="eyebrow"><span class="eyebrow-dot"></span> A little flavour, a lot of love · Humnabad</p><h1>Big cravings.<br><em>One Bite</em> at a time.</h1><p class="hero-description">Pizza nights, burger cravings, momos with friends. Your next comfort-food stop is right here.</p><div class="hero-actions"><a class="button button-primary" href="/menu">Explore the menu <span>↗</span></a><a class="button button-outline" href="/visit">Come find us</a></div><div class="hero-meta"><span><b>01</b> GOOD FOOD</span><i></i><span><b>02</b> GOOD MOOD</span><i></i><span><b>03</b> YOUR PEOPLE</span></div></div>
  <div class="hero-side-note">MADE FOR THE MOMENT <span>✳</span></div><div class="hero-scroll">SCROLL TO DISCOVER <span>↓</span></div>
</section>
<section class="intro-band reveal"><div class="intro-kicker">THE ONE BITE FEELING</div><p>For the <em>“let’s eat something good”</em><br>kind of days.</p><span class="intro-star">✳</span></section>
<section class="experience section-pad"><div class="section-heading reveal"><div><p class="eyebrow dark-eyebrow">CRAVING SOMETHING?</p><h2>Good things<br><em>on the table.</em></h2></div><a class="text-link" href="/menu">View menu <span>↗</span></a></div>
<div class="feature-grid">
<a class="feature-card feature-large reveal" href="/menu"><img src="${imageFor(s, 'image_home_pizza', photo.pizza)}" alt="Freshly baked pizza with colourful toppings" loading="lazy"><span class="feature-overlay"></span><span class="feature-tag">THE CROWD FAVOURITE</span><span class="feature-caption"><span><small>01 / CRISP · CHEESY · COMFORTING</small><strong>Pizza nights</strong></span><b>↗</b></span></a>
<a class="feature-card reveal" href="/menu"><img src="${imageFor(s, 'image_home_burger', photo.burger)}" alt="Juicy burger stacked with fresh ingredients" loading="lazy"><span class="feature-overlay"></span><span class="feature-caption"><span><small>02 / BIG FLAVOUR</small><strong>Burger cravings</strong></span><b>↗</b></span></a>
<a class="feature-card reveal" href="/menu"><img src="${imageFor(s, 'image_home_momos', photo.momos)}" alt="Steamed dumplings served ready to share" loading="lazy"><span class="feature-overlay"></span><span class="feature-caption"><span><small>03 / LITTLE BITES</small><strong>Momo moments</strong></span><b>↗</b></span></a>
</div><p class="image-note">Photos sourced from One Bite Humnabad’s public listing.</p></section>
<section class="brand-story section-pad">
  <div class="story-heading reveal"><p class="eyebrow dark-eyebrow">THE ONEBITE STORY</p><h2>Not just a meal.<br><em>A moment worth keeping.</em></h2><p>Every good food memory starts somewhere: a quick stop after a long day, a table full of friends, a shared pizza, or one more bite of something sweet.</p></div>
  <div class="story-columns">
    <article class="story-card story-card-main reveal"><span class="story-number">01 / THE CRAVING</span><h3>When “what should we eat?” becomes the best part of the day.</h3><p>Some days call for something cheesy. Some call for a burger, a plate of momos, or a cold drink with your favourite people. The OneBite menu brings those different cravings together, so everyone at the table has something to look forward to.</p><a href="/menu" class="text-link">Find your favourite <span>↗</span></a></article>
    <article class="story-card reveal"><span class="story-number">02 / THE COMPANY</span><h3>Better when it’s shared.</h3><p>A casual catch-up can turn into a long conversation. A snack can become a spread. A small celebration can become a story you tell again. Come with friends, family, or just your appetite—and make the moment your own.</p></article>
    <article class="story-card reveal"><span class="story-number">03 / THE LITTLE CELEBRATIONS</span><h3>Birthdays, reunions, and “just because”.</h3><p>Planning a birthday or party? Contact the team to ask about the available offers and arrangements. For quick questions, you can also reach OneBite on WhatsApp.</p><a href="${whatsappUrl}" class="button button-dark" target="_blank" rel="noopener noreferrer">Chat on WhatsApp <span>↗</span></a></article>
  </div>
</section>
<section class="story-quote-band"><span class="story-quote-mark">“</span><p>Come for the craving.<br><em>Leave with a little story of your own.</em></p><a href="/visit">Find OneBite in Humnabad ↗</a></section>
<section class="menu-teaser"><div class="menu-teaser-photo reveal"><img src="${imageFor(s, 'image_home_fries', photo.fries)}" alt="Golden crispy fries" loading="lazy"><span class="photo-stamp">GOOD<br>MOOD<br>FOOD ✳</span></div><div class="menu-teaser-copy reveal"><p class="eyebrow">MADE FOR YOUR CRAVINGS</p><h2>Your cravings<br>called. <em>We listened.</em></h2><p>From a quick bite to a catch-up that turns into dinner, find a little something for your kind of day.</p><div class="menu-preview-list">${items.slice(0, 4).map((i, n) => `<div><span>0${n + 1}</span><strong>${esc(i.name)}</strong><small>${esc(i.category)}</small></div>`).join('')}</div><a class="button button-dark" href="/menu">Take a look at the menu <span>↗</span></a><p class="image-note">Menu and availability may change.</p></div></section>
<section class="visit-strip reveal"><div class="visit-symbol">OB<span>✳</span></div><div><p class="eyebrow">YOUR TABLE IS WAITING</p><h2>Make a little room<br>for <em>something good.</em></h2><p>${esc(s.address)}</p></div><div class="visit-actions"><a class="button button-primary" href="/visit">Plan your visit <span>↗</span></a><a class="text-link" href="${esc(maps(s.address))}" rel="noopener">Get directions ↗</a></div></section>
<section class="reviews-section section-pad">
  <div class="section-heading reveal"><div><p class="eyebrow dark-eyebrow">THE ONE BITE EXPERIENCE</p><h2>Good food.<br><em>Good mood.</em></h2></div><p class="review-intro">Bring your appetite, pick a favourite, and make it a One Bite kind of day.</p></div>
  <div class="review-grid">
    <article class="review-card reveal"><div class="review-stars">✳ YOUR NEXT CRAVING</div><p class="review-quote">A little something delicious for your kind of day.</p><div class="review-by"><span class="review-avatar">01</span><span><strong>Explore the menu</strong><small>Find a new favourite</small></span></div></article>
    <article class="review-card reveal"><div class="review-stars">✳ GOOD TIMES AROUND THE TABLE</div><p class="review-quote">Quick bites, catch-ups, and food worth sharing.</p><div class="review-by"><span class="review-avatar">02</span><span><strong>Bring your people</strong><small>Make it a moment</small></span></div></article>
    <article class="review-card reveal"><div class="review-stars">✳ COME SAY HELLO</div><p class="review-quote">Your next food stop is waiting in Humnabad.</p><div class="review-by"><span class="review-avatar">03</span><span><strong>Find One Bite</strong><small>Plan your visit</small></span></div></article>
  </div>
</section>
<section class="listing-photos section-pad"><div class="section-heading reveal"><div><p class="eyebrow dark-eyebrow">A LOOK AT THE PLACE</p><h2>From the <em>listing.</em></h2></div><a class="text-link" href="/gallery">See photos <span>↗</span></a></div><div class="listing-photo-grid">
<a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer" class="listing-photo listing-photo-tall reveal"><img src="https://img02.restaurantguru.com/c52a-Restaurant-One-Bite-Humnabad-food.jpg" alt="Food photo shown on the One Bite Humnabad public listing" loading="lazy"><span>FOOD · SOURCE LISTING ↗</span></a>
<a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer" class="listing-photo reveal"><img src="https://img02.restaurantguru.com/c5db-Restaurant-One-Bite-Humnabad-prime-rib.jpg" alt="Dish photo shown on the One Bite Humnabad public listing" loading="lazy"><span>DISH PHOTO · SOURCE LISTING ↗</span></a>
<a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer" class="listing-photo reveal"><img src="https://img02.restaurantguru.com/c720-Restaurant-One-Bite-Humnabad-interior.jpg" alt="Interior photo shown on the One Bite Humnabad public listing" loading="lazy"><span>INTERIOR · SOURCE LISTING ↗</span></a>
</div><p class="reviews-source">Third-party listing photos, not supplied by the restaurant. Verify usage rights and replace with owner-approved originals before a commercial launch.</p></section>
<section class="visit-strip reveal"><div class="visit-symbol">OB<span>✳</span></div><div><p class="eyebrow">YOUR TABLE IS WAITING</p><h2>Make a little room<br>for <em>something good.</em></h2><p>${esc(s.address)}</p></div><div class="visit-actions"><a class="button button-primary" href="/order">Order food <span>↗</span></a><a class="text-link" href="${esc(maps(s.address))}" rel="noopener">Get directions ↗</a><a class="text-link" href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">WhatsApp ${whatsappLabel} ↗</a></div></section>`;
export const menu = (items, s = {}) => {
  const categories = ['All', ...new Set(items.map((i) => i.category))];
  return `<section class="menu-masthead">
    <div class="menu-masthead-copy"><p class="eyebrow"><span class="eyebrow-dot"></span> THE ONE BITE MENU / HUMNABAD</p><h1>Come for<br>one bite.<br><em>Stay for more.</em></h1><p class="menu-masthead-intro">Big flavours, comfort-food favourites, and little things worth sharing. Find your craving below.</p><div class="menu-masthead-meta"><span>FRESH CRAVINGS</span><i></i><span>GOOD COMPANY</span><i></i><span>ZERO FUSS</span></div></div>
    <div class="menu-masthead-visual"><img src="${imageFor(s, 'image_menu_hero', photo.pizza)}" alt="Pizza with fresh toppings"><div class="menu-image-sticker"><span>GOOD</span><strong>MOOD</strong><span>FOOD ✳</span></div><span class="menu-vertical-note">A LITTLE SOMETHING FOR EVERYONE</span></div>
    <span class="menu-big-number" aria-hidden="true">01</span>
  </section>
  <section class="menu-intro-bar"><span class="menu-intro-mark">OB.</span><p>Pick your mood.<br><em>We’ll handle the cravings.</em></p><span class="menu-intro-note">SCROLL FOR THE GOOD STUFF ↓</span></section>
  <section class="menu-workspace"><div class="menu-toolbar"><div><p class="eyebrow dark-eyebrow">BROWSE THE MENU</p><h2>What sounds <em>good?</em></h2></div><p class="menu-toolbar-note">Explore drinks, desserts, snacks, pizzas, burgers, and more.</p></div>
    <div class="menu-filters" role="group" aria-label="Filter menu by category">${categories.map((cat, i) => `<button type="button" class="menu-filter${i === 0 ? ' is-active' : ''}" data-menu-filter="${esc(cat)}" aria-pressed="${i === 0 ? 'true' : 'false'}"><span>${i === 0 ? '✳' : '↗'}</span>${esc(cat)}</button>`).join('')}</div>
    <div class="menu-results-count" aria-live="polite"><span>THE MENU</span><span data-menu-count>${items.length.toString().padStart(2,'0')} PICKS TO EXPLORE</span></div>
    <div class="menu-page-content">${menuList(items)}</div>
  </section>
  <section class="menu-bottom-cta"><div class="menu-bottom-art"><img src="${imageFor(s, 'image_menu_bottom', photo.fries)}" alt="Golden fries"><span>ONE MORE<br><em>BITE?</em></span></div><div class="menu-bottom-copy"><p class="eyebrow">CAN’T PICK A FAVOURITE?</p><h2>Let’s make<br>it <em>a good one.</em></h2><p>Ask the team what’s available today, then swing by for a bite.</p><a class="button button-primary" href="/order">Order food <span>↗</span></a></div></section>
  <p class="menu-disclaimer"><span>✳</span> Prices are in Indian rupees. “S / L” means Small / Large. Delivery charges are extra.</p>`;
};

export const gallery = (photos, s = {}) => `<section class="page-hero gallery-page-hero"><p class="eyebrow">A FEAST FOR THE EYES</p><h1>Little moments.<br><em>Big appetites.</em></h1><p>A little look at the One Bite Humnabad experience.</p></section><div class="gallery-note"><span>✳</span> A closer look at One Bite Humnabad, using photos from its public listing.</div><div class="editorial-gallery listing-gallery">
  <figure class="gallery-tile reveal tile-0"><a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer"><img src="${imageFor(s, 'image_gallery_food', photo.pizza)}" alt="Food photo on the One Bite Humnabad public listing" loading="lazy"><figcaption><span>01</span>Food photo · public listing ↗</figcaption></a></figure>
  <figure class="gallery-tile reveal tile-1"><a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer"><img src="${imageFor(s, 'image_gallery_dish', photo.chicken)}" alt="Dish photo on the One Bite Humnabad public listing" loading="lazy"><figcaption><span>02</span>Dish photo · public listing ↗</figcaption></a></figure>
  <figure class="gallery-tile reveal tile-2"><a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer"><img src="${imageFor(s, 'image_gallery_interior', photo.hero)}" alt="Interior photo on the One Bite Humnabad public listing" loading="lazy"><figcaption><span>03</span>Interior · public listing ↗</figcaption></a></figure>
  ${photos.map((p, i) => `<figure class="gallery-tile reveal tile-${i % 4}"><img src="${esc(p.url)}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure>`).join('')}
</div><p class="reviews-source">Source: <a href="https://restaurant-guru.in/One-Bite-Humnabad-Humnabad" target="_blank" rel="noopener noreferrer">Restaurant Guru listing ↗</a>. Photos are from the public listing.</p>`;

export const visit = (s) => `<section class="page-hero visit-page-hero"><p class="eyebrow">COME ON OVER</p><h1>Find your way<br><em>to OneBite.</em></h1><p>Good food, good company, and something for every craving.</p></section><section class="visit-layout"><div class="visit-card reveal"><span class="visit-card-icon">⌖</span><p class="eyebrow dark-eyebrow">DROP BY</p><h2>OneBite<br>Humnabad.</h2><p>${esc(s.address)}</p><a class="button button-dark" href="${esc(maps(s.address))}" rel="noopener">Open Google Maps <span>↗</span></a></div><div class="visit-details reveal"><div class="detail-row"><span>01 / HOURS</span><div><h3>When to visit</h3><p>${esc(s.hours)}</p></div></div><div class="detail-row"><span>02 / BIRTHDAYS & PARTIES</span><div><h3>Celebrate with OneBite</h3><p><a href="${tel(s.phone)}">${esc(s.phone)}</a></p><small>Call for birthday and party offers.</small></div></div><div class="detail-row"><span>03 / FRANCHISE</span><div><h3>Franchise enquiries</h3><p><a href="${tel(s.phone_alt)}">${esc(s.phone_alt)}</a><br><a href="mailto:info@onebite.co.in">info@onebite.co.in</a></p></div></div>${s.instagram ? `<div class="detail-row"><span>04 / SOCIAL</span><div><h3>Follow OneBite</h3><p><a href="${esc(s.instagram)}" rel="noopener">@onebitehumnabad ↗</a></p></div></div>` : ''}<div class="detail-row"><span>04 / WHATSAPP</span><div><h3>Quick question?</h3><p><a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer">WhatsApp ${whatsappLabel} ↗</a></p><small>Message the restaurant directly.</small></div></div><div class="detail-row"><span>GOOD TO KNOW</span><div><p>Delivery charges are extra.</p></div></div></div></section>`;

export const book = ({ values: v = {}, errors = [], min, max, times }) => `<h1>Request a table</h1>
<p class="lead">This is a request. Your table is booked only after the restaurant confirms by phone.</p>
${errors.length ? `<div class="errors" role="alert"><ul>${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
<form method="post" action="/book" class="form">
<label>Name<input name="name" required minlength="2" maxlength="60" autocomplete="name" value="${esc(v.name)}"></label>
<label>Mobile number<input name="phone" required type="tel" maxlength="16" autocomplete="tel" value="${esc(v.phone)}"></label>
<label>Date<input name="date" required type="date" min="${min}" max="${max}" value="${esc(v.date)}"></label>
<label>Time<select name="time" required><option value="">Choose a time</option>${times.map((t) => `<option${t === v.time ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
<label>Guests<input name="guests" required type="number" min="1" max="20" value="${esc(v.guests || 2)}"></label>
<label class="wide">Notes (optional)<textarea name="notes" maxlength="300" rows="3">${esc(v.notes)}</textarea></label>
<label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
<p class="wide"><small>Your name and number are used only to handle this request.</small></p>
<button class="btn">Send request</button></form>`;

export const thanks = (ref, s) => `<h1>Request received</h1><p class="lead">Reference <strong>${esc(ref)}</strong>. It is <strong>not confirmed yet</strong>.</p>
<p>To check on it, call <a href="${tel(s.phone)}">${esc(s.phone)}</a>.</p>`;

export const login = (error) => `<h1>Staff sign in</h1>${error ? `<p class="errors" role="alert">${esc(error)}</p>` : ''}
<form method="post" action="/admin/login" class="form"><label class="wide">Password<input type="password" name="password" required autocomplete="current-password"></label><button class="btn">Sign in</button></form>`;

const hidden = (csrf) => `<input type="hidden" name="csrf" value="${csrf}">`;
const adminNav = (csrf) => `<p class="actions"><a href="/admin">Bookings</a><a href="/admin/orders">Orders</a><a href="/admin/content">Content</a></p><form method="post" action="/admin/logout">${hidden(csrf)}<button class="btn ghost">Sign out</button></form>`;

export const bookings = (rows, csrf, filter) => `<h1>Bookings</h1>${adminNav(csrf)}
<p class="actions">${['upcoming', 'pending', 'all'].map((f) => `<a href="/admin?show=${f}"${f === filter ? ' aria-current="page"' : ''}>${f}</a>`).join('')}</p>
${rows.length ? rows.map((b) => `<article class="row"><h2>${esc(b.date)} ${esc(b.time)}, ${b.guests} guests</h2>
<p>${esc(b.name)}, <a href="${tel(b.phone)}">${esc(b.phone)}</a> · ${esc(b.ref)} · <span class="status ${b.status}">${b.status}</span></p>${b.notes ? `<p>${esc(b.notes)}</p>` : ''}
<form method="post" action="/admin/bookings/${b.id}" class="actions">${hidden(csrf)}${['confirmed', 'declined', 'cancelled'].filter((x) => x !== b.status).map((x) =>
  `<button class="btn small" name="status" value="${x}">${{ confirmed: 'Confirm', declined: 'Decline', cancelled: 'Cancel' }[x]}</button>`).join('')}</form></article>`).join('') : '<p>No bookings here.</p>'}`;

const itemForm = (i, csrf) => `<form method="post" action="/admin/menu" class="form row">${hidden(csrf)}<input type="hidden" name="id" value="${i.id ?? ''}">
<label>Category<input name="category" required maxlength="40" value="${esc(i.category)}"></label>
<label>Name<input name="name" required maxlength="80" value="${esc(i.name)}"></label>
<label>Price ₹ (blank if using price label)<input name="price" type="number" min="0" max="100000" value="${i.price ?? ''}"></label>
<label class="wide">Price label (e.g. S ₹85 / L ₹150, MRP, or Price to confirm)<input name="price_label" maxlength="120" value="${esc(i.price_label || '')}"></label>
<label>Description<input name="description" maxlength="200" value="${esc(i.description)}"></label><label class="wide">Dish image URL<input name="image_url" maxlength="500" value="${esc(i.image_url || '')}" placeholder="https:// or /photos/name.jpg; NONE hides image"></label>
<label class="check"><input type="checkbox" name="available"${i.available === 0 ? '' : ' checked'}> Show on site</label>
<p class="actions"><button class="btn small">${i.id ? 'Save' : 'Add dish'}</button>${i.id ? '<button class="btn small ghost" name="delete" value="1" formnovalidate>Delete</button>' : ''}</p></form>`;

export const content = ({ s, items, photos, csrf, error }) => `<h1>Content</h1>${adminNav(csrf)}${error ? `<p class="errors" role="alert">${esc(error)}</p>` : ''}
<h2>Restaurant details</h2><form method="post" action="/admin/settings" class="form">${hidden(csrf)}
${[['address', 'Address'], ['phone', 'Phone'], ['phone_alt', 'Second phone'], ['hours', 'Hours text (booking slots stay 11:00 to 21:30)'], ['instagram', 'Instagram URL (https)'], ['notice', 'Notice banner'], ...Array.from({length:10}, (_,i) => ['hero_slide_' + (i + 1), 'Homepage banner slide ' + (i + 1) + ' image URL (leave blank to skip)']), ['image_home_hero', 'Homepage fallback hero image URL'], ['image_home_pizza', 'Homepage pizza frame URL'], ['image_home_burger', 'Homepage burger frame URL'], ['image_home_momos', 'Homepage momos frame URL'], ['image_home_fries', 'Homepage lower food frame URL'], ['image_menu_hero', 'Menu hero image URL'], ['image_menu_bottom', 'Menu bottom image URL'], ['image_order_hero', 'Order page hero image URL'], ['image_gallery_food', 'Gallery food frame URL'], ['image_gallery_dish', 'Gallery dish frame URL'], ['image_gallery_interior', 'Gallery interior frame URL']]
  .map(([k, l]) => `<label class="wide">${l}<input name="${k}" maxlength="200" value="${esc(s[k])}"></label>`).join('')}<button class="btn">Save details</button></form>
<h2>Menu</h2>${items.map((i) => itemForm(i, csrf)).join('')}<h3>New dish</h3>${itemForm({}, csrf)}
<h2>Gallery</h2><p>Use only photos you have permission to publish.</p>
${photos.map((p) => `<form method="post" action="/admin/gallery" class="actions">${hidden(csrf)}<input type="hidden" name="id" value="${p.id}"><span>${esc(p.caption)}</span><button class="btn small ghost" name="delete" value="1">Remove</button></form>`).join('')}
<form method="post" action="/admin/gallery" class="form">${hidden(csrf)}<label class="wide">Image address (https:// or /photos/file.jpg)<input name="url" required maxlength="500"></label><label class="wide">Caption<input name="caption" required maxlength="100"></label><button class="btn">Add photo</button></form>`;
