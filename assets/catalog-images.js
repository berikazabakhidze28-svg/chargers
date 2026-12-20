// Only the original files in this list have a baked-in rectangular watermark.
// New uploads get their transparent logo in the admin form and bypass this list.
const catalogImage = (() => {
  const config = typeof window === 'undefined' ? require('./supabase-config') : window.CHARGERX_SUPABASE;
  const prefix = config.url + '/storage/v1/object/public/products/';
  const originals = {
    "18": "1791297805225-EVDANCE-Level-2-NEMA-14-50-32A-J1772-Portable-EV-Charger0.webp",
    "19": "1791298246738-NACS-Portable-EV-Charger0.webp",
    "20": "1793003576692-Gemini_Generated_Image_trl5bftrl5bftrl5.jpg",
    "21": "1787475255992-product-4.jpg",
    "22": "1787475400298-product-5.jpg",
    "23": "1787475516794-product-6.jpg",
    "24": "1787475663720-product-7.jpg",
    "25": "1793002096346-Gemini_Generated_Image_rbgy7hrbgy7hrbgy--1-.jpeg",
    "26": "1787475782844-product-9.jpg",
    "27": "1787475841744-product-10.jpg",
    "28": "1787475986863-product-11.jpg",
    "29": "1787476298944-product-12.jpg",
    "30": "1787476358400-product-13.jpg",
    "31": "1787476401138-product-14.jpg",
    "32": "1796503939900-O1CN01ZCqSg91T3MJShRl71_--2215163322326-0-cib.jpg",
    "33": "1787476492884-product-16.jpg",
    "34": "1796975182396-Gemini_Generated_Image_soc96ssoc96ssoc9.jpeg",
    "35": "1787476573044-product-18.jpg",
    "36": "1787476615950-product-19.jpg",
    "37": "1787476675216-product-20.jpg",
    "38": "1787476714254-product-21.jpg",
    "39": "1787476793064-product-22.jpg",
    "40": "1787476842600-product-23.jpg",
    "41": "1787476886794-product-24.jpg",
    "42": "1793002393541-Gemini_Generated_Image_2j6fyw2j6fyw2j6f.jpg",
    "43": "1793003811320-Gemini_Generated_Image_c2qoizc2qoizc2qo.jpg",
    "44": "1796495417808-Screenshot-2026-12-05-221517.png",
    "45": "1796498649016-Screenshot-2026-12-05-221141.png"
  };

  return (id, url, card = false) => {
    if (!Object.hasOwn(originals, id) || url !== prefix + originals[id]) return url;
    return '/images/catalog-v2/' + (card ? 'cards/' : '') + id + '.webp';
  };
})();

// Keep source URLs in the editor so moving an original photo to another
// position still uses its clean, locally watermarked version on the site.
catalogImage.sources = row => {
  const extras = Array.isArray(row.extra_image_urls) ? row.extra_image_urls : [];
  const valid = value => {
    if (typeof value !== 'string' || !/^(https:\/\/|\/(?!\/))/.test(value) ||
        /[\s\\"'<>]/.test(value)) return false;
    try {
      return new URL(value, 'https://chargerx.ge').protocol === 'https:';
    } catch {
      return false;
    }
  };
  return [...new Set([row.image_url, ...extras].filter(valid))];
};

if (typeof module !== 'undefined') module.exports = catalogImage;
