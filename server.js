import { createServer } from 'node:http';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { openDb } from './db.js';
import * as view from './views.js';
import * as orderView from './order-views.js';

const TIMES = [];
for (let m = 11 * 60; m <= 21 * 60 + 30; m += 30) TIMES.push(`${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);

// Restaurant local time, independent of the server's time zone.
function nowIndia(offsetDays = 0) {
  const d = new Date(Date.now() + 5.5 * 3600e3 + offsetDays * 86400e3).toISOString();
  return { date: d.slice(0, 10), time: d.slice(11, 16) };
}

const clean = (v) => String(v ?? '').trim().replace(/\s+/g, ' ');
const sha = (v) => createHash('sha256').update(v).digest('hex');

export function validateBooking(f) {
  const v = { name: clean(f.name), phone: clean(f.phone), date: clean(f.date), time: clean(f.time), guests: clean(f.guests), notes: clean(f.notes) };
  const errors = [];
  if (v.name.length < 2 || v.name.length > 60) errors.push('Enter your name (2 to 60 characters).');
  const digits = v.phone.replace(/[\s()-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) errors.push('Enter a valid 10-digit Indian mobile number.');
  const today = nowIndia(), last = nowIndia(30).date;
  const real = /^\d{4}-\d{2}-\d{2}$/.test(v.date) && !Number.isNaN(Date.parse(v.date)) && new Date(v.date).toISOString().startsWith(v.date);
  if (!real || v.date < today.date || v.date > last) errors.push('Choose a date within the next 30 days.');
  if (!TIMES.includes(v.time)) errors.push('Choose a time between 11:00 and 21:30.');
  else if (v.date === today.date && v.time <= today.time) errors.push('That time has already passed today.');
  if (!/^\d{1,2}$/.test(v.guests) || +v.guests < 1 || +v.guests > 20) errors.push('Guests must be 1 to 20. For larger groups, please call.');
  if (v.notes.length > 300) errors.push('Keep notes under 300 characters.');
  return { errors, values: v, phone: digits };
}

export function createApp({ dbPath = 'data/onebite.db', adminPassword = '', preview = true, secureCookies = false, trustProxy = false } = {}) {
  const db = openDb(dbPath);
  const salt = randomBytes(16);
  const adminHash = adminPassword.length >= 12 ? scryptSync(adminPassword, salt, 32) : null;
  const hits = new Map();
  const limited = (key, max, windowMs) => {
    const now = Date.now();
    if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    let h = hits.get(key);
    if (!h || h.reset < now) hits.set(key, (h = { n: 0, reset: now + windowMs }));
    return ++h.n > max;
  };
  const settings = () => Object.fromEntries(db.prepare('SELECT key,value FROM settings').all().map((r) => [r.key, r.value]));
  const items = (all) => db.prepare(`SELECT * FROM menu_items ${all ? '' : 'WHERE available=1'} ORDER BY category,id`).all();
  const photos = () => db.prepare('SELECT * FROM gallery ORDER BY id').all();

  const headers = {
    'Content-Security-Policy': "default-src 'none'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; img-src 'self' https:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
  };
  const send = (res, status, body, type = 'text/html; charset=utf-8', extra = {}) => {
    res.writeHead(status, { ...headers, 'Content-Type': type, ...extra });
    res.end(body);
  };
  const redirect = (res, to, extra = {}) => { res.writeHead(303, { ...headers, Location: to, ...extra }); res.end(); };
  const page = (res, title, body, { status = 200, path = '', admin = false } = {}) =>
    send(res, status, view.layout({ title, body, path, admin, preview, s: settings() }), undefined, admin ? { 'Cache-Control': 'no-store' } : {});

  async function form(req) {
    let size = 0; const chunks = [];
    for await (const c of req) {
      if ((size += c.length) > 10_000) throw Object.assign(new Error('Too large'), { status: 413 });
      chunks.push(c);
    }
    return Object.fromEntries(new URLSearchParams(Buffer.concat(chunks).toString()));
  }

  const cookie = (value, age) => `sid=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secureCookies ? '; Secure' : ''}`;
  const session = (req) => {
    const token = /(?:^|;\s*)sid=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
    return token && db.prepare('SELECT * FROM sessions WHERE token_hash=? AND expires>?').get(sha(token), Date.now());
  };
  const contentPage = (res, s, error) => page(res, 'Content', view.content({ s: settings(), items: items(true), photos: photos(), csrf: s.csrf, error }), { admin: true, status: error ? 400 : 200 });

  async function route(req, res) {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname, m = req.method === 'HEAD' ? 'GET' : req.method;
    const ip = (trustProxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress;

    if (m === 'POST') {
      // Reject cross-site form posts.
      const origin = req.headers.origin;
      if (req.headers['sec-fetch-site'] === 'cross-site' || (origin && origin !== 'null' && URL.parse(origin)?.host !== req.headers.host))
        return send(res, 403, 'Forbidden', 'text/plain');
    }

    if (m === 'GET') {
      if (p === '/') return page(res, 'Home', view.home(settings(), items()), { path: p });
      if (p === '/menu') return page(res, 'Menu', view.menu(items(), settings()), { path: p });
      if (p === '/gallery') return page(res, 'Gallery', view.gallery(photos(), settings()), { path: p });
      if (p === '/visit') return page(res, 'Visit', view.visit(settings()), { path: p });
      if (p === '/order') return page(res, 'Order food', orderView.order(), { path: p });
      if (p === '/order/thanks') return page(res, 'Order request received', orderView.orderThanks(/^OB-O[A-F0-9]{8}$/.exec(url.searchParams.get('ref'))?.[0] ?? 'OB-ORDER', settings()), { path: '/order' });
      if (p === '/healthz') return send(res, 200, 'ok', 'text/plain');
      if (p === '/styles.css') return send(res, 200, await readFile(join(import.meta.dirname, 'styles.css')), 'text/css; charset=utf-8');
      if (p === '/menu.css') return send(res, 200, await readFile(join(import.meta.dirname, 'menu.css')), 'text/css; charset=utf-8');
      const photo = /^\/photos\/([\w-]+\.(jpg|jpeg|png|webp))$/.exec(p);
      if (photo) {
        const data = await readFile(join(import.meta.dirname, 'public/photos', photo[1])).catch(() => null);
        if (data) return send(res, 200, data, `image/${photo[2] === 'jpg' ? 'jpeg' : photo[2]}`);
      }
      if (p === '/book/thanks') return page(res, 'Request received', view.thanks(/^OB-[A-F0-9]{8}$/.exec(url.searchParams.get('ref'))?.[0] ?? '', settings()));
    }

    const orderPage = (status, data = {}) => page(res, 'Order food', orderView.order({ ...data, s: settings() }), { status, path: '/order' });
    if (p === '/order' && m === 'POST') {
      const f = await form(req);
      if (f.website) return redirect(res, '/order/thanks?ref=OB-ORDER');
      const values = { name: clean(f.name), phone: clean(f.phone), order: String(f.order ?? '').trim(), notes: String(f.notes ?? '').trim() };
      const errors = [];
      if (values.name.length < 2 || values.name.length > 60) errors.push('Enter your name (2 to 60 characters).');
      const digits = values.phone.replace(/[\s()-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, '');
      if (!/^[6-9]\d{9}$/.test(digits)) errors.push('Enter a valid 10-digit Indian mobile number.');
      if (values.order.length < 2 || values.order.length > 1200) errors.push('Please describe the items and quantities you want (up to 1,200 characters).');
      if (values.notes.length > 500) errors.push('Keep your message under 500 characters.');
      if (limited(`order:${ip}`, 8, 3600e3)) errors.push('Too many requests. Please try again later or call the restaurant.');
      if (errors.length) return orderPage(400, { values, errors });
      const ref = 'OB-O' + randomBytes(4).toString('hex').toUpperCase();
      db.prepare('INSERT INTO orders (ref,name,phone,order_text,notes) VALUES (?,?,?,?,?)').run(ref, values.name, digits, values.order, values.notes);
      return redirect(res, `/order/thanks?ref=${ref}`);
    }

    const bookPage = (status, data = {}) => page(res, 'Book a table', view.book({ ...data, min: nowIndia().date, max: nowIndia(30).date, times: TIMES }), { status, path: '/book' });
    if (p === '/book') {
      if (m === 'GET') return bookPage(200);
      if (m === 'POST') {
        const f = await form(req);
        if (f.website) return redirect(res, '/book/thanks'); // honeypot
        const { errors, values, phone } = validateBooking(f);
        if (limited(`book:${ip}`, 8, 3600e3)) return bookPage(429, { values, errors: ['Too many requests. Please call us instead.'] });
        if (errors.length) return bookPage(400, { values, errors });
        const ref = 'OB-' + randomBytes(4).toString('hex').toUpperCase();
        try {
          db.prepare('INSERT INTO bookings (ref,name,phone,date,time,guests,notes) VALUES (?,?,?,?,?,?,?)')
            .run(ref, values.name, phone, values.date, values.time, +values.guests, values.notes);
        } catch (e) {
          if (!/UNIQUE/.test(e.message)) throw e;
          return bookPage(409, { values, errors: ['There is already a request for this number at that time.'] });
        }
        return redirect(res, `/book/thanks?ref=${ref}`);
      }
    }

    if (p === '/admin' || p.startsWith('/admin/')) {
      if (!adminHash) return page(res, 'Admin disabled', '<h1>Admin is not set up</h1><p>Set ADMIN_PASSWORD (12+ characters) and restart.</p>', { status: 503, admin: true });
      if (p === '/admin/login') {
        if (m === 'GET') return page(res, 'Sign in', view.login(), { admin: true });
        if (limited(`login:${ip}`, 5, 15 * 60e3)) return page(res, 'Sign in', view.login('Too many attempts. Try again in 15 minutes.'), { status: 429, admin: true });
        const f = await form(req);
        if (!timingSafeEqual(scryptSync(f.password ?? '', salt, 32), adminHash)) return page(res, 'Sign in', view.login('Wrong password.'), { status: 401, admin: true });
        const token = randomBytes(32).toString('base64url');
        db.prepare('DELETE FROM sessions WHERE expires<?').run(Date.now());
        db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(sha(token), randomBytes(16).toString('hex'), Date.now() + 8 * 3600e3);
        return redirect(res, '/admin', { 'Set-Cookie': cookie(token, 8 * 3600) });
      }
      const s = session(req);
      if (!s) return m === 'GET' ? redirect(res, '/admin/login') : send(res, 401, 'Sign in required', 'text/plain');

      if (m === 'GET' && p === '/admin') {
        const show = ['pending', 'all'].includes(url.searchParams.get('show')) ? url.searchParams.get('show') : 'upcoming';
        const where = { upcoming: 'WHERE date>=?', pending: "WHERE status='pending' AND date>=?", all: 'WHERE date>=?' }[show];
        const rows = db.prepare(`SELECT * FROM bookings ${where} ORDER BY date,time LIMIT 500`).all(show === 'all' ? '' : nowIndia().date);
        return page(res, 'Bookings', view.bookings(rows, s.csrf, show), { admin: true });
      }
      if (m === 'GET' && p === '/admin/orders') {
        const show = ['pending','accepted','preparing','ready','completed','declined','all'].includes(url.searchParams.get('show')) ? url.searchParams.get('show') : 'pending';
        const rows = show === 'all'
          ? db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 500').all()
          : db.prepare('SELECT * FROM orders WHERE status=? ORDER BY created_at DESC LIMIT 500').all(show);
        return page(res, 'Order requests', orderView.orders(rows, s.csrf, show), { admin: true });
      }
      if (m === 'GET' && p === '/admin/content') return contentPage(res, s);
      if (m !== 'POST') return page(res, 'Not found', '<h1>Page not found</h1>', { status: 404 });

      const f = await form(req);
      if (f.csrf !== s.csrf) return send(res, 403, 'Invalid form token', 'text/plain');

      if (p === '/admin/logout') {
        db.prepare('DELETE FROM sessions WHERE token_hash=?').run(s.token_hash);
        return redirect(res, '/admin/login', { 'Set-Cookie': cookie('', 0) });
      }
      const orderMatch = new RegExp('^/admin/orders/(\\d+)$').exec(p);
      if (orderMatch) {
        if (!['pending','accepted','preparing','ready','completed','declined'].includes(f.status)) return send(res, 400, 'Bad order status', 'text/plain');
        db.prepare('UPDATE orders SET status=? WHERE id=?').run(f.status, +orderMatch[1]);
        return redirect(res, '/admin/orders');
      }
      const booking = /^\/admin\/bookings\/(\d+)$/.exec(p);
      if (booking) {
        if (!['confirmed', 'declined', 'cancelled'].includes(f.status)) return send(res, 400, 'Bad status', 'text/plain');
        try { db.prepare('UPDATE bookings SET status=? WHERE id=?').run(f.status, +booking[1]); }
        catch (e) {
          if (!/UNIQUE/.test(e.message)) throw e;
          return send(res, 409, 'This customer already has another active booking at that time.', 'text/plain');
        }
        return redirect(res, '/admin');
      }
      if (p === '/admin/settings') {
        if (clean(f.instagram) && !/^https:\/\//.test(clean(f.instagram))) return contentPage(res, s, 'Instagram URL must start with https://');
        if (!clean(f.address) || !clean(f.phone) || !clean(f.hours)) return contentPage(res, s, 'Address, phone and hours are required.');
        const update = db.prepare('UPDATE settings SET value=? WHERE key=?');
        for (const k of ['address', 'phone', 'phone_alt', 'hours', 'instagram', 'notice', ...Array.from({ length: 10 }, (_, i) => 'hero_slide_' + (i + 1)), 'image_home_hero', 'image_home_pizza', 'image_home_burger', 'image_home_momos', 'image_home_fries', 'image_gallery_food', 'image_gallery_dish', 'image_gallery_interior', 'image_menu_hero', 'image_menu_bottom', 'image_order_hero']) { const value = clean(f[k]).slice(0, 500); if ((k.startsWith('image_') || k.startsWith('hero_slide_')) && value && value !== 'NONE' && !/^(https:\/\/\S+|\/photos\/[\w-]+\.(jpg|jpeg|png|webp))$/.test(value)) return contentPage(res, s, 'Image URLs must be HTTPS or a local /photos/ image path; use NONE to hide a frame.'); update.run(value, k); }
        return redirect(res, '/admin/content');
      }
      if (p === '/admin/menu') {
        if (f.delete) db.prepare('DELETE FROM menu_items WHERE id=?').run(+f.id);
        else {
          const category = clean(f.category).slice(0, 40), name = clean(f.name).slice(0, 80), price = clean(f.price);
          if (!category || !name || (price && !(/^\d+$/.test(price) && +price <= 100000))) return contentPage(res, s, 'Check the category, name and price.');
          const imageUrl = clean(f.image_url).slice(0, 500);
          if (imageUrl && imageUrl !== 'NONE' && !/^(https:\/\/\S+|\/photos\/[\w-]+\.(jpg|jpeg|png|webp))$/.test(imageUrl)) return contentPage(res, s, 'Dish image must be an HTTPS URL or a local /photos/ image path.');
          const priceLabel = clean(f.price_label).slice(0, 120);
          const row = [category, name, clean(f.description).slice(0, 200), price ? +price : null, f.available ? 1 : 0, imageUrl, priceLabel];
          if (f.id) db.prepare('UPDATE menu_items SET category=?,name=?,description=?,price=?,available=?,image_url=?,price_label=? WHERE id=?').run(...row, +f.id);
          else db.prepare('INSERT INTO menu_items (category,name,description,price,available,image_url,price_label) VALUES (?,?,?,?,?,?,?)').run(...row);
        }
        return redirect(res, '/admin/content');
      }
      if (p === '/admin/gallery') {
        if (f.delete) db.prepare('DELETE FROM gallery WHERE id=?').run(+f.id);
        else {
          const src = clean(f.url), caption = clean(f.caption).slice(0, 100);
          if (!caption || !/^(https:\/\/\S+|\/photos\/[\w-]+\.(jpg|jpeg|png|webp))$/.test(src)) return contentPage(res, s, 'Use an https:// image address or /photos/name.jpg, with a caption.');
          db.prepare('INSERT INTO gallery (url,caption) VALUES (?,?)').run(src, caption);
        }
        return redirect(res, '/admin/content');
      }
    }
    return page(res, 'Not found', '<h1>Page not found</h1><p><a href="/">Back home</a></p>', { status: 404 });
  }

  const server = createServer((req, res) => route(req, res).catch((e) => {
    if (!e.status) console.error(e.message);
    if (!res.headersSent) send(res, e.status ?? 500, e.status ? e.message : 'Something went wrong', 'text/plain');
  }));
  server.on('close', () => db.close());
  return server;
}

if (process.argv[1] === import.meta.filename) {
  const e = process.env, port = Number(e.PORT) || 3000;
  if ((e.ADMIN_PASSWORD ?? '').length < 12) console.warn('Admin disabled: set ADMIN_PASSWORD (12+ chars). Booking requests are still saved.');
  createApp({ dbPath: e.DB_PATH || 'data/onebite.db', adminPassword: e.ADMIN_PASSWORD, preview: e.PREVIEW_MODE !== '0', secureCookies: e.SECURE_COOKIES === '1', trustProxy: e.TRUST_PROXY === '1' })
    .listen(port, () => console.log(`http://localhost:${port}`));
}
