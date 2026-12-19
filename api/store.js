const catalog = require('./_lib/catalog');
const pages = require('./_lib/pages');

function errorPage(res, status, message) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (status === 503) res.setHeader('Retry-After', '60');
  res.end(`<!doctype html><html lang="ka"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${message} | ChargerX</title>
    <main><h1>${message}</h1><a href="/">ChargerX</a> · <a href="/contact/">კონტაქტი</a></main></html>`);
}

function redirect(res, path) {
  res.statusCode = 308;
  res.setHeader('Location', path);
  res.end();
}

module.exports = async function store(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    return errorPage(res, 405, 'მეთოდი მიუწვდომელია');
  }
  const { view, item, id } = req.query;
  const missing = () => errorPage(res, 404, 'პროდუქტი ვერ მოიძებნა');
  if (view === 'legacy') {
    if (id == null) return redirect(res, '/');
    return typeof id === 'string' && /^[1-9]\d*$/.test(id) ? redirect(res, `/product/${id}/`) : missing();
  }
  if (!['shop', 'english', 'contact', 'product', 'englishProduct', 'sitemap'].includes(view)) return missing();

  try {
    const xml = view === 'sitemap';
    const [items, contact] = await Promise.all([
      view === 'contact' ? [] : catalog.products(),
      xml ? {} : catalog.settings().catch(error => {
        if (view === 'contact') throw error;
        console.warn('Contact settings unavailable', error.message);
        return {};
      })
    ]);
    let body;
    if (xml) body = pages.sitemap(items);
    else if (view === 'contact') body = pages.contactPage(contact);
    else if (view === 'shop' || view === 'english') body = pages.shop(items, view === 'english', contact);
    else {
      const current = items.find(product => String(product.id) === item);
      if (!current) return missing();
      if (view === 'englishProduct' && !current.translation) return missing();
      body = pages.detail(current, view === 'englishProduct', contact);
    }
    res.setHeader('Content-Type', (xml ? 'application/xml' : 'text/html') + '; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    console.error('Storefront unavailable', error.message);
    errorPage(res, 503, 'მაღაზია დროებით მიუწვდომელია');
  }
};
