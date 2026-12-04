// Keeps the FAQPage JSON-LD on the home and pricing pages identical to the visible FAQ.
// Run `node scripts/faq-jsonld.mjs` after editing a question or answer; `npm test` fails if they drift.
import { readFileSync, writeFileSync } from 'node:fs';

export const FAQ_PAGES = ['index.html', 'pricing/index.html'];
const START = '<!-- FAQ-JSONLD:START (generated from the visible FAQ by scripts/faq-jsonld.mjs) -->';
const END = '<!-- FAQ-JSONLD:END -->';

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const text = html => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, m => ENTITIES[m] ?? m).replace(/\s+/g, ' ').trim();

// Every <details class="qa"> on the page: summary is the question, .qa-a is the answer.
export function extractFaq(html) {
  const out = [];
  const re = /<details class="qa[^"]*"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="qa-a">([\s\S]*?)<\/div>\s*<\/details>/g;
  for (const m of html.matchAll(re)) out.push({ q: text(m[1]), a: text(m[2]) });
  return out;
}

export function buildJsonLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
  };
}

export function readJsonLd(html) {
  const m = html.match(/<script type="application\/ld\+json" data-faq-jsonld>([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]) : null;
}

export function inject(html) {
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error('FAQ-JSONLD markers not found');
  const json = JSON.stringify(buildJsonLd(extractFaq(html)), null, 1).replace(/</g, '\\u003c');
  return `${html.slice(0, a + START.length)}\n<script type="application/ld+json" data-faq-jsonld>\n${json}\n</script>\n${html.slice(b)}`;
}

if (process.argv[1] && process.argv[1].endsWith('faq-jsonld.mjs')) {
  for (const page of FAQ_PAGES) {
    const url = new URL(`../${page}`, import.meta.url);
    const html = readFileSync(url, 'utf8');
    const next = inject(html);
    if (next !== html) writeFileSync(url, next);
    console.log(`${page}: ${extractFaq(next).length} questions`);
  }
}
