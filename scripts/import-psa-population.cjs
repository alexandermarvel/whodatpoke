// Import a population export after verifying its card and printing crosswalk.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const args = process.argv.slice(2);
assert(args.length === 1 || (args.length === 2 && args[1] === '--write'),
  'Usage: node scripts/import-psa-population.cjs <matched-snapshots.json> [--write]');
const root = path.resolve(__dirname,'..');
const output = path.join(root,'data/psa-population.js');
global.window = {};
require(path.join(root,'card-population.js'));
require(output);
const records = window.PSA_POPULATION.records;
const rows = JSON.parse(fs.readFileSync(args[0],'utf8'));
assert(Array.isArray(rows) && rows.length, 'Expected an array of matched printing snapshots');

const keyPattern = /^(?:10|9|[1-8](?:\.5)?|auth)$/;
const integer = value => Number.isSafeInteger(value) && value >= 0;
const word = value => typeof value === 'string' && Boolean(value.trim()) && /^[^|,\r\n]+$/.test(value);
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
let imported = 0;
let ignored = 0;
const seen = new Set();
for (const input of rows) {
  const {edition,cardId,printing,checked,grades,total,sources} = input;
  assert(typeof edition === 'string' && /^[a-z]{2}(?:-[a-z]{2})?$/.test(edition), 'Invalid card edition');
  assert(typeof cardId === 'string' && /^[a-z\d.-]{1,100}$/i.test(cardId), 'Invalid catalog card ID');
  const id = `${edition}:${cardId}`;
  assert(word(printing?.type) && word(printing.size), `${id}: explicit type and size are required`);
  assert([printing.foil,printing.subtype].every(value => value == null || value === '' || word(value)), `${id}: invalid printing`);
  assert(Array.isArray(printing.stamp) && printing.stamp.every(word), `${id}: supply exact stamps or []`);
  const key = window.CARD_POPULATION.printingKey(printing);
  assert(!seen.has(`${id}:${key}`), `${id}: duplicate printing in this import`);
  seen.add(`${id}:${key}`);
  assert(typeof checked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(checked) &&
    new Date(checked).toISOString().slice(0,10) === checked, `${id}: invalid checked date`);
  assert(grades && Object.entries(grades).length && Object.entries(grades).every(([grade,count]) =>
    keyPattern.test(grade) && integer(count)), `${id}: grade counts must be exact non-negative integers`);
  if (total != null) assert(integer(total) && total >= Object.values(grades).reduce((a,b) => a + b,0), `${id}: invalid reported total`);
  assert(Array.isArray(sources) && sources.length, `${id}: missing population source`);
  const links = sources.map(({url,grade,label}) => {
    const link = new URL(url);
    assert(link.protocol === 'https:' && !link.username && !link.password, `${id}: invalid source URL`);
    assert(grade == null || Object.hasOwn(grades,grade), `${id}: unknown source grade`);
    return {url:link.href,...(grade == null ? {} : {grade:String(grade)}),...(label ? {label:String(label)} : {})};
  });
  const record = {checked,grades,sources:links,...(total == null ? {} : {total})};
  const previous = records[id]?.[key];
  if (previous?.checked > checked || (previous && same(previous,record))) { ignored++; continue; }
  assert(!previous || previous.checked !== checked, `${id}: conflicting snapshots for the same date`);
  (records[id] ||= {})[key] = record;
  imported++;
}

if (args.includes('--write')) {
  const temporary = `${output}.${process.pid}.tmp`;
  fs.writeFileSync(temporary,`// Exact-printing PSA population snapshots. See docs/psa-population.md.\nwindow.PSA_POPULATION = ${JSON.stringify({records},null,2)};\n`,{flag:'wx'});
  fs.renameSync(temporary,output);
}
console.log(`${imported} accepted, ${ignored} already current. ${args.includes('--write') ? 'Population data updated.' : 'Validation only.'}`);
