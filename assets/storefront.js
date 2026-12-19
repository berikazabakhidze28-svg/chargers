// Prices, links and details are already in the response. Only enhance interactions.
(() => {
  const tools = document.querySelector('[data-shop-tools]');
  if (tools) {
    const search = tools.querySelector('[data-product-search]');
    const filters = tools.querySelectorAll('[data-filter]');
    const cards = [...document.querySelectorAll('.product-card')];
    const empty = document.querySelector('[data-empty]');
    function filterProducts() {
      const query = search.value.trim().toLowerCase();
      const category = tools.querySelector('.active').dataset.filter;
      for (const card of cards) {
        const matches = category === 'all' || card.dataset.category === category;
        card.hidden = !matches || !card.querySelector('h3').textContent.toLowerCase().includes(query);
      }
      empty.hidden = cards.some(card => !card.hidden);
    }
    filters.forEach(button => button.addEventListener('click', () => {
      filters.forEach(other => {
        other.classList.toggle('active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      filterProducts();
    }));
    search.addEventListener('input', filterProducts);
    tools.hidden = false;
    filterProducts();
  }

  const copy = document.querySelector('[data-copy-product-link]');
  if (!copy) return;
  copy.closest('.detail-share').hidden = false;
  copy.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(location.href);
      else {
        const field = document.createElement('textarea');
        field.value = location.href;
        document.body.append(field);
        field.select();
        document.execCommand('copy');
        field.remove();
      }
      const label = copy.querySelector('[data-copy-label]');
      label.hidden = true;
      const done = document.createElement('span');
      done.textContent = ({ ka: 'დაკოპირდა ✓', en: 'Copied ✓', ru: 'Скопировано ✓' })[document.documentElement.lang];
      copy.append(done);
      copy.disabled = true;
      setTimeout(() => { done.remove(); label.hidden = false; copy.disabled = false; }, 1800);
    } catch (error) {
      console.warn('ChargerX: product link could not be copied.', error);
    }
  });
})();
