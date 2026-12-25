import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as view from '../views.js';
import * as orderView from '../order-views.js';

const root = process.cwd();
const out = resolve(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const settings = {
  address: 'Gada Complex, opposite IB, Humnabad, Karnataka, India',
  phone: '097411 68873',
  phone_alt: '084970 22031',
  hours: '11:00 AM to 10:00 PM, every day',
  instagram: 'https://www.instagram.com/onebitehumnabad/',
  notice: 'Unofficial website preview — restaurant details and contact numbers need owner confirmation.'
};
const items = [
  { id: 1, category: 'Pizza', name: 'Pizza selection', description: 'Ask about the veg pizza options and today’s toppings.', price: null, available: 1 },
  { id: 2, category: 'Burgers', name: 'Burger selection', description: 'A quick, satisfying bite. Ask about available varieties.', price: null, available: 1 },
  { id: 3, category: 'Momos', name: 'Veg momos', description: 'A customer-mentioned favourite. Ask about fillings and availability.', price: null, available: 1 },
  { id: 4, category: 'Chicken', name: 'Chicken selection', description: 'Ask the restaurant which chicken dishes are available today.', price: null, available: 1 },
  { id: 5, category: 'Drinks', name: 'Coffee & drinks', description: 'Coffee is mentioned in public listings. Ask about the current drinks menu.', price: null, available: 1 }
];
const pages = [
  ['index.html', 'Home', '/', view.home(settings, items)],
  ['menu.html', 'Menu', '/menu', view.menu(items)],
  ['gallery.html', 'Gallery', '/gallery', view.gallery([])],
  ['visit.html', 'Visit', '/visit', view.visit(settings)],
  ['order.html', 'Order food', '/order', `<div class="preview-order-note"><strong>Preview only:</strong> order submission is disabled on this static demo. Run the Node.js server with an admin password to receive real order requests.</div>${orderView.order().replace('<form method="post" action="/order" class="form order-form">','<form class="form order-form" onsubmit="return false">').replace('<button class="button button-primary order-submit" type="submit">Send my order request <span>↗</span></button>','<button class="button button-primary order-submit" type="button" disabled>Ordering is disabled in preview</button>')}</section>`],
  ['book.html', 'Table request', '/book', `<h1>Request a table</h1>
<p class="lead">This Cloudflare Pages preview is a visual demo only. Online table requests are not enabled here, and no booking has been submitted.</p>
<section class="cards"><article><h2>Call the restaurant</h2><p>Public listings show two different phone numbers. Please confirm the correct number before launch.</p><p><strong>${view.esc(settings.phone)}</strong><br><strong>${view.esc(settings.phone_alt)}</strong></p></article>
<article><h2>Visit</h2><p>${view.esc(settings.address)}</p><a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('One Bite ' + settings.address)}" rel="noopener">Get directions</a></article></section>
<p><a href="/visit">See visit details</a></p>`]
];
for (const [file, title, path, body] of pages) {
  const html = view.layout({ title, path, body, s: settings, preview: true });
  await writeFile(resolve(out, file), html, 'utf8');
}
await cp(resolve(root, 'styles.css'), resolve(out, 'styles.css'));
await cp(resolve(root, 'menu.css'), resolve(out, 'menu.css'));
await writeFile(resolve(out, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: same-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cache-Control: public, max-age=300
/styles.css
  Cache-Control: public, max-age=3600
`, 'utf8');
await writeFile(resolve(out, '404.html'), view.layout({
  title: 'Page not found',
  body: '<h1>Page not found</h1><p><a class="btn" href="/">Back to home</a></p>',
  path: '',
  s: settings,
  preview: true
}), 'utf8');
console.log('Cloudflare Pages preview built in dist/. Static preview only; order submission, bookings, and /admin require the Node.js backend.');
