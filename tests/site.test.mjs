import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FAQ_PAGES, extractFaq, buildJsonLd, readJsonLd } from '../scripts/faq-jsonld.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const home = read('index.html');

test('FAQPage JSON-LD matches the visible FAQ on each page', () => {
  for (const page of FAQ_PAGES) {
    const html = read(page);
    const faq = extractFaq(html);
    assert.ok(faq.length >= 6, `${page}: expected FAQ entries`);
    assert.deepEqual(readJsonLd(html), buildJsonLd(faq), `${page}: run node scripts/faq-jsonld.mjs`);
  }
});

test('every project the uptime check visits has a work card', () => {
  const rows = JSON.parse(read('data/projects.json'));
  for (const { id } of rows) assert.ok(home.includes(`data-project="${id}"`), `no card for ${id}`);
});

test('work cards each carry a status dot for app.js to light', () => {
  const cards = home.match(/<article class="[^"]*work-card[^"]*" data-project="[^"]+">[\s\S]*?<\/article>/g) || [];
  assert.equal(cards.length, 6);
  for (const c of cards) assert.match(c, /<span class="dot"><\/span>/);
});

test('concept builds are labelled as not clients', () => {
  const cards = home.match(/<article class="concept-card">[\s\S]*?<\/article>/g) || [];
  assert.equal(cards.length, 2);
  for (const c of cards) assert.match(c, /class="concept-label">Concept build — not a client</);
});

test('enquiry form keeps the fields app.js and the receiver expect', () => {
  assert.match(home, /<form id="enquiry"/);
  for (const id of ['name', 'biz', 'email', 'phone', 'msg', 'hss_ref']) {
    assert.match(home, new RegExp(`id="${id}" name="${id}"`), `missing field ${id}`);
  }
  assert.match(home, /id="send"/);
  assert.match(home, /id="form-msg"/);
});

test('placeholder price is marked wherever it is shown', () => {
  for (const page of FAQ_PAGES) {
    const html = read(page).replace(/<script type="application\/ld\+json"[\s\S]*?<\/script>/, '');
    const shown = (html.match(/£1,500/g) || []).length;
    const marked = (html.match(/<!-- PRICE-TBC/g) || []).length;
    assert.equal(marked, shown, `${page}: ${shown} prices, ${marked} PRICE-TBC markers`);
  }
});
