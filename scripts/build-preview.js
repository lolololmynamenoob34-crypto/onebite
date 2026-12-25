import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import * as view from '../views.js';
import * as orderView from '../order-views.js';
import { menuItems } from '../menu-data.js';

const root = process.cwd();
const out = resolve(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const settings = {
  address: 'OneBite, Gada Complex, Opp. IB, Humnabad (Taluka), Bidar District, Karnataka',
  phone: '+91-8497022031',
  phone_alt: '8800893218',
  franchise_email: 'info@onebite.co.in',
  hours: '11:00 AM to 10:00 PM, every day',
  instagram: 'https://www.instagram.com/onebitehumnabad/',
  notice: ''
};
const items = menuItems;
const pages = [
  ['index.html', 'Home', '/', view.home(settings, items)],
  ['menu.html', 'Menu', '/menu', view.menu(items, settings)],
  ['gallery.html', 'Gallery', '/gallery', view.gallery([], settings)],
  ['visit.html', 'Visit', '/visit', view.visit(settings)],
  ['order.html', 'Order food', '/order', `<div class="preview-order-note"><strong>Preview only:</strong> order submission is disabled on this static demo. Run the Node.js server with an admin password to receive real order requests.</div>${orderView.order({ s: settings }).replace('<form method="post" action="/order" class="form order-form">','<form class="form order-form" onsubmit="return false">').replace('<button class="button button-primary order-submit" type="submit">Send my order request <span>↗</span></button>','<button class="button button-primary order-submit" type="button" disabled>Ordering is disabled in preview</button>')}`],
  ['book.html', 'Table request', '/book', `<h1>Request a table</h1>
<p class="lead">This Cloudflare Pages preview is a visual demo only. Online table requests are not enabled here, and no booking has been submitted.</p>
<section class="cards"><article><h2>Call the restaurant</h2><p>For birthday and party offers, call the restaurant. Delivery charges are extra.</p><p><strong>Birthdays & parties: ${view.esc(settings.phone)}</strong><br><strong>Franchise enquiries: ${view.esc(settings.phone_alt)}</strong><br><a href="mailto:info@onebite.co.in">info@onebite.co.in</a></p><p>Delivery charges are extra.</p></article>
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
