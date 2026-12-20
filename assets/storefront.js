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

  const gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    const slides = gallery.querySelector('.gallery-slides');
    const strip = gallery.querySelector('.gallery-thumbs');
    const thumbs = [...strip.querySelectorAll('a')];
    const count = gallery.querySelector('.gallery-count');
    let current = 0;

    function show(index, scroll = true) {
      current = (index + thumbs.length) % thumbs.length;
      if (scroll) slides.scrollLeft = current * slides.clientWidth;
      thumbs.forEach((thumb, i) => {
        if (i === current) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      });
      const thumb = thumbs[current];
      strip.scrollLeft = thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2;
      count.textContent = `${current + 1} / ${thumbs.length}`;
    }
    slides.addEventListener('scroll', () => {
      const index = Math.round(slides.scrollLeft / slides.clientWidth);
      if (index !== current && thumbs[index]) show(index, false);
    });
    gallery.querySelectorAll('[data-step]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => show(current + Number(button.dataset.step)));
    });
    thumbs.forEach((thumb, i) => thumb.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(i);
    }));
    gallery.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
      if (strip.contains(event.target)) thumbs[current].focus({preventScroll:true});
    });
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
