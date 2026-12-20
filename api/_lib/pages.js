const contactTemplate = require('./contact');
const origin = 'https://chargerx.ge';
const businessId = origin + '/#store';
const pathFor = (item, en) => (en ? '/en/' : '/') + (item ? `product/${item.id}/` : '');
const absolute = path => new URL(path, origin).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const json = data => JSON.stringify(data).replace(/</g, '\\u003c');
const digits = value => String(value || '').replace(/\D/g, '');
const words = (ka, en, ru, english) =>
  `<span data-ka="${esc(ka)}" data-en="${esc(en)}" data-ru="${esc(ru)}">${esc(english ? en : ka)}</span>`;
const categoryLabels = {
  charger: ['დამტენები', 'Chargers', 'Зарядки'],
  adapter: ['ადაპტერები', 'Adapters', 'Адаптеры'],
  accessory: ['აქსესუარები', 'Accessories', 'Аксессуары']
};

function shopInfo(contact) {
  return {
    '@type': 'Store', '@id': businessId, name: 'ChargerX', url: origin + '/',
    logo: absolute('/logo.png'), image: absolute('/log.jpeg'),
    telephone: contact.phone, email: contact.email, currenciesAccepted: 'GEL',
    address: contact.address && {
      '@type': 'PostalAddress', streetAddress: contact.address.replace(/,\s*თბილისი\s*\d*$/, ''),
      addressLocality: 'Tbilisi', addressCountry: 'GE'
    }
  };
}

function page({ en = false, path, alternate, title, description, image, graph, body, contactPage = false }) {
  const url = absolute(path);
  const lang = en ? 'en' : 'ka';
  const kaUrl = en ? alternate : path;
  const enUrl = en ? path : alternate;
  const shop = en ? '/en/' : '/';
  const localeLinks = alternate ? `
  <link rel="alternate" hreflang="ka" href="${absolute(kaUrl)}">
  <link rel="alternate" hreflang="en" href="${absolute(enUrl)}">
  <link rel="alternate" hreflang="x-default" href="${absolute(kaUrl)}">` : '';
  return `<!doctype html>
<html lang="${lang}"${alternate ? ` data-ka-url="${kaUrl}" data-en-url="${enUrl}"` : ''}>
<head>
  <meta charset="utf-8">
  ${path === '/' ? '<meta name="google-site-verification" content="h6trU1IDDK8r49plb4HfCH8wMUstnFaVD7uKuSNCiAQ" />' : ''}
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#0b0d0f">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="${url}">${localeLinks}
  <meta property="og:type" content="${image ? 'product' : 'website'}">
  <meta property="og:site_name" content="ChargerX">
  <meta property="og:locale" content="${en ? 'en_US' : 'ka_GE'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${esc(absolute(image || '/log.jpeg'))}">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>
  <link rel="icon" type="image/jpeg" href="/fav.jpg">
  <link rel="stylesheet" href="/assets/fonts.css?v=1">
  <link rel="stylesheet" href="/assets/site.css?v=2">
  <link rel="stylesheet" href="/assets/store.css?v=3">
  <link rel="stylesheet" href="/assets/legacy-theme.css?v=18">
  <script defer src="/assets/supabase-config.js"></script>
  <script defer src="/assets/header.js?v=2"></script>
  <script defer src="/assets/site.js?v=8"></script>
  <script defer src="/assets/${contactPage ? 'contact.js?v=4' : 'storefront.js?v=6'}"></script>
</head>
<body class="store-page">
  <div data-site-header></div>
  <main class="shell${contactPage ? ' contact-page-main' : ''}">${body}</main>
  <footer class="site-footer"><div class="shell">
    <a class="brand" href="${shop}"><img class="brand-logo" src="/logo.png" alt="ChargerX"></a>
    <p>${words('ელექტრომობილის დამტენები საქართველოში', 'EV chargers in Georgia', 'Зарядки для электромобилей в Грузии', en)}</p>
    <nav>
      <a href="${shop}">${words('მაღაზია', 'Shop', 'Магазин', en)}</a>
      <a href="/contact/">${words('კონტაქტი', 'Contact', 'Контакты', en)}</a>
      <a href="/map/">${words('ნავიგაცია', 'Navigation', 'Навигация', en)}</a>
      ${alternate ? `<a href="${alternate}" lang="${en ? 'ka' : 'en'}">${en ? 'ქართული' : 'English'}</a>` : ''}
    </nav>
    <small>© 2026 ChargerX</small>
  </div></footer>
</body>
</html>`;
}

function whatsapp(item, contact) {
  const phone = digits(contact.whatsapp);
  return phone ? `https://wa.me/${phone}?text=${encodeURIComponent('გამარჯობა, მაინტერესებს ' + item.name)}` : '/contact/';
}

function prices(item) {
  const money = value => '₾ ' + value.toLocaleString('ka-GE');
  return `${item.old ? `<del>${money(item.old)}</del>` : ''}<strong>${money(item.price)}</strong>`;
}

function badge(item, en) {
  if (item.soldOut) return en ? 'Out of stock' : 'მარაგში არ არის';
  if ((item.old && !item.badge) || item.badge === 'ფასდაკლება') return en ? 'Sale' : 'ფასდაკლება';
  return esc(item.badge);
}

function card(item, en, contact, index) {
  const translated = en && !!item.translation;
  const name = esc(translated ? item.translation[0] : item.name);
  const label = badge(item, en);
  const action = item.soldOut ? words('მოგვწერეთ', 'Enquire', 'Уточнить', en) : words('შეკვეთა', 'Order', 'Заказать', en);
  return `<article class="product-card" data-category="${item.category}">
    <a class="product-card-link" href="${pathFor(item, translated)}">
      <div class="product-image">
        <img src="${esc(item.cardImage || '/logo-mark.png')}" alt="${name}"${index > 3 ? ' loading="lazy"' : ''}>
        ${label ? `<span>${label}</span>` : ''}
      </div>
      <h3${en && !translated ? ' lang="ka"' : ''}>${name}</h3>
    </a>
    <div class="product-card-footer">
      <div class="product-prices">${prices(item)}</div>
      <a class="product-order" href="${esc(whatsapp(item, contact))}" target="_blank" rel="noopener">${action}</a>
    </div>
  </article>`;
}

function shop(items, en, contact) {
  const t = (...texts) => words(...texts, en);
  const path = pathFor(null, en);
  const title = en ? 'EV chargers and adapters in Georgia | ChargerX' : 'ელექტრო მანქანის დამტენები და ადაპტერები საქართველოში | ChargerX';
  const description = en
    ? 'Compare home and portable EV chargers, Tesla connectors, charging cables and adapters in Georgia. Prices in GEL. Free delivery in Tbilisi.'
    : 'შეადარეთ ელექტრომობილის სახლისა და პორტატული დამტენების, კაბელებისა და ადაპტერების ფასები. შეარჩიეთ დამტენი თქვენი მანქანისთვის. თბილისში მიწოდება უფასოა.';
  const graph = [
    shopInfo(contact),
    { '@type': 'WebSite', '@id': origin + '/#website', name: 'ChargerX', url: origin + '/', publisher: { '@id': businessId } },
    { '@type': 'CollectionPage', url: absolute(path), name: title, description, inLanguage: en ? 'en' : 'ka',
      isPartOf: { '@id': origin + '/#website' },
      mainEntity: { '@type': 'ItemList', numberOfItems: items.length,
        itemListElement: items.map((item, i) => ({
          '@type': 'ListItem', position: i + 1,
          url: absolute(pathFor(item, en && item.translation)), name: en && item.translation ? item.translation[0] : item.name
        }))
      }
    }
  ];
  const features = [
    ['🚗', ['უფასო მიწოდება', 'Free delivery', 'Бесплатная доставка'], ['თბილისში', 'In Tbilisi', 'В Тбилиси']],
    ['⚡', ['EV დამტენები', 'EV chargers', 'Зарядные устройства'], ['სახლისა და პორტატული', 'Home and portable', 'Домашние и портативные']],
    ['🔌', ['კაბელები და ადაპტერები', 'Cables and adapters', 'Кабели и адаптеры'], ['Type 1 · Type 2 · CCS', 'Type 1 · Type 2 · CCS', 'Type 1 · Type 2 · CCS']],
    ['💬', ['სწრაფი პასუხი', 'Quick response', 'Быстрый ответ'], ['WhatsApp & Viber', 'WhatsApp & Viber', 'WhatsApp & Viber']]
  ];
  const filters = { all: ['ყველა', 'All', 'Все'], ...categoryLabels };
  const body = `
    <section class="page-hero catalog-hero">
      <p class="eyebrow"><i></i> ChargerX shop</p>
      <h1>${t('ელექტრო მანქანის დამტენები საქართველოში', 'EV chargers in Georgia', 'Зарядные устройства для электромобилей в Грузии')}</h1>
      <p>${t('შეადარეთ ელექტრომობილის დამტენების, კაბელებისა და ადაპტერების ფასები.', 'Compare prices for home and portable electric car chargers, cables and adapters in Tbilisi, Georgia.', 'Сравните цены на домашние и портативные зарядки. Выберите кабель или адаптер под разъём электромобиля.')}</p>
      <div class="features">${features.map(([icon, heading, label]) => `
        <div class="feature">
          <div class="feature-icon" aria-hidden="true">${icon}</div>
          <div class="feature-text"><strong>${t(...heading)}</strong>${t(...label)}</div>
        </div>`).join('')}
      </div>
    </section>
    <div class="shop-toolbar" data-shop-tools hidden>
      <div class="filters">${Object.entries(filters).map(([key, label]) =>
        `<button class="filter${key === 'all' ? ' active' : ''}" data-filter="${key}" aria-pressed="${key === 'all'}">${t(...label)}</button>`).join('')}
      </div>
      <input class="search-input" data-product-search type="search" placeholder="${en ? 'Search products…' : 'პროდუქტის ძიება…'}" aria-label="${en ? 'Search products' : 'პროდუქტის ძიება'}">
    </div>
    <section class="product-grid section" data-product-grid>
      ${items.map((item, i) => card(item, en, contact, i)).join('\n')}
      <div class="empty-state" data-empty${items.length ? ' hidden' : ''}>${t('პროდუქტი ვერ მოიძებნა.', 'Product not found.', 'Товар не найден.')}</div>
    </section>
    <section class="buying-guide">
      <h2>${t('როგორ შევარჩიო ელექტრომობილის დამტენი?', 'Which EV charger fits my car?', 'Как выбрать зарядку для электромобиля?')}</h2>
      <p>${t('ჯერ შეამოწმეთ მანქანის დასატენი პორტი. ერთი და იგივე მოდელის ამერიკულ და ევროპულ ვერსიებს შეიძლება განსხვავებული კონექტორები ჰქონდეს. შეადარეთ თქვენი პორტი პროდუქტის აღწერაში მითითებულ სტანდარტს, მაგალითად Type 1 (J1772), Type 2 ან Tesla NACS.', 'Check the charging port on your car. US and European versions of the same model can have different connectors. Compare your inlet with the listing, for example Type 1 (J1772), Type 2 or Tesla NACS.', 'Проверьте разъём автомобиля. Американские и европейские версии одной модели могут отличаться. Сравните разъём со стандартом в описании, например Type 1 (J1772), Type 2 или Tesla NACS.')}</p>
      <p>${t('თუ მანქანას ძირითადად ერთ ადგილას ტენით, შეადარეთ კედლის დამტენები. თუ დამტენი თან დაგაქვთ, ნახეთ პორტატული მოდელები. ადაპტერის შესარჩევად დაგჭირდებათ როგორც მანქანის პორტის, ისე სადგურის კონექტორის ტიპი.', 'For a fixed parking spot, compare wall-mounted home chargers. For travel, look at portable models. To choose an adapter, identify both the vehicle inlet and the station connector.', 'Для постоянного места парковки сравните настенные зарядки, для поездок — портативные. При выборе адаптера проверьте разъёмы автомобиля и станции.')}</p>
      <h2>${t('როგორ შევუკვეთო?', 'How can I order in Georgia?', 'Как оформить заказ?')}</h2>
      <p>${t('ფასები მითითებულია ლარში. მოგვწერეთ მანქანის მარკა, მოდელი და გამოშვების წელი ან გამოგვიგზავნეთ პორტის ფოტო. თბილისში მიწოდება უფასოა. საქართველოს სხვა ქალაქებში მიწოდების პირობები შეკვეთამდე დააზუსტეთ.', 'Prices are in Georgian lari (GEL). Send us the make, model and year of your car or a photo of its charging port. Delivery in Tbilisi is free. Contact us about delivery to other locations in Georgia before ordering.', 'Цены указаны в лари. Пришлите марку, модель и год выпуска автомобиля или фото разъёма. Доставка по Тбилиси бесплатна. Условия доставки в другие города Грузии уточните до заказа.')}</p>
      <a href="/contact/">${t('დაუკავშირდით ChargerX-ს', 'Contact ChargerX in Tbilisi', 'Связаться с ChargerX')}</a>
      <p>${esc(contact.address)} · ${esc(contact.phone)}</p>
    </section>`;
  return page({ en, path, alternate: pathFor(null, !en), title, description, graph, body });
}

function gallery(item, name, en) {
  const photos = item.images;
  if (photos.length < 2) {
    return `<div class="detail-image"><img src="${esc(item.image || '/logo-mark.png')}" alt="${esc(name)}"></div>`;
  }
  const t = (...texts) => words(...texts, en);
  const alt = i => esc(`${name} · ${i + 1} / ${photos.length}`);
  const arrow = (step, label) => `<button hidden type="button" class="gallery-step" data-step="${step}">
    ${label}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
  return `<div class="photo-gallery" data-gallery>
    <div class="detail-image">
      <div class="gallery-slides" tabindex="0" role="group" aria-label="${esc(name)}">
        ${photos.map((src, i) => `<img src="${esc(src)}" alt="${alt(i)}"${i ? ' loading="lazy"' : ''}>`).join('')}
      </div>
      ${arrow(-1, t('წინა ფოტო', 'Previous photo', 'Предыдущее фото'))}
      ${arrow(1, t('შემდეგი ფოტო', 'Next photo', 'Следующее фото'))}
      <span class="gallery-count" aria-live="polite" aria-atomic="true">1 / ${photos.length}</span>
    </div>
    <div class="gallery-thumbs">
      ${photos.map((src, i) => `<a href="${esc(src)}"${i ? '' : ' aria-current="true"'}>
        <img src="${esc(src)}" loading="lazy" alt="${alt(i)}"></a>`).join('')}
    </div>
  </div>`;
}

function detail(item, en, contact) {
  const t = (...texts) => words(...texts, en);
  const [name, description] = en ? item.translation : [item.name, item.description];
  const path = pathFor(item, en);
  const url = absolute(path);
  const category = `EV ${categoryLabels[item.category][en ? 1 : 0]}`;
  const title = `${name} | ChargerX ${en ? 'Georgia' : 'საქართველო'}`;
  const label = badge(item, en);
  const intro = `${name} — ${item.price} ${en ? 'GEL' : '₾'}. ${item.soldOut ? label + '. ' : ''}${description}`.replace(/\s+/g,' ').trim();
  const summary = intro.length > 165 ? intro.slice(0, 162).replace(/\s+\S*$/, '') + '…' : intro;
  const graph = [
    { '@type': 'Product', '@id': url + '#product', url, name, description: description || name,
      category, image: item.images.length > 1 ? item.images.map(absolute) : item.image ? absolute(item.image) : undefined,
      offers: {
        '@type': 'Offer', url, price: item.price, priceCurrency: 'GEL',
        availability: item.soldOut ? 'https://schema.org/OutOfStock' : undefined,
        seller: { '@type': 'Store', '@id': businessId, name: 'ChargerX', url: origin + '/' }
      }
    },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: en ? 'Shop' : 'მაღაზია', item: absolute(pathFor(null, en)) },
      { '@type': 'ListItem', position: 2, name, item: url }
    ] }
  ];
  const viber = digits(contact.viber);
  const models = item.models.join(' · ');
  const body = `
    <section class="product-detail" data-product-detail>
      ${gallery(item, name, en)}
      <div class="detail-copy">
        <a class="back-link" href="${pathFor(null, en)}">${t('← მაღაზიაში დაბრუნება', '← Back to shop', '← Назад в магазин')}</a>
        <small>${t(...categoryLabels[item.category])}</small>
        <h1>${esc(name)}</h1>
        <div class="detail-price">${prices(item)}</div>
        ${label ? `<strong class="detail-badge">${label}</strong>` : ''}
        <p class="detail-description">${esc(description)}</p>
        <div class="compatibility">
          ${t('თავსებადობა', 'Compatibility', 'Совместимость')}
          <p>${models && !(en && /[ა-ჰ]/.test(models)) ? esc(models) : t('დეტალები დასაზუსტებელია', 'Contact us to confirm compatibility', 'Уточните совместимость у нас')}</p>
        </div>
        <div class="detail-actions detail-contact-actions">
          ${digits(contact.whatsapp) ? `<a class="button detail-whatsapp" target="_blank" rel="noopener" href="${esc(whatsapp(item, contact))}">WhatsApp</a>` : ''}
          ${viber ? `<a class="button detail-viber" href="viber://chat?number=%2B${viber}">Viber</a>` : ''}
        </div>
        <div class="detail-share" hidden>
          <button type="button" data-copy-product-link><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 15.4a4 4 0 0 1 0-5.7l3-3a4 4 0 0 1 5.7 5.7l-1.4 1.4-1.4-1.4 1.4-1.4a2 2 0 1 0-2.8-2.8l-3 3a2 2 0 0 0 0 2.8l-1.5 1.4Zm6.8-6.8a4 4 0 0 1 0 5.7l-3 3a4 4 0 1 1-5.7-5.7l1.4-1.4 1.4 1.4L8.1 13a2 2 0 1 0 2.8 2.8l3-3a2 2 0 0 0 0-2.8l1.5-1.4Z"/></svg><span data-copy-label>${t('ლინკის კოპირება', 'Copy link', 'Копировать ссылку')}</span></button>
        </div>
        <p class="detail-store"><a href="/contact/">${t('ChargerX · თბილისი, საქართველო', 'ChargerX · Tbilisi, Georgia', 'ChargerX · Тбилиси, Грузия')}</a></p>
      </div>
    </section>`;
  return page({ en, path, alternate: item.translation && pathFor(item, !en), title, description: summary, image: item.image, graph, body });
}

function contactPage(contact) {
  const path = '/contact/';
  const fields = { ...contact, query: encodeURIComponent(contact.address || ''), tel: '+' + digits(contact.phone) };
  const body = contactTemplate.replace(/\{\{(\w+)\}\}/g, (_, field) => esc(fields[field]));
  return page({
    path, body, contactPage: true, title: 'კონტაქტი და მისამართი თბილისში | ChargerX',
    description: `დაგვიკავშირდით ელექტრომობილის დამტენის ან ადაპტერის შესარჩევად. ChargerX, ${contact.address || 'თბილისი'} · ${contact.phone || ''}`,
    graph: [shopInfo(contact), { '@type': 'ContactPage', url: absolute(path), about: { '@id': businessId } }]
  });
}

function sitemap(items) {
  const paths = ['/', '/en/', '/contact/', '/map/'];
  for (const item of items) {
    paths.push(pathFor(item, false));
    if (item.translation) paths.push(pathFor(item, true));
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${absolute(path)}</loc></url>`).join('\n')}
</urlset>\n`;
}

module.exports = { shop, detail, contactPage, sitemap, pathFor };
