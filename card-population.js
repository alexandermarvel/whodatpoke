'use strict';
(() => {
  const psaSearch = 'https://www.psacard.com/Pop/Search';
  const root = window.COLLECTOR_LOCALE;
  const gradeKeys = ['10','9','8.5','8','7.5','7','6.5','6','5.5','5','4.5','4','3.5','3','2.5','2','1.5','1','auth'];
  const gradeLabel = grade => grade === 'auth' ? 'Authentic' : `PSA ${grade}`;

  function printingKey(variant) {
    if (!variant?.type) return '';
    const stamps = [...new Set((variant.stamp || []).map(value => String(value).trim().toLowerCase()))].sort().join(',');
    return [variant.type,variant.subtype || '',variant.foil || '',variant.size || 'standard',stamps]
      .map(value => String(value).trim().toLowerCase()).join('|');
  }

  function lookup(card, index = 0, edition = root.edition) {
    const key = printingKey(card.variants_detailed?.[index]);
    if (!key) return null;
    return window.PSA_POPULATION?.records?.[`${edition}:${card.id}`]?.[key] || null;
  }

  function render(card, index, escape) {
    const setId = card.set?.id;
    if (setId === 'P-A' || setId in (window.CARD_ACQUISITION_DATA?.digital || {}) || card.set?.serie?.id === 'tcgp') return '';
    const variant = card.variants_detailed?.[index];
    const record = lookup(card,index);
    const groups = ['10','9','8',...(record?.total != null ? ['total'] : [])];
    const formatter = new Intl.NumberFormat(root.language);
    const format = value => value == null ? '—' : formatter.format(value);
    const t = label => escape(root.t(label));
    const numbers = groups.map(grade => `<div><dt>${grade === 'total' ? t('Total graded') : gradeLabel(grade)}</dt>
      <dd data-pop-grade="${grade}">${format(grade === 'total' ? record?.total : record?.grades[grade])}</dd></div>`).join('');
    const head = `<h3>${t('PSA Population')}</h3><dl class="population-summary">${numbers}</dl>`;
    if (!record) {
      const printing = [variant?.type,variant?.subtype,variant?.foil,...(variant?.stamp || [])].filter(Boolean).join(' ');
      const edition = root.editions[root.edition]?.name || '';
      const query = [card.set?.name, card.name, '#' + (card.localId || card.id), edition, printing].filter(Boolean).join(' ');
      return `<section class="population-panel" data-population="unavailable">${head}
        <p class="population-note">${t('Counts for this printing are unavailable here.')} <a href="${psaSearch}" target="_blank" rel="noopener">${t('Search PSA Population Report')} ↗</a></p>
        <p class="population-query" data-no-translate>${escape(query)}</p></section>`;
    }

    const gradeRows = gradeKeys.filter(grade => record.grades[grade] != null);
    const asOf = new Intl.DateTimeFormat(root.language,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(record.checked));
    const sources = record.sources.map(({url,grade,label}) =>
      `<a href="${escape(url)}" target="_blank" rel="noopener">${grade ? gradeLabel(grade) + ' · ' : ''}${t(label || 'PSA source')} ↗</a>`).join('');
    const breakdown = `<details><summary>${t('Grade breakdown and sources')}</summary>
      <dl class="population-breakdown">${gradeRows.map(grade =>
        `<div><dt>${t(gradeLabel(grade))}</dt><dd>${format(record.grades[grade])}</dd></div>`).join('')}</dl>
      <div class="population-sources">${sources}</div></details>`;
    return `<section class="population-panel" data-population="verified">${head}
      <p class="population-note">${t('PSA snapshot')} · <time datetime="${escape(record.checked)}">${asOf}</time>
      ${record.sources.length === 1 ? ` · <a href="${escape(record.sources[0].url)}" target="_blank" rel="noopener">${t(record.sources[0].label || 'PSA source')} ↗</a>` : ''}</p>
      ${breakdown}</section>`;
  }

  window.CARD_POPULATION = {render,lookup,printingKey};
})();
