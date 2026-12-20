// Run from the repository root with node --test tests/store.test.js
const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const store = require('../api/store');

const originalFetch = global.fetch;
let products;
beforeEach(() => {
  products = [
    { id: 33, name: 'პორტატული დამტენი Type 1', price: 299.99, old_price: 350,
      category: 'charger', is_active: true, description: 'დამტენი', image_url: '/photo.jpg' },
    { id: 12, name: 'Hidden', is_active: false }
  ];
  global.fetch = async url => new Response(JSON.stringify(
    url.includes('site_settings') ? [{ phone: '+995 111', email: 'info@example.com', address: 'თბილისი', whatsapp: '995111' }] : products
  ));
});
afterEach(() => { global.fetch = originalFetch; });

async function request(view, params = {}, method = 'GET') {
  const res = {
    statusCode: 200, headers: {},
    setHeader(key, val) { this.headers[key] = val; },
    end(body) { this.body = body; }
  };
  await store({ query: { view, ...params }, method }, res);
  return res;
}
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];

test('both shops link active products without running client scripts', async () => {
  for (const [view, prefix] of [['shop', '/'], ['english', '/en/']]) {
    const { body } = await request(view);
    assert.ok(body.includes(`href="${prefix}product/33/"`));
    assert.ok(body.includes('₾ 299,99') || body.includes('₾ 299.99'));
    assert.doesNotMatch(body, /Hidden|assets\/products.js/);
    assert.equal(schema(body)[2].mainEntity.numberOfItems, 1);
    assert.match(body, /hreflang="ka"/);
    assert.match(body, /hreflang="en"/);
  }
  assert.match((await request('shop')).body, /ელექტრო მანქანის დამტენები საქართველოში/);
  assert.match((await request('english')).body, /EV chargers in Georgia/);
});

test('canonical URLs, prices, stock and offer markup agree', async () => {
  for (const [view, prefix] of [['product', '/'], ['englishProduct', '/en/']]) {
    const { body } = await request(view, { item: '33' });
    const [product] = schema(body);
    assert.equal(product.url, 'https://chargerx.ge' + prefix + 'product/33/');
    assert.ok(body.includes(`rel="canonical" href="${product.url}"`));
    assert.ok(body.includes(`<h1>${product.name}</h1>`));
    assert.equal(product.offers.price, 299.99);
    assert.equal(product.offers.priceCurrency, 'GEL');
    assert.equal(product.offers.availability, undefined);
  }
  products[0].badge = '„მარაგში არ არის“';
  const { body } = await request('product', { item: '33' });
  assert.match(body, /მარაგში არ არის/);
  assert.equal(schema(body)[0].offers.availability, 'https://schema.org/OutOfStock');
});

test('sitemap follows active rows and excludes stale translations and aliases', async () => {
  const response = await request('sitemap');
  assert.match(response.headers['Content-Type'], /application\/xml/);
  assert.match(response.body, /\/en\/product\/33\//);
  assert.doesNotMatch(response.body, /\/product\/12|\/shop\/|\/product\/<|\/admin/);
  products[0].name = 'New charger';
  const { body } = await request('sitemap');
  assert.match(body, /\/product\/33\//);
  assert.doesNotMatch(body, /\/en\/product/);
  assert.equal((await request('englishProduct', { item: '33' })).statusCode, 404);
  assert.ok((await request('english')).body.includes('href="/product/33/"'));
  products = [];
  assert.doesNotMatch((await request('sitemap')).body, /\/product\//);
  assert.doesNotMatch((await request('shop')).body, /Mobile Connector/);
});

test('legacy addresses redirect and bad IDs never show the first item', async () => {
  const redirect = await request('legacy', { id: '33' });
  assert.equal(redirect.statusCode, 308);
  assert.equal(redirect.headers.Location, '/product/33/');
  assert.equal((await request('legacy')).headers.Location, '/');
  for (const item of ['12', '99', '0', '33x', '../', ['33', '12']]) {
    assert.equal((await request('product', { item })).statusCode, 404);
  }
});

test('escapes dynamic HTML, markup and scripts', async () => {
  products[0].name = '</script><img src=x onerror="x"> &';
  products[0].image_url = 'javascript:alert(1)';
  products[0].models = ['<svg onload=alert(1)>'];
  for (const view of ['shop', 'product']) {
    const { body } = await request(view, { item: '33' });
    assert.doesNotMatch(body, /<img src=x|javascript:|<svg onload/);
    assert.match(body, /&lt;\/script&gt;/);
    assert.ok(schema(body));
  }
});

test('contact information is available without JavaScript', async () => {
  const { body } = await request('contact');
  assert.ok(body.includes('href="tel:+995111"'));
  assert.ok(body.includes('href="mailto:info@example.com"'));
  assert.doesNotMatch(body, /\{\{/);
});

test('upstream failure returns a temporary error, never sample inventory', async () => {
  global.fetch = async () => new Response('failed', { status: 502 });
  for (const view of ['shop', 'product', 'sitemap']) {
    const response = await request(view, { item: '33' });
    assert.equal(response.statusCode, 503);
    assert.ok(response.headers['Retry-After']);
    assert.doesNotMatch(response.body, /Mobile Connector/);
  }
});

test('only the approved source photo uses the local logo version', async () => {
  const { url } = require('../assets/supabase-config');
  const base = url + '/storage/v1/object/public/products/';
  products[0].image_url = base + '1787476492884-product-16.jpg';
  const card = '/images/catalog-v2/cards/33.webp';
  const full = '/images/catalog-v2/33.webp';
  const fs = require('node:fs');
  for (const path of [card, full]) assert.ok(fs.existsSync('.' + path));
  for (const view of ['shop', 'english']) {
    assert.ok((await request(view)).body.includes('src="' + card + '"'));
  }
  for (const view of ['product', 'englishProduct']) {
    const { body } = await request(view, { item: '33' });
    assert.ok(body.includes('src="' + full + '"'));
    assert.equal(schema(body)[0].image, 'https://chargerx.ge' + full);
    assert.ok(body.includes('property="og:image" content="https://chargerx.ge' + full + '"'));
  }
  products[0].image_url = base + 'new-upload.jpg';
  const updated = (await request('product', { item: '33' })).body;
  assert.equal(schema(updated)[0].image, products[0].image_url);
  assert.ok((await request('shop')).body.includes('src="' + products[0].image_url + '"'));
});

test('gallery order, main picture, card and metadata agree in both languages', async () => {
  const { url } = require('../assets/supabase-config');
  products[0].image_url = '/new.jpg';
  products[0].extra_image_urls = [
    url + '/storage/v1/object/public/products/1787476492884-product-16.jpg',
    '/third.png', '/new.jpg', 'javascript:bad', '//bad.test/', null, 'https://[bad'
  ];
  for (const view of ['product', 'englishProduct']) {
    const { body } = await request(view, { item: '33' });
    assert.deepEqual(schema(body)[0].image, [
      'https://chargerx.ge/new.jpg', 'https://chargerx.ge/images/catalog-v2/33.webp', 'https://chargerx.ge/third.png'
    ]);
    assert.match(body, /property="og:image" content="https:\/\/chargerx.ge\/new.jpg"/);
    assert.match(body, /data-gallery/);
    assert.match(body, /1 \/ 3/);
    assert.match(body, /href="\/images\/catalog-v2\/33.webp"/);
    assert.doesNotMatch(body, /javascript:bad|bad.test|\[bad/);
  }
  const { body } = await request('shop');
  assert.match(body, /src="\/new.jpg"/);
  assert.doesNotMatch(body, /third.png|data-gallery/);
});

test('empty and single-photo listings need no gallery controls', async () => {
  for (const list of [undefined, [], ['/photo.jpg'], null, 'invalid']) {
    products[0].extra_image_urls = list;
    const { body } = await request('product', {item:'33'});
    assert.doesNotMatch(body, /data-gallery/);
    assert.equal(schema(body)[0].image, 'https://chargerx.ge/photo.jpg');
  }
  products[0].image_url = null;
  const { body } = await request('product', {item:'33'});
  assert.equal(schema(body)[0].image, undefined);
  assert.match(body, /src="\/logo-mark.png"/);
});
