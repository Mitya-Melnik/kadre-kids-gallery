import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';

test('family offers reach only a local mock CRM with server-calculated prices', async () => {
  const calls = [];
  let fail = false;
  const mock = createServer(async (req, res) => {
    let raw = ''; for await (const chunk of req) raw += chunk;
    calls.push({ url: req.url, method: req.method, body: raw ? JSON.parse(raw) : null });
    const body = req.url.startsWith('/api/v4/contacts?')
      ? { _embedded: { contacts: [{ id: 11, custom_fields_values: [{ field_code: 'PHONE', values: [{ value: '+79990000001' }, { value: '+79990000000' }] }] }] } }
      : req.url === '/api/v4/leads' ? { _embedded: { leads: [{ id: 22 }] } } : {};
    res.writeHead(fail ? 503 : 200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  });
  await new Promise(resolve => mock.listen(0, '127.0.0.1', resolve));
  const free = createServer();
  await new Promise(resolve => free.listen(0, '127.0.0.1', resolve));
  const port = free.address().port;
  await new Promise(resolve => free.close(resolve));
  const child = spawn(process.execPath, ['--import', 'data:text/javascript,Date.now=()=>Date.parse("2026-12-04T12:00:00Z")', 'server/index.mjs'], {
    env: { PATH: process.env.PATH, PORT: String(port), AMO_BASE_URL: `http://127.0.0.1:${mock.address().port}`, AMO_LONG_TOKEN: 'local-test-only', ALLOWED_ORIGINS: 'http://127.0.0.1:4173' }, stdio: 'pipe',
  });
  let sequence = 0;
  const base = { name: 'Тест', phone: '+79990000000', direction: 'family', formElapsedMs: 3000, consent: { given: true, givenAt: '2026-12-04T12:00:00Z' }, tracking: { utmSource: 'qr' } };
  const post = overrides => fetch(`http://127.0.0.1:${port}/api/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:4173', 'X-Forwarded-For': `127.0.0.${++sequence}` }, body: JSON.stringify({ ...base, page: 'http://127.0.0.1:4173/gift', campaignId: 'newyear_2027', ...overrides }) });
  try {
    await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(Error('startup timeout')), 5000); child.stdout.once('data', () => { clearTimeout(timer); resolve(); }); child.once('error', reject); });
    assert.equal((await post({ campaignId: 'invalid' })).status, 409);
    assert.equal((await post({ page: 'https://other.invalid/gift' })).status, 400);
    assert.equal((await post({ consent: { given: false } })).status, 400);
    assert.equal(calls.length, 0);
    const gift = await post({ price: 1, familyPackage: 'tampered' });
    assert.equal(gift.status, 201); assert.equal((await gift.json()).leadId, 22);
    const giftLead = calls.find(c => c.url === '/api/v4/leads').body[0];
    assert.equal(giftLead.price, 9900);
    assert.equal(giftLead.pipeline_id, 11286874);
    assert.equal(giftLead._embedded.contacts[0].id, 11);
    assert.ok(giftLead._embedded.tags.some(t => t.name === 'footballika'));
    assert.match(giftLead.name, /Семейная история/);
    assert.ok(!calls.some(c => c.url === '/api/v4/contacts' && c.method === 'POST'));
    assert.match(calls.find(c => c.url.endsWith('/notes')).body[0].params.text, /Номинал сертификата: 3000/);
    calls.length = 0;
    assert.equal((await post({ page: 'http://127.0.0.1:4173/family', campaignId: '' })).status, 201);
    const regular = calls.find(c => c.url === '/api/v4/leads').body[0];
    assert.equal(regular.price, 12900);
    assert.ok(!regular._embedded.tags.some(t => t.name === 'newyear_2027'));
    fail = true;
    const failed = await post({});
    assert.equal(failed.status, 502); assert.equal((await failed.json()).ok, false);
  } finally { child.kill(); await new Promise(resolve => mock.close(resolve)); }
});
