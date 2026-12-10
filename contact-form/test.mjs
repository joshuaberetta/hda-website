// Runs the function against a mock KoboToolbox server, with no network or
// account: npm run test:contact
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fn = require('./packages/contact/submit/index.js');

const UID = 'aTestFormUid0000000000';
const received = [];
let status = 201;
// Kobo's anonymous OpenRosa endpoint: no credentials, ever.
const mock = http.createServer((req, res) => {
  assert.equal(req.headers.authorization, undefined, 'the function must not send credentials');
  if (req.url === '/owner/submission' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      received.push(body);
      res.statusCode = status;
      res.end('<OpenRosaResponse><message>ok</message></OpenRosaResponse>');
    });
    return;
  }
  res.statusCode = 404;
  res.end();
});
await new Promise((r) => mock.listen(0, r));

Object.assign(process.env, {
  KOBO_SUBMISSION_URL: `http://localhost:${mock.address().port}/owner/submission`,
  KOBO_ASSET_UID: UID,
  ALLOWED_ORIGINS: 'https://humanitarian-data-alliance.org,http://localhost:5173',
});

const call = (body, origin = 'https://humanitarian-data-alliance.org', method = 'post') =>
  fn.main({ __ow_method: method, __ow_headers: origin ? { origin } : {}, __ow_body: JSON.stringify(body) });
const good = { name: ' Ana <b> ', organisation: 'NGO & co', email: 'ana@example.org', message: 'We need a 3W', page: '/fr/', language: 'fr', website: '' };

// A good message: stored, with only the form's fields, escaped.
let r = await call({ ...good, extra: 'x' });
assert.equal(r.statusCode, 200, JSON.stringify(r.body));
// CORS headers come from the platform, never the function (two values break browsers).
assert.equal(r.headers['Access-Control-Allow-Origin'], undefined);
assert.equal(received.length, 1);
const xml = received[0];
assert.match(xml, new RegExp(`<${UID} id="${UID}"><name>Ana &lt;b&gt;</name><organisation>NGO &amp; co</organisation>`));
assert.match(xml, /<language>fr<\/language>/);
assert.match(xml, /<meta><instanceID>uuid:[0-9a-f-]{36}<\/instanceID><\/meta>/);
assert.doesNotMatch(xml, /extra|website/);

// A retry Kobo already has (202) is still a success.
status = 202;
assert.equal((await call(good)).statusCode, 200);
status = 500;
assert.equal((await call(good)).statusCode, 502);
status = 201;

// Refused: another site, no origin, a bad choice, missing or bad fields, GET.
assert.equal((await call(good, 'https://evil.example')).statusCode, 403);
assert.equal((await call(good, '')).statusCode, 403);
assert.equal((await call({ ...good, language: 'de' })).statusCode, 400);
assert.equal((await call({ ...good, message: ' ' })).statusCode, 400);
assert.equal((await call({ ...good, email: 'not-an-email' })).statusCode, 400);
assert.equal((await call({ page: '/' })).statusCode, 400);
assert.equal((await call({}, 'https://humanitarian-data-alliance.org', 'get')).statusCode, 405);

// A bot that fills the honeypot is thanked, and nothing is stored.
const before = received.length;
r = await call({ ...good, website: 'http://spam.example' });
assert.equal(r.statusCode, 200);
assert.equal(received.length, before);

mock.close();
console.log('contact-form: all checks passed');
