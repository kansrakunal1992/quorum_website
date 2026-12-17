// Run with: node --test tests/research.test.mjs   (Node 18+, no dependencies)
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { RESEARCH } from '../research-data.js'
import { renderListing, renderFile, renderMarkdown, renderSitemap, renderLlms, ORIGIN } from '../research.js'

const TAGS = ['Verified fact', 'Company claim', 'Analyst claim', 'Estimate', 'Gap']
test('every entry is complete and its PDF exists', () => {
  const slugs = new Set(), nums = new Set()
  for (const r of RESEARCH) {
    assert.ok(!slugs.has(r.slug) && !nums.has(r.number), 'unique slug and number'); slugs.add(r.slug); nums.add(r.number)
    assert.match(r.slug, /^[a-z0-9-]+$/)
    assert.ok(existsSync(new URL('../research-pdfs/' + r.pdf, import.meta.url)), 'pdf present: ' + r.pdf)
    assert.ok(r.seoTitle.length <= 70, 'seoTitle length'); assert.ok(r.seoDescription.length <= 170, 'seoDescription length')
    r.findings.forEach(f => assert.ok(TAGS.includes(f.tag), 'valid tag: ' + f.tag))
    assert.ok(r.checkpoints.length >= 1)
    r.checkpoints.forEach(c => { assert.match(c.date, /^\d{4}-\d{2}-\d{2}$/); assert.ok(c.falsifier && c.statement, 'checkpoint has a falsifier'); assert.ok(['open', 'right', 'wrong', 'void'].includes(c.status)) })
  }
})
test('pages render with canonical, JSON-LD and no product pitch', () => {
  for (const r of RESEARCH) {
    const html = renderFile(r)
    assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}/research/${r.slug}"`))
    assert.ok(html.includes('"@type":"Report"'))
    assert.ok(!/app\.quorumvault\.org|Bring a real decision|pricing|Book /i.test(html), 'no pitch/booking/pricing')
    assert.ok(renderMarkdown(r).includes(r.checkpoints[0].falsifier))
  }
  assert.ok(renderListing().includes('ItemList'))
  assert.ok(renderSitemap().includes('/research/' + RESEARCH[0].slug))
  assert.ok(renderLlms().includes('Decision Library'))
})
