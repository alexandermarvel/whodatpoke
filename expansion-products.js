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
      const artwork = promo.image || (promo.cardId && V.image(card,L.edition,'low'));
      return {...promo,artwork};
    });
    const promo = images.find(item => item.artwork) || images[0];
    const kind = promo.sample ? 'Example box topper' : promo.boxTopper ? (/^assets\/product-promos\/stamped-/.test(promo.image) ? 'Stamped box topper' : 'Box topper') : 'Included promo';
    const source = promo.cardId && !promo.boxTopper ? V.url(promo.cardId) : promo.source;
    const other = images.filter(item => item !== promo).map(item => item.name);
    return `<a class="product-promo" href="${esc(source)}" ${promo.cardId && !promo.boxTopper ? 'data-card-edition="'+esc(L.edition)+'"' : 'target="_blank" rel="noopener"'}
      title="${esc([promo.name,...other].join(', '))}">
      ${promo.artwork ? `<img class="product-promo-photo" src="${esc(promo.artwork)}" alt="" width="90" height="126" loading="lazy">` : ''}
      <span class="product-promo-copy"><small>${esc(L.t(kind))}</small><strong data-no-translate>${esc(promo.name)}${other.length ? ` +${other.length}` : ''}</strong></span>
    </a>`;
  }

  function render(set) {
    const area = document.getElementById('expansionProducts');
    if (!area) return;
    const E = window.EBAY_SEARCH;
    const sets = L.edition === 'en' ? window.EXPANSION_PRODUCT_DATA?.sets :
      window.CARD_EDITION_RELEASES?.[L.edition]?.sets;
    const selected = sets?.[set.id];
    const owner = selected?.parent ? sets[selected.parent] : selected;
    const products = (owner?.products || []).filter(p => labels[p.type] && !window.PRODUCT_CUTOUTS?.[p.id]?.unavailable
      && !/build\s*(?:&|and)\s*battle|prerelease kit/i.test(p.name)).slice(0,4);
    if (!products.length) {
      area.hidden = true;
      area.replaceChildren();
      return;
    }
    const artwork = L.edition==='en'?window.SET_ARTWORK?.sets[selected?.parent || set.id]:null;
    const recoveredLogo=L.edition==='en'?null:window.CARD_ARTWORK?.set(set,L.edition)?.logo;
    const logo = recoveredLogo || (!selected.parent && set.logo ? set.logo + '.webp' : artwork?.logo ? artwork.logo + '.webp' : artwork?.logoUrl);
    const title = owner.name || set.name;
    area.hidden = false;
    area.innerHTML = `<div class="product-strip-heading"><h2>Expansion products</h2>
      <span>${selected.parent ? `<a data-no-translate href="${esc(L.url('index.html?set='+selected.parent))}">${esc(title)}</a> · Parent release` : L.edition==='en'?'Selected releases · English edition':
        `${esc(L.t('Selected releases'))} · <span lang="${esc(L.editions[L.edition].language)}" data-no-translate>${esc(L.editions[L.edition].name)}</span>`}</span></div>
      ${E?`<p class="product-disclosure">${esc(L.t(E.disclosure))}</p>`:''}<div class="expansion-product-grid">${products.map(p => {
        const cutout = window.PRODUCT_CUTOUTS?.[p.id];
        const photo = cutout?.image || p.localImage || p.image;
        const [base,wordmark] = labels[p.type];
        const type = p.type === 'enhanced-box' && /enhanced booster/i.test(p.name) ? 'Enhanced Booster Box' : base;
        const promo = promoPreview(p.promos);
        const shop = E?.product(p,L.edition,'expansion-product',title);
        const label = wordmark && L.edition==='en' ? `<img class="product-type-wordmark" src="assets/product-labels/${wordmark}.webp" alt="${esc(type)}" loading="lazy">` :
          `<span class="product-type-text">${esc(L.t(type))}</span>`;
        return `<figure class="expansion-product" data-product-id="${esc(p.id)}" data-product-type="${esc(p.type)}"
          style="--product-glow:${cutout?.glow || '#bba2ff'}">
          <div class="product-display${promo ? ' with-promo' : ''}">
            <img class="product-photo" src="${esc(photo)}" data-source-photo="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">
            ${promo}
          </div>
          <figcaption><span class="composite-product-label">${logo ? `<img class="product-set-wordmark" src="${esc(logo)}" alt="${esc(title)}" loading="lazy">` : `<span>${esc(title)}</span>`}${label}</span>
          ${shop ? `<a class="product-specific product-shop" data-no-translate href="${esc(shop)}" target="_blank" rel="${E.rel}"
            aria-label="${esc(p.name+' · '+L.t('View on eBay'))}">${esc(p.name)} <span aria-hidden="true">↗</span></a>` : `<small class="product-specific" data-no-translate>${esc(p.name)}</small>`}${L.edition!=='en'&&p.source?
            `<a class="product-evidence" href="${esc(p.source)}" target="_blank" rel="noopener">${esc(L.t('Product source'))} ↗</a>`:''}</figcaption>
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
