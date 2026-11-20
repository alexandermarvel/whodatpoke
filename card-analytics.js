'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const locale = window.COLLECTOR_LOCALE;
  const rarity=window.CARD_RARITY;
  const money = new Intl.NumberFormat(locale.language, {style:'currency', currency:'USD'});
  const digits = new Intl.NumberFormat(locale.language, {maximumFractionDigits:1});
  const dates = new Intl.DateTimeFormat(locale.language, {month:'short', day:'numeric', year:'numeric', timeZone:'UTC'});
  const usd = cents => money.format(cents / 100);
  const date = day => dates.format(day * 86400000);
  const signed = (value, format) => value === 0 ? format(0) : (value > 0 ? '+' : '−') + format(Math.abs(value));
  const percent = value => signed(value, n => digits.format(n) + '%');
  const points = value => signed(value, n => digits.format(n) + ' pp');
  const tone = value => value > 0 ? 'is-up' : value < 0 ? 'is-down' : '';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normalized = value => String(value).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const names = {raw:'Raw',psa8:'PSA 8',psa9:'PSA 9',psa10:'PSA 10',tag10:'TAG 10',cgcPristine10:'CGC Pristine 10',bgsBlack10:'Beckett Black Label 10'};
  const finishes = {normal:'Normal',holofoil:'Holofoil',reverseholofoil:'Reverse holofoil',unlimited:'Unlimited non-holo',unlimitedholofoil:'Unlimited holo', '1stedition':'1st Edition non-holo','1steditionholofoil':'1st Edition holo','1steditionnormal':'1st Edition non-holo'};
  const modes = {
    trends:{title:'Market movers',sort:[['change','Price change (%)'],['dollars','Price change ($)'],['momentum','Momentum'],['relative','Change vs. set median'],['raw','Raw price']]},
    grades:{title:'Grade spreads',sort:[['spread','Price spread ($)'],['plus9','PSA 9 − Raw'],['multiple','Price multiple'],['raw','Raw price'],['psa9','PSA 9 guide'],['psa10','PSA 10 guide'],['compare','Comparison price']]},
    auction:{title:'Recorded auction comps',sort:[['spread','Sale spread ($)'],['multiple','Sale price multiple'],['compare','Comparison sale'],['sales','Number of recorded sales']]}
  };
  const pageSize = 35;
  const rules = $('analyticsRules');
  const inputIds = ['analyticsSearch','analyticsSet','analyticsFinish','analyticsWindow','analyticsDirection','analyticsCompare','analyticsBase','analyticsBoth','analyticsSort'];
  const modeButtons = [...document.querySelectorAll('[data-view]')];
  let data, inventory, benchmarks, results = [], page = 0, view = 'trends', descending = true;
  let windowIndex = 0;
  const ruleOptions = unavailable => Object.entries(names).map(([key,label]) =>
    `<option value="${key}">${label}${unavailable?.has(key) ? ' · no coverage' : ''}</option>`).join('');
  const endChange = (end,start) => (end - start) / start * 100;
  const med = sorted => (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
  const cardURL = id => locale.url(`card.html?id=${encodeURIComponent(id)}&edition=en`);
  const printName = item => item.detail[4] ? `${item.detail[4]} · ${finishes[item.finish]}` : finishes[item.finish] || item.finish;
  function artwork(item, width, height, lazy = false) {
    const card = {id:item.card.id, image:item.card.art ? `https://assets.tcgdex.net/en/${item.card.art}` : ''};
    const src = window.CARD_ARTWORK.image(card,'en','low');
    return src ? `<img src="${escape(src)}" ${window.CARD_ARTWORK.attributes(card,'en','low')} width="${width}" height="${height}" alt=""${lazy ? ' loading="lazy"' : ''}>` : '';
  }

  function prepare() {
    inventory = [];
    const setReturns = new Map();
    for (const [id,name,number,set,art,primary,variants,product] of data.rows) {
      const search = normalized([name,number,id,data.sets[set]?.[0]].join(' '));
      const card = {id,name,number,set,art,search,product};
      for (const [finish,detail] of Object.entries(variants)) {
        const primaryFinish = finish === primary;
        inventory.push({card,finish,detail,primary:primaryFinish});
        if (!primaryFinish) continue;
        detail[1].forEach((period,index) => {
          if (!period) return;
          const key = set + ':' + index;
          if (!setReturns.has(key)) setReturns.set(key, []);
          setReturns.get(key).push(endChange(period[1],period[3]));
        });
      }
    }
    benchmarks = new Map([...setReturns].filter(([,returns]) => returns.length >= 5)
      .map(([key,returns]) => [key,med(returns.sort((a,b) => a - b))]));
    const presentSets = new Set(inventory.map(({card}) => card.set));
    for (const [id,[name]] of Object.entries(data.sets).filter(([id]) => presentSets.has(id)).sort((a,b) => a[1][0].localeCompare(b[1][0]))) {
      $('analyticsSet').add(new Option(name,id));
    }
    for (const [key,label] of Object.entries(finishes)) {
      if (inventory.some(item => item.finish === key)) $('analyticsFinish').add(new Option(label,key));
    }
    $('analyticsAsOf').textContent = `Raw archive through ${date(Date.parse(data.asOf) / 86400000)}`;
    $('analyticsAsOf').dateTime = data.asOf;
  }

  function quote(item, key) {
    if (key === 'raw') return item.detail[0];
    return item.detail[view === 'auction' ? 3 : 2][key];
  }

  function activePriceKeys() {
    const keys = new Set(view === 'auction' ? [] : ['raw']);
    for (const item of inventory) {
      for (const key of Object.keys(item.detail[view === 'auction' ? 3 : 2])) keys.add(key);
    }
    return keys;
  }

  function addRule(key = 'raw') {
    const entry = document.createElement('div');
    entry.className = 'analytics-rule';
    entry.innerHTML = `<div class="analytics-rule-head"><select aria-label="Price rule metric">${ruleOptions()}</select>
      <button type="button" class="analytics-remove" aria-label="Remove price rule">×</button></div>
      <div class="analytics-bounds"><input type="number" min="0" step="0.01" inputmode="decimal" placeholder="Min" aria-label="Minimum price in USD">
      <input type="number" min="0" step="0.01" inputmode="decimal" placeholder="Max" aria-label="Maximum price in USD"></div>`;
    entry.querySelector('select').value = key;
    rules.append(entry);
  }

  function bounds() {
    return [...rules.children].flatMap(rule => {
      const key = rule.querySelector('select').value;
      const inputs = [...rule.querySelectorAll('input')];
      const [min,max] = inputs.map(input => input.value === '' ? null : Math.round(input.valueAsNumber * 100));
      const invalid = inputs.some(input => input.validity.badInput) || min < 0 || max < 0 || (min !== null && max !== null && min > max);
      rule.classList.toggle('invalid', invalid);
      inputs.forEach(input => input.setAttribute('aria-invalid',String(invalid)));
      return min === null && max === null && !invalid ? [] : [{key,min,max,invalid}];
    });
  }

  function setupMode(mode) {
    view = mode;
    descending = true;
    for (const button of modeButtons) button.setAttribute('aria-pressed',String(button.dataset.view === mode));
    $('analyticsTrendControls').hidden = mode !== 'trends';
    $('analyticsGradeControls').hidden = mode === 'trends';
    $('analyticsResultsTitle').textContent = modes[mode].title;
    $('analyticsSort').replaceChildren(...modes[mode].sort.map(([key,label]) => new Option(label,key)));
    rarity.addOptions($('analyticsSort'),locale.t);
    $('analyticsFinish').value = mode === 'trends' ? 'default' : 'any';
    $('analyticsBoth').checked = true;
    const available = activePriceKeys();
    const unavailable = new Set(Object.keys(names).filter(key => !available.has(key)));
    const options = ruleOptions(unavailable);
    $('analyticsCompare').innerHTML = options;
    $('analyticsBase').innerHTML = options;
    if (mode === 'auction') {
      $('analyticsCompare').querySelector('[value="raw"]').disabled = true;
      $('analyticsBase').querySelector('[value="raw"]').disabled = true;
    }
    $('analyticsCompare').value = 'psa10';
    $('analyticsBase').value = mode === 'auction' ? 'psa9' : 'raw';
    update();
  }

  function trendMetrics(item) {
    const entry = item.detail[1][windowIndex];
    if (!entry) return null;
    const [,end,,start,,previous] = entry;
    const change = endChange(end,start);
    const benchmark = benchmarks.get(item.card.set + ':' + windowIndex);
    return {entry,change,dollars:end - start,momentum:previous ? change - endChange(start,previous) : null,
      relative:benchmark == null ? null : change - benchmark,raw:item.detail[0]?.[0]};
  }

  function gradeMetrics(item, comparison, baseline) {
    const prices = item.detail[view === 'auction' ? 3 : 2];
    if (!Object.keys(prices).length) return null;
    const compare = quote(item,comparison)?.[0];
    const base = quote(item,baseline)?.[0];
    const paired = compare != null && base != null && comparison !== baseline;
    if ($('analyticsBoth').checked && !paired) return null;
    const raw = item.detail[0]?.[0], psa9 = prices.psa9?.[0];
    return {compare,base,spread:paired ? compare - base : null,multiple:paired ? compare / base : null,
      raw,psa9,psa10:prices.psa10?.[0],plus9:raw != null && psa9 != null ? psa9 - raw : null,
      sales:Object.values(prices).reduce((total,entry) => total + (entry[3] || 0),0)};
  }

  function update(resetPage = true) {
    if (resetPage) page = 0;
    const set = $('analyticsSet').value;
    const rawSearch = $('analyticsSearch').value.trim();
    const collectorNumber = rawSearch.match(/^#?(\d+)(?:\s*\/\s*(\d+))?$/);
    const search = collectorNumber ? [] : normalized(rawSearch).split(' ').filter(Boolean);
    const finish = $('analyticsFinish').value;
    const budget = bounds();
    const direction = $('analyticsDirection').value;
    const comparison = $('analyticsCompare').value;
    const baseline = $('analyticsBase').value;
    const sort = $('analyticsSort').value;
    windowIndex = data.windows.indexOf(Number($('analyticsWindow').value));
    const invalid = budget.some(rule => rule.invalid);
    results = invalid ? [] : inventory.flatMap(item => {
      if (set && item.card.set !== set || search.some(part => !item.card.search.includes(part))) return [];
      if (collectorNumber && (Number(item.card.number) !== Number(collectorNumber[1]) ||
        collectorNumber[2] && data.sets[item.card.set][2] !== Number(collectorNumber[2]))) return [];
      if (finish === 'default' && !item.primary || finish !== 'default' && finish !== 'any' && finish !== item.finish) return [];
      if (budget.some(({key,min,max}) => {
        const value = quote(item,key)?.[0];
        return value == null || min != null && value < min || max != null && value > max;
      })) return [];
      const metrics = view === 'trends' ? trendMetrics(item) : gradeMetrics(item,comparison,baseline);
      if (!metrics || view === 'trends' && (direction === 'up' && metrics.change <= 0 || direction === 'down' && metrics.change >= 0)) return [];
      return [{item,metrics}];
    });
    const byRarity=rarity.isSort(sort)&&rarity.comparator(sort,result=>result.item.card,()=>'en');
    results.sort((a,b) => {
      if(byRarity)return byRarity(a,b)||a.item.card.name.localeCompare(b.item.card.name);
      const left = a.metrics[sort], right = b.metrics[sort];
      if (left == null || right == null) return (left == null) - (right == null);
      return (descending ? right - left : left - right) || a.item.card.name.localeCompare(b.item.card.name);
    });
    $('analyticsOrder').hidden=Boolean(byRarity);
    $('analyticsOrder').textContent = descending ? '↓' : '↑';
    $('analyticsOrder').ariaLabel = descending ? 'Change sort to ascending' : 'Change sort to descending';
    $('analyticsOrder').title = $('analyticsOrder').ariaLabel;
    $('analyticsCoverage').textContent = view === 'trends' ? 'Dated raw snapshots · exact finish' :
      view === 'grades' ? 'PSA guide pilot · Base Set, Jungle and Fossil' : 'Source-linked sales · Base Set Charizard pilot';
    $('analyticsEmpty').textContent = invalid ? 'Enter a non-negative minimum and a maximum at or above it.' :
      view !== 'trends' && comparison === baseline && $('analyticsBoth').checked ? 'Choose two different price metrics.' :
      'No results with these filters and available prices. Try widening the range or changing the printing.';
    render();
  }

  function summary() {
    const amount = digits.format(results.length);
    const values = view === 'trends' ? results.map(row => row.metrics.change) : results.map(row => row.metrics.spread).filter(value => value != null);
    values.sort((a,b) => a - b);
    const positive = values.filter(value => value > 0).length;
    const negative = values.filter(value => value < 0).length;
    const middle = values.length ? med(values) : null;
    const stats = view === 'trends' ? [
      ['Matching printings',amount],['Median change',middle == null ? '—' : percent(middle),tone(middle)],
      ['Gainers',digits.format(positive),'is-up'],['Decliners',digits.format(negative),'is-down']
    ] : [
      ['Matching printings',amount],['Paired prices',digits.format(values.length)],
      ['Median spread',middle == null ? '—' : signed(middle,usd),tone(middle)],
      ['Largest spread',values.length ? signed(values.at(-1),usd) : '—',tone(values.at(-1))]
    ];
    $('analyticsSummary').innerHTML = stats.map(([label,value,style]) =>
      `<div><span>${label}</span><strong class="${style || ''}">${value}</strong></div>`).join('');
  }

  function columns() {
    if (view === 'trends') return [
      ['Raw', 'raw', usd],['Change', 'change', percent],['Change ($)', 'dollars', value => signed(value,usd)],
      ['Momentum','momentum',points],['Vs. set','relative',points]
    ];
    const compare = $('analyticsCompare').value, base = $('analyticsBase').value;
    const metrics = view === 'auction' ? [['Base sale','base',usd],['Comparison sale','compare',usd],['Recorded sales','sales',digits.format]] :
      [['Raw','raw',usd],['PSA 9','psa9',usd],['PSA 10','psa10',usd],
        ...(!['raw','psa9','psa10'].includes(base) ? [[names[base],'base',usd]] : []),
        ...(compare !== base && !['raw','psa9','psa10'].includes(compare) ? [[names[compare],'compare',usd]] : [])];
    return [...metrics,...(view === 'grades' && compare === 'psa10' && base === 'raw' ?
      [['PSA 9 − Raw','plus9',value => signed(value,usd)]] : []),
      [`${names[compare]} − ${names[base]}`,'spread',value => signed(value,usd)],
      ['Multiple','multiple',value => digits.format(value) + '×']];
  }

  function render() {
    summary();
    const cols = columns();
    $('analyticsHead').innerHTML = `<tr><th scope="col">Card / printing</th>${cols.map(([label]) => `<th scope="col">${label}</th>`).join('')}</tr>`;
    const lo = page * pageSize;
    const visible = results.slice(lo,lo + pageSize);
    $('analyticsRows').innerHTML = visible.map(({item,metrics},index) => {
      const {card} = item;
      const img = artwork(item,35,49,true);
      return `<tr><th scope="row"><button type="button" class="analytics-card" data-result="${lo + index}">${img}
        <span><strong>${escape(card.name)}</strong><small>${escape(data.sets[card.set]?.[0])} · #${escape(card.number)}</small>
        <small class="analytics-print">${escape(printName(item))}</small></span></button></th>
        ${cols.map(([,key,format]) => `<td class="${['change','dollars','momentum','relative','spread','plus9'].includes(key) ? tone(metrics[key]) : ''}">${metrics[key] == null ? '—' : format(metrics[key])}</td>`).join('')}</tr>`;
    }).join('');
    $('analyticsEmpty').hidden = !!visible.length;
    $('analyticsCount').textContent = visible.length ? `${digits.format(lo + 1)}–${digits.format(lo + visible.length)} of ${digits.format(results.length)} printings` : '0 printings';
    $('analyticsPrev').disabled = page === 0;
    $('analyticsNext').disabled = lo + pageSize >= results.length;
    $('analyticsExport').disabled = results.length === 0;
  }

  function inspect({item,metrics}) {
    const {card} = item;
    const prices = (view === 'auction' ? Object.keys(item.detail[3]) : Object.keys(names))
      .filter(key => quote(item,key))
      .map(key => {
        const [value,day,source,count] = quote(item,key);
        const label = key === 'raw' ? 'TCGCSV' : view === 'auction' ? 'Auction source' : 'PSA Price Guide';
        return `<li><span>${names[key]}</span><strong>${usd(value)}</strong><small>${date(day)}${count ? ` · ${count} recorded` : ''}</small>
          <a href="${escape(data.sources[source])}">${label} ↗</a></li>`;
      });
    const period = metrics.entry;
    let observations = '';
    if (period) {
      const observationsList = [[period[0],period[1]],[period[2],period[3]],[period[4],period[5]]].filter(([day]) => day != null).reverse();
      observations = `<h3>Raw price history</h3><div class="analytics-chart" id="analyticsChart"><span>Loading dated prices…</span></div>
        <h3>Trend inputs</h3><ol class="analytics-observations">${observationsList.map(([day,value]) => `<li><span>${date(day)}</span><strong>${usd(value)}</strong></li>`).join('')}</ol>`;
    }
    $('analyticsDetailBody').innerHTML = `<div class="analytics-detail-head">${artwork(item,74,103)}
      <div><h2 id="analyticsDetailName">${escape(card.name)}</h2><p>${escape(data.sets[card.set]?.[0])} · #${escape(card.number)}</p><p>${escape(printName(item))}</p></div></div>
      <ul class="analytics-quotes">${prices.join('')}</ul>${observations}
      <a class="analytics-record" data-card-edition="en" href="${escape(cardURL(card.id))}">Open card record ↗</a>`;
    $('analyticsDetail').showModal();
    if (period) void chart(item, period, $('analyticsChart'));
  }

  async function chart(item, [end, , start, , previous], region) {
    const bucket = await window.CARD_HISTORY.bucket(item.card.product);
    if (!region.isConnected) return;
    const began = previous ?? start;
    const observations = (bucket[item.card.product]?.[item.finish] || []).filter(([day]) => day >= began && day <= end);
    if (observations.length < 2) {
      region.textContent = 'This printing has no additional dated observations in the selected window.';
      return;
    }
    const prices = observations.map(([,value]) => value);
    const min = Math.min(...prices), max = Math.max(...prices);
    const width = 500, height = 128, pad = 10;
    const x = day => pad + (day - began) / (end - began) * (width - 2 * pad);
    const y = value => min === max ? height / 2 : height - pad - (value - min) / (max - min) * (height - 2 * pad);
    const line = observations.map(([day,value]) => `${x(day).toFixed(1)},${y(value).toFixed(1)}`).join(' ');
    const lastX = x(observations.at(-1)[0]), lastY = y(prices.at(-1));
    region.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(`${observations.length} dated observations from ${usd(prices[0])} to ${usd(prices.at(-1))}`)}">
      <defs><linearGradient id="analyticsPlotFill" x2="0" y2="1"><stop stop-color="#7fe6cf" stop-opacity=".27"/><stop offset="1" stop-color="#7fe6cf" stop-opacity="0"/></linearGradient></defs>
      <path d="M0 42H500 M0 84H500" stroke="#a7bdda" stroke-opacity=".16"/>
      <polygon points="${x(observations[0][0])},${height} ${line} ${lastX},${height}" fill="url(#analyticsPlotFill)"/>
      <polyline points="${line}" fill="none" stroke="#8ce9cd" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <circle cx="${lastX}" cy="${lastY}" r="3.5" fill="#8ce9cd"/>
    </svg><div><span>${date(observations[0][0])}</span><span>${date(observations.at(-1)[0])}</span></div>`;
  }

  function download() {
    const cols = columns();
    const csvCell = value => {
      const cell = String(value ?? '');
      return '"' + (typeof value === 'string' && /^[=+\-@\t\r\n]/.test(cell) ? "'" : '') + cell.replaceAll('"','""') + '"';
    };
    const quoteKeys = view === 'trends' ? ['raw'] : [...new Set([
      ...(view === 'grades' ? ['raw','psa9','psa10'] : []), $('analyticsBase').value, $('analyticsCompare').value
    ])];
    const headings = ['Card','Number','Expansion','Printing','Raw archive as of',...cols.map(([label]) => label),
      ...quoteKeys.flatMap(key => [names[key] + ' quote date', names[key] + ' source'])];
    const csv = [headings.map(csvCell).join(',')];
    for (const {item,metrics} of results) {
      const {card} = item;
      csv.push([card.name,card.number,data.sets[card.set]?.[0],printName(item),data.asOf,
        ...cols.map(([,key,format]) => {
          const value = metrics[key];
          if (value == null) return '';
          return format === usd || ['dollars','spread','plus9'].includes(key) ? value / 100 : Number(value.toFixed(4));
        }),
        ...quoteKeys.flatMap(key => {
          const price = quote(item,key);
          return price ? [new Date(price[1] * 86400000).toISOString().slice(0,10),data.sources[price[2]]] : ['',''];
        })
      ].map(csvCell).join(','));
    }
    const url = URL.createObjectURL(new Blob(['\uFEFF',csv.join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `whodatpoke-${view}-${data.asOf}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }

  function start() {
    data = window.CARD_ANALYTICS;
    prepare();
    addRule();
    for (const button of modeButtons) button.onclick = () => setupMode(button.dataset.view);
    for (const id of inputIds) {
      $(id).addEventListener(id === 'analyticsSearch' ? 'input' : 'change', () => update());
    }
    rules.oninput = () => update();
    rules.onclick = event => {
      const remove = event.target.closest('.analytics-remove');
      if (!remove) return;
      remove.closest('.analytics-rule').remove();
      update();
      $('analyticsAdd').focus();
    };
    $('analyticsAdd').onclick = () => { addRule(); rules.lastElementChild.querySelector('select').focus(); };
    $('analyticsFilterToggle').onclick = event => {
      const button = event.currentTarget;
      button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded') !== 'true'));
    };
    $('analyticsOrder').onclick = () => { descending = !descending; update(); };
    $('analyticsReset').onclick = () => {
      for (const [id,value] of Object.entries({analyticsSearch:'',analyticsSet:'',analyticsWindow:'30',analyticsDirection:'any'})) $(id).value = value;
      rules.replaceChildren();
      addRule();
      setupMode(view);
    };
    $('analyticsPrev').onclick = () => { page--; render(); };
    $('analyticsNext').onclick = () => { page++; render(); };
    $('analyticsExport').onclick = download;
    $('analyticsRows').onclick = event => {
      const button = event.target.closest('[data-result]');
      if (button) inspect(results[Number(button.dataset.result)]);
    };
    $('analyticsClose').onclick = () => $('analyticsDetail').close();
    $('analyticsDetail').onclick = event => { if (event.target === $('analyticsDetail')) event.target.close(); };
    for (const container of [$('analyticsRows'), $('analyticsDetailBody')]) {
      container.addEventListener('error', event => {
        if (event.target instanceof HTMLImageElement) event.target.hidden = true;
      }, true);
    }
    $('analyticsWorkspace').hidden = false;
    $('analyticsLoad').hidden = true;
    setupMode('trends');
  }
  const script = document.createElement('script');
  script.src = 'data/card-analytics.js';
  script.onload = start;
  script.onerror = () => { $('analyticsLoad').textContent = 'Price data could not be loaded. Refresh to try again.'; };
  document.head.append(script);
})();
