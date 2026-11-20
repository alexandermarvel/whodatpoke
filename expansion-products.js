'use strict';
(() => {
  const L = window.COLLECTOR_LOCALE;
  const V = window.CARD_VIEW;
  const esc = V.esc;
  const labels = {
    etb:['Elite Trainer Box','etb'], upc:['Ultra-Premium Collection','upc'], spc:['Super-Premium Collection','spc'],
    'pin-collection':['Pin Collection','pin-collection'], 'premium-collection':['Premium Collection','premium-collection'],
    'collection-box':['Collection Box','collection-box'], tin:['Tin','tin'], 'booster-bundle':['Booster Bundle','booster-bundle'],
    'booster-box':['Booster Box','booster-box'], 'booster-pack':['Booster Pack'], 'enhanced-box':['Booster Box','booster-box'],
    blister:['Blister Pack'], deck:['Starter Deck']
  };

  function promoPreview(promos) {
    if (!promos?.length) return '';
    const images = promos.map(promo => {
      const card = {id:promo.cardId,image:promo.image?.replace(/\/low\.webp$/,'')};
      const artwork = promo.image || (promo.cardId && V.image(card,'en','low'));
      return {...promo,artwork};
    });
    const promo = images.find(item => item.artwork) || images[0];
    const kind = promo.sample ? 'Example box topper' : promo.boxTopper ? (/^assets\/product-promos\/stamped-/.test(promo.image) ? 'Stamped box topper' : 'Box topper') : 'Included promo';
    const source = promo.cardId && !promo.boxTopper ? V.url(promo.cardId) : promo.source;
    const other = images.filter(item => item !== promo).map(item => item.name);
    return `<a class="product-promo" href="${esc(source)}" ${promo.cardId && !promo.boxTopper ? 'data-card-edition="en"' : 'target="_blank" rel="noopener"'}
      title="${esc([promo.name,...other].join(', '))}">
      ${promo.artwork ? `<img class="product-promo-photo" src="${esc(promo.artwork)}" alt="" width="90" height="126" loading="lazy">` : ''}
      <span class="product-promo-copy"><small>${esc(L.t(kind))}</small><strong data-no-translate>${esc(promo.name)}${other.length ? ` +${other.length}` : ''}</strong></span>
    </a>`;
  }

  function render(set) {
    const area = document.getElementById('expansionProducts');
    if (!area) return;
    const sets = window.EXPANSION_PRODUCT_DATA?.sets;
    const selected = L.edition === 'en' ? sets?.[set.id] : null;
    const owner = selected?.parent ? sets[selected.parent] : selected;
    const products = (owner?.products || []).filter(p => labels[p.type] && !window.PRODUCT_CUTOUTS?.[p.id]?.unavailable
      && !/build\s*(?:&|and)\s*battle|prerelease kit/i.test(p.name)).slice(0,4);
    if (!products.length) {
      area.hidden = true;
      area.replaceChildren();
      return;
    }
    const artwork = window.SET_ARTWORK?.sets[selected?.parent || set.id];
    const logo = !selected.parent && set.logo ? set.logo + '.webp' : artwork?.logo ? artwork.logo + '.webp' : artwork?.logoUrl;
    const title = owner.name || set.name;
    area.hidden = false;
    area.innerHTML = `<div class="product-strip-heading"><h2>Expansion products</h2>
      <span>${selected.parent ? `<a data-no-translate href="${esc(L.url('index.html?set='+selected.parent))}">${esc(title)}</a> · Parent release` : 'Selected releases · English edition'}</span></div>
      <div class="expansion-product-grid">${products.map(p => {
        const cutout = window.PRODUCT_CUTOUTS?.[p.id];
        const photo = cutout?.image || p.localImage || p.image;
        const [base,wordmark] = labels[p.type];
        const type = p.type === 'enhanced-box' && /enhanced booster/i.test(p.name) ? 'Enhanced Booster Box' : base;
        const promo = promoPreview(p.promos);
        const label = wordmark ? `<img class="product-type-wordmark" src="assets/product-labels/${wordmark}.webp" alt="${esc(type)}" loading="lazy">` :
          `<span class="product-type-text">${esc(L.t(type))}</span>`;
        return `<figure class="expansion-product" data-product-id="${esc(p.id)}" data-product-type="${esc(p.type)}" tabindex="0"
          style="--product-glow:${cutout?.glow || '#bba2ff'}">
          <div class="product-display${promo ? ' with-promo' : ''}">
            <img class="product-photo" src="${esc(photo)}" data-source-photo="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">
            ${promo}
          </div>
          <figcaption><span class="composite-product-label">${logo ? `<img class="product-set-wordmark" src="${esc(logo)}" alt="${esc(title)}" loading="lazy">` : `<span>${esc(title)}</span>`}${label}</span>
          <small class="product-specific" data-no-translate>${esc(p.name)}</small></figcaption>
        </figure>`;
      }).join('')}</div>`;
    area.querySelectorAll('img').forEach(img => img.addEventListener('error',() => {
      if (img.classList.contains('product-photo')) {
        if (!img.dataset.triedSource && img.dataset.sourcePhoto && img.getAttribute('src') !== img.dataset.sourcePhoto) {
          img.dataset.triedSource = 'true';
          img.src = img.dataset.sourcePhoto;
          return;
        }
        img.closest('figure').hidden = true;
        area.hidden = !area.querySelector('figure:not([hidden])');
      } else if (img.classList.contains('product-promo-photo')) {
        img.hidden = true;
      } else {
        img.replaceWith(Object.assign(document.createElement('span'),{className:'product-text-fallback',textContent:img.alt}));
      }
    }));
  }
  window.EXPANSION_PRODUCTS = {render};
})();
