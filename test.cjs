const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  path = require('node:path');
const home = fs.readFileSync('index.html', 'utf8');
assert(!/directory|daisy|school-search/i.test(home));
assert(
  !/class="flight|data-pick=|winged sneaker|falcon crest/i.test(home),
  'Remove floating badges and stock mascot designs',
);
assert(home.includes('id="print-name"'), 'Offer a live name preview');
const urls = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => new URL(m[1]),
);
assert.equal(urls.length, 27);
for (const url of urls) {
  const file = '.' + url.pathname + 'index.html';
  const html = fs.readFileSync(file, 'utf8');
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:#|https?:|mailto:|tel:)/.test(ref)) continue;
    const dest = new URL(ref, url);
    const target = '.' + dest.pathname + (dest.pathname.endsWith('/') ? 'index.html' : '');
    assert(fs.existsSync(target), file + ' → ' + target);
  }
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
    JSON.parse(json);
}
const handler = require('./api/stores');
let calls = 0;
global.fetch = async () => {
  calls++;
  return {
    ok: true,
    json: async () => ({
      storeData: Array.from({ length: 12 }, (_, i) => ({
        store_name: 'Sample ' + i,
        shop_collection_handle: 'demo-' + i,
        extra: 42,
      })),
    }),
  };
};
async function run(q) {
  const res = {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    json(x) {
      this.body = x;
    },
  };
  await handler({ method: 'GET', query: { q } }, res);
  return res;
}
(async () => {
  for (const bad of ['', 'ab', '%abc', 'abc*', ['abc']]) assert.equal((await run(bad)).code, 400);
  assert.equal(calls, 0);
  const { body } = await run('Sample');
  assert.equal(body.storeData.length, 5);
  assert.equal(body.storeData[0].extra, undefined);
  global.fetch = async () => {
    throw Error();
  };
  assert.equal((await run('Sample')).code, 502);
  console.log('27 pages, local links, structured data and store endpoint passed');
})();
