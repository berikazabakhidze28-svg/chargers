const config = require('../../assets/supabase-config');
const catalogImage = require('../../assets/catalog-images');

async function read(path) {
  const response = await fetch(`${config.url}/rest/v1/${path}`, {
    headers: { apikey: config.publishableKey },
    signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error('Invalid catalog response');
  return rows;
}

async function settings() {
  const [contact] = await read('site_settings?id=eq.1&select=phone,email,address,whatsapp,viber');
  return contact || {};
}

// These are translations of product names in the admin catalog. An edit to the
// original name invalidates the translation. Prices and badges are always live.
const english = new Map([
  ['EVDANCE 32ა პორტატული დამტენი', ['EVDANCE 32A portable EV charger', 'Portable charger with a NEMA 14-50 plug for home use or travel.']],
  ['EVDANCE 32A Tesla/NACS Portable EV Charger', ['EVDANCE 32A Tesla/NACS portable EV charger', 'A portable charger with a built-in Tesla NACS connector. Check the charging port on your vehicle before ordering.']],
  ['CCS2 to CCS1 PREMIUM', ['CCS2 to CCS1 Premium adapter', 'Connect a CCS1 vehicle to a compatible CCS2 DC fast charging station.']],
  ['Tesla to Type 1 (J1772)', ['Tesla to Type 1 (J1772) adapter', 'Contact ChargerX to confirm the connector type and vehicle compatibility for this adapter.']],
  ['Type 2 to Type 1', ['Type 2 to Type 1 adapter', 'For connecting a Type 1 (J1772) vehicle to a European Type 2 charging point.']],
  ['Type 2 to Type 1 ჩამკეტით', ['Locking Type 2 to Type 1 adapter', 'An adapter with a built-in lock to keep the connector in place while charging.']],
  ['CCS2 to Tesla NACS PREMIUM (AC+DC)', ['CCS2 to Tesla NACS Premium adapter (AC+DC)', 'Adapter for charging a Tesla with a NACS port at compatible CCS2 stations. Confirm vehicle support before ordering.']],
  ['დამტენის ადაპტერი Type 2 → Tesla CCS2 to Tesla NACS (AC+DC)', ['Type 2 / CCS2 to Tesla NACS adapter (AC+DC)', 'Adapter for Tesla vehicles with a NACS inlet. Send us the model and year to confirm compatibility.']],
  ['Type 2 to Type 1 კაბელი', ['Type 2 to Type 1 charging cable', 'An AC cable for connecting a Type 1 car to a Type 2 charging socket.']],
  ['Type 2 to Tesla კაბელი', ['Type 2 to Tesla charging cable', 'Charging cable for connecting a compatible Tesla to a European Type 2 charging point.']],
  ['nema14-50 დან ევროპული როზეტზის ადპტერი', ['NEMA 14-50 to Schuko adapter', 'Adapter for NEMA 14-50 and European Schuko connections. Ask us to confirm the plug and socket types.']],
  ['სახლის დამტენი Type 1(J1772) 48A', ['Type 1 (J1772) 48A home EV charger', 'Wall-mounted home charging station with a Type 1 connector, rated at 11.5 kW.']],
  ['Olink სახლის დამტენი Tesla 40A', ['Olink 40A home charger for Tesla', 'Wall-mounted 9.6 kW charging station for compatible Tesla vehicles.']],
  ['Olink სახლის დამტენი Tesla 32A', ['Olink 32A home charger for Tesla', 'Wall-mounted 7.7 kW charging station for compatible Tesla vehicles.']],
  ['სახლის დამტენი Type 1 32A', ['Type 1 (J1772) 32A home EV charger', 'A 7.7 kW wall-mounted EV charger for vehicles with a Type 1 inlet.']],
  ['პორტატული დამტენი Type 1', ['Portable Type 1 EV charger', 'Portable charger for electric cars with a Type 1 (J1772) charging port.']],
  ['Olink სახლის დამტენი Type 1 40A', ['Olink Type 1 home EV charger', 'Wall-mounted charger with a Type 1 (J1772) connector. Please confirm the current and power ratings with us before ordering.']],
  ['Tesla 128გბ ფლეშკა', ['Tesla 128 GB USB drive', 'USB storage for Tesla Sentry Mode and Dashcam recordings.']],
  ['Nema 14-50 როზეტი', ['NEMA 14-50 socket', 'Wall socket for compatible home EV charging equipment.']],
  ['Tesla Gen 2 დამტენის თავი Nema14-50 32A', ['Tesla Gen 2 NEMA 14-50 32A plug adapter', 'A NEMA 14-50 adapter for the second-generation Tesla Mobile Connector.']],
  ['Tesla Gen 2 დამტენის თავი Schuko 16A', ['Tesla Gen 2 Schuko 16A plug adapter', 'European Schuko plug adapter for the second-generation Tesla Mobile Connector.']],
  ['Tesla Gen 1 მობილური კონექტორი', ['Tesla Gen 1 Mobile Connector', 'First-generation Tesla charging cable with a Schuko plug adapter.']],
  ['Tesla Gen 2 მობილური კონექტორი', ['Tesla Gen 2 Mobile Connector', 'Portable Tesla charger with interchangeable plug adapters for home use and travel.']],
  ['Tesla Gen 3 მობილური კონექტორი', ['Tesla Gen 3 Mobile Connector', 'Third-generation portable Tesla charging connector. Confirm the included plug adapters with ChargerX.']],
  ['დამტენის ადაპტერი Type 2 → Tesla', ['Type 2 to Tesla adapter', 'Compact adapter for AC charging a compatible Tesla at a Type 2 station.']],
  ['CCS2 to CCS1', ['CCS2 to CCS1 adapter', 'Adapter for charging a CCS1 electric vehicle at compatible CCS2 DC charging stations.']],
  ['NEMA 14-50R როზეტი', ['NEMA 14-50R socket', 'Recessed NEMA socket with a protective cover and sealing gasket.']],
  ['NEMA 5-20R როზეტი', ['NEMA 5-20R socket', 'A T-slot socket for NEMA 5-15P and NEMA 5-20P plugs.']]
]);

function product(row) {
  const name = row.name.trim();
  const price = Number(row.price);
  if (!name || !Number.isSafeInteger(row.id) || row.id < 1 || row.price == null || !Number.isFinite(price) || price < 0) {
    throw new Error('Invalid product data');
  }
  const translation = english.get(name);
  let category = row.category;
  let description = (row.description || '').trim();
  let title = name;

  // Correct mismatches in existing listings without changing the source data.
  if (name === 'EVDANCE 32ა პორტატული დამტენი') {
    if (category === 'adapter') category = 'charger';
    description = description.split('ქართულ ონლაინ მაღაზიაში/საიტზე')[0].trim();
  }
  if (name === 'CCS2 to CCS1 PREMIUM' && category === 'accessory') category = 'adapter';
  if (name === 'Tesla to Type 1 (J1772)' && description.includes('CCS2-დან CCS1-ზე')) {
    description = 'შეკვეთამდე დაგვიკავშირდით ადაპტერის კონექტორებისა და ავტომობილთან თავსებადობის დასაზუსტებლად.';
  }
  if (name === 'Olink სახლის დამტენი Type 1 40A' && description.includes('32A')) {
    title = 'Olink სახლის დამტენი Type 1';
    description = 'კედელზე დასამონტაჟებელი დამტენი Type 1 (J1772) კონექტორით. შეკვეთამდე დაგვიკავშირდით დენის ძალისა და სიმძლავრის დასაზუსტებლად.';
  }
  const badge = (row.badge || '').trim();
  const soldOut = /მარაგში არ არის|არ არის მარაგში|out of stock|sold out/i.test(badge);
  const sources = catalogImage.sources(row);
  const images = sources.map(url => catalogImage(row.id, url));
  return {
    id: row.id, name: title, category, description, price, badge, soldOut,
    images, image: images[0], cardImage: catalogImage(row.id, sources[0], true),
    old: Number(row.old_price) > price ? Number(row.old_price) : null,
    models: row.models || [], translation
  };
}

async function products() {
  const fields = 'id,name,category,price,old_price,badge,image_url,extra_image_urls,description,models,is_active';
  const rows = await read(`products?select=${fields}&is_active=eq.true&order=sort_order.asc,id.asc`);
  return rows.filter(row => row.is_active).map(product);
}

module.exports = { products, settings };
