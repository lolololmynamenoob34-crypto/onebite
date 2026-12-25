import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server.js';

const dir = mkdtempSync(join(tmpdir(), 'ob-'));
const password = 'test-only-password';
const start = async () => {
  const server = createApp({ dbPath: join(dir, 't.db'), adminPassword: password });
  await new Promise((r) => server.listen(0, r));
  return { server, base: `http://localhost:${server.address().port}` };
};
const stop = (s) => new Promise((r) => { s.closeAllConnections(); s.close(r); });
const tomorrow = new Date(Date.now() + 5.5 * 3600e3 + 86400e3).toISOString().slice(0, 10);
const booking = { name: 'Asha <b>', phone: '+91 98765 43210', date: tomorrow, time: '19:00', guests: '4', notes: '' };

test('site, booking, admin and persistence', async (t) => {
  let { server, base } = await start();
  const req = (path, body, headers = {}) => fetch(base + path, { redirect: 'manual', method: body ? 'POST' : 'GET', body: body && new URLSearchParams(body), headers });
  let cookie, csrf;

  await t.test('public routes', async () => {
    for (const p of ['/', '/menu', '/gallery', '/visit', '/book', '/styles.css', '/healthz']) assert.equal((await req(p)).status, 200, p);
    assert.equal((await req('/nope')).status, 404);
    assert.equal((await req('/photos/..%2F..%2Fserver.js')).status, 404);
  });
  await t.test('server-side validation', async () => {
    for (const bad of [{ phone: '123' }, { date: '2020-01-01' }, { date: '2027-02-31' }, { time: '03:00' }, { guests: '50' }, { name: '' }])
      assert.equal((await req('/book', { ...booking, ...bad })).status, 400, JSON.stringify(bad));
  });
  await t.test('booking saved; duplicate and cross-site refused', async () => {
    assert.equal((await req('/book', booking, { origin: 'https://evil.example' })).status, 403);
    const ok = await req('/book', booking);
    assert.equal(ok.status, 303);
    assert.match(ok.headers.get('location'), /ref=OB-[A-F0-9]{8}/);
    assert.equal((await req('/book', booking)).status, 409);
  });
  await t.test('admin is protected', async () => {
    assert.equal((await req('/admin')).headers.get('location'), '/admin/login');
    assert.equal((await req('/admin/content')).status, 303);
    assert.equal((await req('/admin/bookings/1', { status: 'confirmed' })).status, 401);
    assert.equal((await req('/admin/login', { password: 'wrong' })).status, 401);
    const res = await req('/admin/login', { password });
    const set = res.headers.get('set-cookie');
    assert.match(set, /HttpOnly; SameSite=Strict/);
    cookie = set.split(';')[0];
    const html = await (await req('/admin', null, { cookie })).text();
    assert.ok(html.includes('Asha &#60;b&#62;') && !html.includes('Asha <b>'), 'escaped');
    csrf = /name="csrf" value="(\w+)"/.exec(html)[1];
  });
  await t.test('admin actions need CSRF token', async () => {
    assert.equal((await req('/admin/bookings/1', { status: 'confirmed' }, { cookie })).status, 403);
    assert.equal((await req('/admin/bookings/1', { status: 'confirmed', csrf }, { cookie })).status, 303);
    assert.match(await (await req('/admin', null, { cookie })).text(), /status confirmed/);
  });
  await t.test('content management', async () => {
    assert.equal((await req('/admin/menu', { csrf, category: 'Test', name: 'Test dish', price: '99', available: 'on' }, { cookie })).status, 303);
    assert.match(await (await req('/menu')).text(), /Test dish[\s\S]*₹99/);
    assert.equal((await req('/admin/gallery', { csrf, url: 'javascript:alert(1)', caption: 'x' }, { cookie })).status, 400);
    assert.equal((await req('/admin/settings', { csrf, address: 'A', phone: '9', hours: 'H', notice: 'Closed Monday' }, { cookie })).status, 303);
    assert.match(await (await req('/')).text(), /Closed Monday/);
  });
  await t.test('data survives restart; logout ends session', async () => {
    await stop(server);
    ({ server, base } = await start());
    assert.match(await (await req('/admin', null, { cookie })).text(), /status confirmed/);
    await req('/admin/logout', { csrf }, { cookie });
    assert.equal((await req('/admin', null, { cookie })).status, 303);
  });
  await t.test('login is rate limited', async () => {
    let status;
    for (let i = 0; i < 6; i++) status = (await req('/admin/login', { password: 'x' })).status;
    assert.equal(status, 429);
  });
  await stop(server);
  rmSync(dir, { recursive: true, force: true });
});
