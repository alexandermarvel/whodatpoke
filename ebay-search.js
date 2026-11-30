'use strict';
(() => {
  // Public eBay Partner Network tracking values, not account credentials.
  const campaign = '5339258225';
  const singles = '183454';
  const tradingCards = '2536';
  const languages = { en:'English', de:'German', fr:'French', es:'Spanish', it:'Italian', pt:'Portuguese',
    ja:'Japanese', ko:'Korean', 'zh-cn':'Chinese', 'zh-tw':'Chinese', ru:'Russian', nl:'Dutch' };
  // Some accessories are listed as English, ungraded CCG singles. Match the
  // accessory wording, not generic terms such as “sleeve” or “binder”.
  const accessoryExclusions = ['-proxy','-custom','-"credit card"','-keychain','-"key chain"',
    '-"binder art"','-"binder page"','-"extended art binder"','-novelty','-replica','-decal','-sticker'];
  const editionExclusions = {
    de:['-Schlüsselanhänger','-Kreditkartenhülle','-Aufkleber'], fr:['-porte-clés','-autocollant'],
    es:['-llavero','-pegatina'], it:['-portachiavi','-adesivo'], pt:['-chaveiro','-porta-chaves','-adesivo'],
    ja:['-キーホルダー','-ステッカー'], ko:['-키링','-열쇠고리','-스티커'],
    'zh-cn':['-钥匙扣','-贴纸','-"Traditional Chinese"','-繁體中文'],
    'zh-tw':['-鑰匙圈','-貼紙','-"Simplified Chinese"','-简体中文','-簡體中文'],
    ru:['-брелок','-наклейка'], nl:['-sleutelhanger'],
  };
  const grades = {
    psa10: { grader:'Professional Sports Authenticator (PSA)' },
    tag10: { words:['(TAG10,"TAG 10")'] },
    cgcPristine10: { grader:'Certified Guaranty Company (CGC)', words:['Pristine'] },
    bgsBlack10: { grader:'Beckett Grading Services (BGS)', words:['"Black Label"'] }
  };
  const title = value => String(value ?? '').normalize('NFKC').replace(/["(),]/g,' ').replace(/\s+/g,' ').trim();
  const key = value => title(value).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const either = values => { const list = [...new Set(values.filter(Boolean))]; return list.length > 1 ? `(${list.join(',')})` : list[0] || ''; };
  const contains = (text,part) => key(part) && key(text).includes(key(part));
  const promoPrefixes = {svp:'SVP', swshp:'SWSH', smp:'SM', xyp:'XY', bwp:'BW', dpp:'DP', hsp:'HGSS'};

  function numberQuery(card,edition) {
    const id = title(card.localId);
    // The two punctuation-only Unown in Unseen Forces otherwise end up with
    // identical searches; eBay titles often spell the symbol out.
    if (id==='!') return either(['"!"','exclamation','Ausrufezeichen']);
    if (id==='?' || /^%3f$/i.test(id)) return either(['"?"','"question mark"','Fragezeichen','"point d’interrogation"']);
    if (!/^[\p{L}\p{N}/-]+$/u.test(id)) return '';
    const set = card.set || {}, total = Number(set.cardCount?.official);
    const prefix = edition === 'en' ? promoPrefixes[set.id?.toLowerCase()] : '';
    if (prefix && /^\d+$/.test(id)) return either([`${prefix}${id}`,`"${prefix} ${id}"`]);
    if (/^[a-z]+\d+$/i.test(id)) return either([id,`"${id.replace(/([a-z])(\d)/i,'$1 $2')}"`]);
    if (/^\d+$/.test(id) && Number.isInteger(total) && total > 0 && !/promo/i.test(set.name || '')) {
      const n = String(Number(id));
      const padded = String(total).padStart(3,'0');
      return either([`${id}/${total}`,`${n}/${total}`,`${n.padStart(3,'0')}/${padded}`]);
    }
    return id;
  }

  function printingQuery(card,index) {
    const printings = card.variants_detailed || [], v = printings[index];
    if (!v) return [];
    const subtype = key(v.subtype), finish = key(v.type), words = [];
    const stamps = Array.isArray(v.stamp) ? v.stamp.map(title).filter(Boolean) : [];
    const first = /^(?:1st|1re|first|erste)(?:edition|edicion)$/.test(subtype) || stamps.some(s=>/^(?:1st|1re|first|erste)(?:edition|edicion)$/.test(key(s)));
    const shadowless = ['shadowless','sansombre'].includes(subtype);
    const unlimited = ['unlimited','illimite'].includes(subtype);
    if (first) words.push('(1st,"First Edition","1re Édition")');
    // English Base Set first edition is already identified by its stamp (except
    // Machamp variants), and many sellers omit the word Shadowless for it.
    if (shadowless && (!first || card.id === 'base1-8')) words.push('Shadowless');
    if (!first && shadowless) words.push('-1st','-"First Edition"');
    if (unlimited && printings.some(x=>['shadowless','sansombre'].includes(key(x.subtype)))) words.push('-Shadowless','-1st','-"First Edition"');
    if (unlimited && printings.some(x=>key(x.subtype)==='19992000copyright')) words.push('-"1999-2000"');
    if (subtype === '19992000copyright') words.push('"1999-2000"');
    if (key(v.size) === 'jumbo') words.push('(Jumbo,Oversized)');
    else if (printings.some(x=>key(x.size)==='jumbo')) words.push('-Jumbo','-Oversized');
    if (key(v.foil) === 'cosmos') words.push('(Cosmos,Cosmic)');
    if (['reverse','reverseholo','reverseholofoil','holoinverse','reversefoil'].includes(finish)) words.push('Reverse');
    else if (printings.some(x=>key(x.type).includes('reverse')||key(x.type)==='holoinverse')) words.push('-Reverse','-"Holo Inverse"');
    for (const stamp of stamps) {
      const tag = key(stamp);
      if (/^(?:1st|1re|first|erste)(?:edition|edicion)$/.test(tag)) continue;
      if (tag === 'pokemoncenter') words.push('"Pokémon Center"');
      else words.push(`"${stamp.replaceAll('-',' ')}"`);
    }
    if (!stamps.length && printings.some(x=>(x.stamp || []).some(s=>key(s)==='pokemoncenter'))) words.push('-Stamped','-"Pokémon Center"');
    return words;
  }

  function search(words,category,channel,filters={}) {
    const url = new URL('https://www.ebay.com/sch/i.html');
    const p = url.searchParams;
    p.set('_nkw',words.filter(Boolean).join(' '));
    p.set('_sacat',category);
    p.set('LH_BIN','1');
    p.set('_sop','15'); // Price + shipping: lowest first (US).
    for (const [label,value] of Object.entries(filters)) if (value) p.set(label,value);
    for (const [label,value] of Object.entries({mkevt:'1',mkcid:'1',mkrid:'711-53200-19255-0',campid:campaign,toolid:'10001',customid:channel})) p.set(label,value);
    return url.href;
  }

  function card(record,edition,index=0,metric='market',channel='card-market') {
    const set = record.set || {};
    if (set.serie?.id==='tcgp' || /^P-[AB]$/.test(set.id || '') || /(?:^|\/)tcgp\//i.test(record.image || '') ||
      Object.hasOwn(window.CARD_ACQUISITION_DATA?.digital || {},set.id) || window.SET_IDENTIFIERS?.resolve(set).kind==='digital') return '';
    const name = title(record.name);
    if (!name) return '';
    const number = numberQuery(record,edition);
    const setName = title(set.name).replace(/^Pok[ée]mon TCG\s*/i,'').replace(/^Scarlet\s*&\s*Violet\s*[-–—:]\s*/i,'');
    const isNumberedPromo = /promo/i.test(setName) && /[a-z]/i.test(number);
    const grade = Object.hasOwn(grades,metric) ? grades[metric] : null;
    const filters = { _dcat:singles, Language:languages[edition], LH_ItemCondition:grade?'2750':'4000' };
    const variants = record.variants_detailed || [], finish = key(variants[index]?.type);
    const normal = ['normal','normale','regular','nonholo'];
    const holo = ['holo','holofoil'];
    // Only constrain Finish when Holo and Regular actually compete for the same number.
    if (normal.includes(finish) && variants.some(v=>holo.includes(key(v.type)))) filters.Finish = 'Regular';
    if (holo.includes(finish) && variants.some(v=>normal.includes(key(v.type)))) filters.Finish = 'Holo';
    if (grade) filters.Grade = '10';
    // eBay's web refinements encode spaces in both the aspect name and value twice.
    if (grade?.grader) filters['Professional%20Grader'] = encodeURIComponent(grade.grader).replace(/\(/g,'%28').replace(/\)/g,'%29');
    const words = [name,number,!isNumberedPromo && !contains(name,setName) ? setName : '',...printingQuery(record,index),
      ...(grade?.words || []),...accessoryExclusions,...(editionExclusions[edition] || [])];
    return search(words,singles,`${channel}-${grade ? metric : 'raw'}`,filters);
  }

  function product(product,edition,channel='expansion-product',setName='') {
    const name = title(product.name || product.title);
    if (!name) return '';
    const set = title(setName);
    const country = {ja:'Japanese',ko:'Korean','zh-cn':'Simplified Chinese','zh-tw':'Traditional Chinese'}[edition];
    const words = [!contains(name,'Pokémon')?'Pokémon':'',name,set&&!contains(name,set)?set:'',country&&!contains(name,country)?country:'','-empty','-proxy','-digital'];
    return search(words,tradingCards,channel);
  }

  window.EBAY_SEARCH = {card,product,rel:'noopener sponsored',disclosure:'We may earn a commission from qualifying eBay purchases.'};
})();
