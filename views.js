export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tel = (p) => 'tel:+91' + p.replace(/\D/g, '').replace(/^0/, '');
const maps = (a) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('One Bite ' + a);

export function layout({ title, path = '', body, s, preview, admin = false }) {
  const nav = [['/', 'Home'], ['/menu', 'Menu'], ['/gallery', 'Gallery'], ['/visit', 'Visit']]
    .map(([h, t]) => `<a href="${h}"${h === path ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | One Bite Humnabad</title>
<meta name="description" content="One Bite, Humnabad: menu, directions and table requests.">
${preview || admin ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="stylesheet" href="/styles.css"></head><body>
<a class="skip" href="#main">Skip to content</a>
${preview ? '<p class="preview">Unofficial preview. Details are not yet confirmed by the restaurant.</p>' : ''}
<header><a class="logo" href="/">One<span>Bite</span></a><nav aria-label="Main">${nav}<a class="btn" href="/book">Book a table</a></nav></header>
${s.notice ? `<p class="notice">${esc(s.notice)}</p>` : ''}
<main id="main">${body}</main>
<footer><p><strong>One Bite</strong>, ${esc(s.address)}</p><p>${esc(s.hours)}</p><p><a href="${tel(s.phone)}">${esc(s.phone)}</a></p></footer>
</body></html>`;
}

const price = (p) => (p == null ? '<span class="price unknown">Price on request</span>' : `<span class="price">₹${p}</span>`);

export function menuList(items) {
  if (!items.length) return '<p>The menu is being updated. Please call us.</p>';
  const groups = Map.groupBy(items, (i) => i.category);
  return [...groups].map(([cat, list]) => `<section class="group"><h2>${esc(cat)}</h2><ul class="dishes">${list.map((i) =>
    `<li><div><h3>${esc(i.name)}</h3>${i.description ? `<p>${esc(i.description)}</p>` : ''}</div>${price(i.price)}</li>`).join('')}</ul></section>`).join('');
}

export const home = (s, items) => `
<section class="hero"><p class="eyebrow">Humnabad, Karnataka</p><h1>Good food,<br>one bite at a time.</h1>
<p>Pizza, burgers, momos and more at Gada Complex, opposite the IB.</p>
<p class="actions"><a class="btn" href="/book">Request a table</a><a class="btn ghost" href="/menu">See the menu</a></p></section>
<section class="cards">
<article><h2>Open daily</h2><p>${esc(s.hours)}</p></article>
<article><h2>Find us</h2><p>${esc(s.address)}</p><a href="${esc(maps(s.address))}" rel="noopener">Get directions</a></article>
<article><h2>Call</h2><p><a href="${tel(s.phone)}">${esc(s.phone)}</a></p><p>Delivery and takeaway listed. Call to check.</p></article></section>
<h2 class="title">On the menu</h2><ul class="chips">${items.map((i) => `<li>${esc(i.name)}</li>`).join('')}</ul>`;

export const menu = (items) => `<h1>Menu</h1><p class="lead">A partial list. Please confirm dishes and prices with the restaurant.</p>${menuList(items)}`;

export const gallery = (photos) => `<h1>Gallery</h1>${photos.length
  ? `<div class="grid">${photos.map((p) => `<figure><img src="${esc(p.url)}" alt="${esc(p.caption)}" loading="lazy"><figcaption>${esc(p.caption)}</figcaption></figure>`).join('')}</div>`
  : `<p class="lead">Real photos are coming soon. These spaces are placeholders.</p><div class="grid">${['Food', 'Dining area', 'Storefront'].map((t) => `<div class="placeholder">${t} photo<br><small>placeholder</small></div>`).join('')}</div>`}`;

export const visit = (s) => `<h1>Visit</h1><dl class="facts">
<dt>Address</dt><dd>${esc(s.address)}<br><a href="${esc(maps(s.address))}" rel="noopener">Open in Google Maps</a></dd>
<dt>Hours</dt><dd>${esc(s.hours)}</dd>
<dt>Phone</dt><dd><a href="${tel(s.phone)}">${esc(s.phone)}</a>${s.phone_alt ? `<br><a href="${tel(s.phone_alt)}">${esc(s.phone_alt)}</a> (also listed)` : ''}</dd>
${s.instagram ? `<dt>Instagram</dt><dd><a href="${esc(s.instagram)}" rel="noopener">@onebitehumnabad</a></dd>` : ''}</dl>`;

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
const adminNav = (csrf) => `<p class="actions"><a href="/admin">Bookings</a><a href="/admin/content">Content</a></p><form method="post" action="/admin/logout">${hidden(csrf)}<button class="btn ghost">Sign out</button></form>`;

export const bookings = (rows, csrf, filter) => `<h1>Bookings</h1>${adminNav(csrf)}
<p class="actions">${['upcoming', 'pending', 'all'].map((f) => `<a href="/admin?show=${f}"${f === filter ? ' aria-current="page"' : ''}>${f}</a>`).join('')}</p>
${rows.length ? rows.map((b) => `<article class="row"><h2>${esc(b.date)} ${esc(b.time)}, ${b.guests} guests</h2>
<p>${esc(b.name)}, <a href="${tel(b.phone)}">${esc(b.phone)}</a> · ${esc(b.ref)} · <span class="status ${b.status}">${b.status}</span></p>${b.notes ? `<p>${esc(b.notes)}</p>` : ''}
<form method="post" action="/admin/bookings/${b.id}" class="actions">${hidden(csrf)}${['confirmed', 'declined', 'cancelled'].filter((x) => x !== b.status).map((x) =>
  `<button class="btn small" name="status" value="${x}">${{ confirmed: 'Confirm', declined: 'Decline', cancelled: 'Cancel' }[x]}</button>`).join('')}</form></article>`).join('') : '<p>No bookings here.</p>'}`;

const itemForm = (i, csrf) => `<form method="post" action="/admin/menu" class="form row">${hidden(csrf)}<input type="hidden" name="id" value="${i.id ?? ''}">
<label>Category<input name="category" required maxlength="40" value="${esc(i.category)}"></label>
<label>Name<input name="name" required maxlength="80" value="${esc(i.name)}"></label>
<label>Price ₹ (blank if unknown)<input name="price" type="number" min="0" max="100000" value="${i.price ?? ''}"></label>
<label>Description<input name="description" maxlength="200" value="${esc(i.description)}"></label>
<label class="check"><input type="checkbox" name="available"${i.available === 0 ? '' : ' checked'}> Show on site</label>
<p class="actions"><button class="btn small">${i.id ? 'Save' : 'Add dish'}</button>${i.id ? '<button class="btn small ghost" name="delete" value="1" formnovalidate>Delete</button>' : ''}</p></form>`;

export const content = ({ s, items, photos, csrf, error }) => `<h1>Content</h1>${adminNav(csrf)}${error ? `<p class="errors" role="alert">${esc(error)}</p>` : ''}
<h2>Restaurant details</h2><form method="post" action="/admin/settings" class="form">${hidden(csrf)}
${[['address', 'Address'], ['phone', 'Phone'], ['phone_alt', 'Second phone'], ['hours', 'Hours text (booking slots stay 11:00 to 21:30)'], ['instagram', 'Instagram URL (https)'], ['notice', 'Notice banner']]
  .map(([k, l]) => `<label class="wide">${l}<input name="${k}" maxlength="200" value="${esc(s[k])}"></label>`).join('')}<button class="btn">Save details</button></form>
<h2>Menu</h2>${items.map((i) => itemForm(i, csrf)).join('')}<h3>New dish</h3>${itemForm({}, csrf)}
<h2>Gallery</h2><p>Use only photos you have permission to publish.</p>
${photos.map((p) => `<form method="post" action="/admin/gallery" class="actions">${hidden(csrf)}<input type="hidden" name="id" value="${p.id}"><span>${esc(p.caption)}</span><button class="btn small ghost" name="delete" value="1">Remove</button></form>`).join('')}
<form method="post" action="/admin/gallery" class="form">${hidden(csrf)}<label class="wide">Image address (https:// or /photos/file.jpg)<input name="url" required maxlength="500"></label><label class="wide">Caption<input name="caption" required maxlength="100"></label><button class="btn">Add photo</button></form>`;
