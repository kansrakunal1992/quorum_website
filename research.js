/* Quorum Independent Research — server-rendered pages, sitemap, llms.txt.
   Everything is built from research-data.js, so a new file needs no new code.
   Pages are plain HTML with no JavaScript required to read them (search
   engines and AI crawlers see the full text on first load). */
import { RESEARCH } from './research-data.js'

export const ORIGIN = 'https://quorumvault.org'
const BRAND = 'Quorum Independent Research'
const TAGS = {
  'Verified fact': 'An audited statement, statutory or exchange filing, tribunal order, or dated primary document. Refers to the document, not to the truth of a benefit claimed inside it.',
  'Company claim': 'What the company says about itself. Not audited.',
  'Analyst claim': 'What a broker, rating agency or commentator asserts. Evidence the claim was made, not that it is right.',
  'Estimate': 'Quorum’s own arithmetic, with the inputs shown.',
  'Gap': 'What a rigorous review would need and the public record does not contain.',
}
const STATUS = { open: 'Open', right: 'We were right', wrong: 'We were wrong', void: 'Voided' }

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const fmt = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
const fileNo = (r) => 'Decision File No. ' + r.number
const urlOf = (r) => `${ORIGIN}/research/${r.slug}`
const pdfUrl = (r) => `${ORIGIN}/research-pdfs/${r.pdf}`
const sorted = () => [...RESEARCH].sort((a, b) => b.number - a.number)
const todayISO = () => new Date().toISOString().slice(0, 10)
const cpLabel = (c) => (c.status === 'open' && c.date < todayISO() ? 'Due, not yet scored' : STATUS[c.status] || 'Open')
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
export const findResearch = (slug) => RESEARCH.find((r) => r.slug === slug)

/* ── shared shell ─────────────────────────────────────────────────── */
const CSS = `
:root{--radius:14px;color-scheme:dark light}
[data-theme="dark"]{--bg:#05070d;--card:#0b1020;--line:#243658;--text:#e6edfb;--body:#c8d6f0;--muted:#9db3d6;--link:#e2c46e;--gold:#c9a84c;--chip:#121a30}
[data-theme="light"]{--bg:#f6f3ec;--card:#ffffff;--line:#b5bdcc;--text:#060d1c;--body:#1e2e48;--muted:#3a4f70;--link:#7a5510;--gold:#7a5510;--chip:#ece8de}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--body);font:17px/1.7 'DM Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--link);text-underline-offset:3px}
a:focus-visible,button:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:4px}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;background:var(--card);padding:8px 12px;z-index:9}
header.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;border-bottom:1px solid var(--line)}
.logo{font:500 20px 'Cormorant Garamond',Georgia,serif;letter-spacing:.2em;text-transform:uppercase;color:var(--text);text-decoration:none}
.logo span{color:var(--gold)}
.top nav{display:flex;align-items:center;gap:20px;font-size:15px}
.top nav a{color:var(--muted)}
.top nav a:hover{color:var(--text)}
#themeBtn{background:var(--card);border:1px solid var(--line);color:var(--text);border-radius:99px;width:40px;height:40px;font-size:16px;cursor:pointer}
main{max-width:720px;margin:0 auto;padding:40px 24px 72px}
main.wide{max-width:960px}
.crumbs{font-size:14px;color:var(--muted);margin-bottom:28px}
.crumbs a{color:var(--muted)}
.kicker{font-size:15px;font-weight:500;color:var(--gold);margin-bottom:12px}
h1{font:400 clamp(34px,6vw,54px)/1.08 'Cormorant Garamond',Georgia,serif;color:var(--text);letter-spacing:-.01em;margin-bottom:16px}
.sub{font:italic 400 clamp(19px,3vw,23px)/1.45 'Cormorant Garamond',Georgia,serif;color:var(--body);margin-bottom:28px}
h2{font:500 clamp(26px,4vw,32px)/1.2 'Cormorant Garamond',Georgia,serif;color:var(--text);margin:56px 0 16px}
h3{font:600 17px/1.4 'DM Sans',sans-serif;color:var(--text)}
p{margin-bottom:16px}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;margin:0 0 28px}
.facts div{background:var(--card);padding:14px 16px}
.facts dt{font-size:14px;color:var(--muted)}
.facts dd{font-size:16px;color:var(--text);font-weight:500}
.box{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px 22px;margin:20px 0}
.box p:last-child{margin-bottom:0}
.take{border-left:3px solid var(--gold);padding:4px 0 4px 18px;font:italic 400 22px/1.5 'Cormorant Garamond',Georgia,serif;color:var(--text);margin:24px 0}
ul.plain{padding-left:22px;margin-bottom:16px}ul.plain li{margin-bottom:8px}
.chip{display:inline-block;font-size:13.5px;font-weight:600;padding:2px 10px;border-radius:99px;background:var(--chip);color:var(--text);border:1px solid var(--line);white-space:nowrap}
.chip.gap{border-style:dashed}
.finding{padding:18px 0;border-top:1px solid var(--line)}
.finding:last-of-type{border-bottom:1px solid var(--line)}
.finding .src{font-size:14.5px;color:var(--muted);margin:6px 0 0}
.cp{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:22px;margin:16px 0}
.cp header{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;margin-bottom:10px}
.cp .when{font-size:15px;color:var(--muted)}
.cp .stmt{font:500 21px/1.4 'Cormorant Garamond',Georgia,serif;color:var(--text);margin-bottom:14px}
.cp dl div{margin-bottom:10px}.cp dt{font-size:14px;font-weight:600;color:var(--muted)}.cp dd{font-size:16px}
.cp.right,.cp.wrong{border-color:var(--gold)}
.btn{display:inline-block;padding:12px 20px;border-radius:10px;border:1px solid var(--gold);color:var(--text);background:var(--chip);text-decoration:none;font-weight:600;font-size:16px}
.btn:hover{background:var(--card)}
dl.legend dt{font-weight:600;color:var(--text);margin-top:12px}dl.legend dd{font-size:16px;color:var(--body)}
.list a.card{display:block;background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:22px;margin:14px 0;text-decoration:none;color:var(--body)}
.list a.card:hover,.list a.card:focus-visible{border-color:var(--gold)}
.card .no{font-size:14.5px;color:var(--gold);font-weight:600}
.card .t{font:500 28px/1.2 'Cormorant Garamond',Georgia,serif;color:var(--text);margin:4px 0 8px}
.card .m{font-size:15px;color:var(--muted);margin-top:10px;margin-bottom:0}
table.due{width:100%;border-collapse:collapse;font-size:16px}
table.due td,table.due th{padding:10px 8px;border-top:1px solid var(--line);text-align:left;vertical-align:top}
table.due th{font-size:14px;color:var(--muted)}
.nb{font-size:15px;color:var(--muted);border-top:1px solid var(--line);padding-top:18px;margin-top:40px}
footer.bot{border-top:1px solid var(--line);padding:28px 24px;display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;font-size:14.5px;color:var(--muted)}
footer.bot nav{display:flex;flex-wrap:wrap;gap:8px 20px}footer.bot a{color:var(--muted)}
@media(max-width:560px){body{font-size:17px}main{padding:28px 18px 56px}header.top{padding:12px 16px}.top nav{gap:12px;font-size:14px}table.due thead{display:none}table.due tr{display:block;border-top:1px solid var(--line);padding:10px 0}table.due td{display:block;border:0;padding:2px 0}}
@media print{#themeBtn,.top nav a{display:none}body{background:#fff;color:#000}}
`

function shell({ title, description, path, ogType = 'website', head = '', body, wide = false, extraNav = '' }) {
  const canonical = ORIGIN + path
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${canonical}" />
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
<meta property="og:site_name" content="Quorum" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:type" content="${ogType}" />
<meta property="og:url" content="${canonical}" />
<meta name="twitter:card" content="summary" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<link rel="alternate" type="text/plain" href="${ORIGIN}/llms.txt" title="llms.txt" />
${head}
<script>try{var t=localStorage.getItem('q-theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet" />
<!-- Meta Pixel Code (same as the other site pages) -->
<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1015465961468881');
fbq('track', 'PageView');
</script>
<style>${CSS}</style>
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="top">
  <a class="logo" href="/">Quoru<span>m</span></a>
  <nav aria-label="Primary">
    ${extraNav}<a href="/research">Research</a><a href="/decision-library">Decision Library</a>
    <button id="themeBtn" type="button" aria-label="Switch between light and dark mode">◐</button>
  </nav>
</header>
<main id="content" class="${wide ? 'wide' : ''}">
${body}
</main>
<footer class="bot">
  <span>© 2026 Quorum</span>
  <nav aria-label="Legal"><a href="/privacy">Privacy Policy</a><a href="/cookies">Cookie Policy</a><a href="/terms">Terms</a><a href="/security">Security &amp; Trust</a></nav>
</footer>
<script>
document.getElementById('themeBtn').addEventListener('click',function(){var h=document.documentElement,n=h.getAttribute('data-theme')==='dark'?'light':'dark';h.setAttribute('data-theme',n);try{localStorage.setItem('q-theme',n)}catch(e){}})
</script>
</body>
</html>`
}

const chip = (tag) => `<span class="chip${tag === 'Gap' ? ' gap' : ''}">${esc(tag)}</span>`

/* ── /research (listing) ──────────────────────────────────────────── */
export function renderListing() {
  const files = sorted()
  const due = RESEARCH.flatMap((r) => r.checkpoints.map((c) => ({ r, c }))).filter((x) => x.c.status === 'open').sort((a, b) => a.c.date.localeCompare(b.c.date))
  const desc = 'Evidence-backed decision files on real, named companies. Each reconstructs the decision as it was taken, tags every claim by source, and ends with dated checkpoints that can be proved wrong.'
  const cards = files.map((r) => {
    const open = r.checkpoints.filter((c) => c.status === 'open').length
    const next = r.checkpoints.filter((c) => c.status === 'open').sort((a, b) => a.date.localeCompare(b.date))[0]
    return `<a class="card" href="/research/${esc(r.slug)}?ref=research_list">
  <span class="no">${esc(fileNo(r))}</span>
  <h2 class="t" style="margin:4px 0 8px;font-size:28px">${esc(r.title)}</h2>
  <p style="margin:0">${esc(r.company)}: ${esc(r.decision)}.</p>
  <p class="m">Decision taken ${fmt(r.decisionDate)} · Published ${fmt(r.published)} · ${r.checkpoints.length} checkpoints, ${open} open${next ? ', next ' + fmt(next.date) : ''}</p>
</a>`
  }).join('\n')
  const dueRows = due.map(({ r, c }) => `<tr><td>${fmt(c.date)}</td><td><a href="/research/${esc(r.slug)}#checkpoint-${c.id}">${esc(r.company)}: ${esc(c.label)}</a></td><td>${esc(c.statement)}</td></tr>`).join('')
  const jsonld = ld({
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: BRAND, url: ORIGIN + '/research', description: desc, inLanguage: 'en',
    publisher: { '@type': 'Organization', name: 'Quorum', url: ORIGIN },
    mainEntity: { '@type': 'ItemList', itemListOrder: 'https://schema.org/ItemListOrderDescending', numberOfItems: files.length,
      itemListElement: files.map((r, i) => ({ '@type': 'ListItem', position: i + 1, url: urlOf(r), name: `${fileNo(r)}: ${r.title}` })) },
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Quorum', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: 'Research', item: ORIGIN + '/research' }] },
  })
  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Quorum</a> / Research</nav>
<p class="kicker">Real companies, named and checkable</p>
<h1>Independent research</h1>
<p class="sub">Decision files that reconstruct a real decision as it was taken, and end with dates on which we can be proved wrong.</p>
<p>Each file covers one decision by a named company. It is research, published independently, and meant to be attacked. Read it, disagree where it breaks, make your own prediction against ours, and come back on the checkpoint date to see who was right.</p>
<h2>How every file is built</h2>
<ul class="plain">
<li><strong>The decision is judged as it was taken.</strong> We use only what was knowable on the decision date, and never grade it by its outcome. A good decision can end badly and a poor one can end well.</li>
<li><strong>Every factual claim has a tag, a source and a date.</strong> Verified fact, Company claim, Analyst claim, Estimate or Gap. “Verified fact” applies to the document, never to the truth of a benefit claimed inside it.</li>
<li><strong>It argues with itself.</strong> Where Quorum’s council produced a view, the view is quoted, labelled as engine output rather than evidence, and challenged in writing.</li>
<li><strong>It ends with dated, falsifiable checkpoints.</strong> Each states the date, the source and the written condition under which we are wrong.</li>
</ul>
<div class="list" id="files"><h2>The files</h2>
${cards}
</div>
<h2>Checkpoints coming up</h2>
${due.length ? `<table class="due"><thead><tr><th>Date</th><th>Checkpoint</th><th>Statement</th></tr></thead><tbody>${dueRows}</tbody></table>` : '<p>No open checkpoints.</p>'}
<p class="nb">Looking for illustrative examples instead? The <a href="/decision-library?ref=research_list">Decision Library</a> holds twenty composite decisions. They carry no real company’s name and are teaching examples, not research on real firms.</p>
${jsonld}`
  return shell({ title: 'Independent Research: decision files on real companies | Quorum', description: desc, path: '/research', body, wide: true })
}

/* ── /research/:slug (one file) ───────────────────────────────────── */
export function renderFile(r) {
  const others = sorted().filter((x) => x.slug !== r.slug)
  const cite = `${BRAND}, ${fileNo(r)}: ${r.title}, ${fmt(r.published)}. ${urlOf(r)}`
  const jsonld = ld([
    {
      '@context': 'https://schema.org', '@type': 'Report', '@id': urlOf(r) + '#report',
      headline: `${r.title}: ${r.company}`, alternativeHeadline: r.subtitle, name: r.title,
      description: r.seoDescription, abstract: r.summary.join(' '),
      datePublished: r.published, dateModified: r.updated || r.published, inLanguage: 'en', isAccessibleForFree: true,
      temporalCoverage: `${r.decisionDate}/${r.published}`, keywords: r.keywords.join(', '),
      author: { '@type': 'Organization', name: 'Quorum', url: ORIGIN },
      publisher: { '@type': 'Organization', name: 'Quorum', url: ORIGIN },
      about: { '@type': 'Organization', name: r.company },
      isPartOf: { '@type': 'CollectionPage', name: BRAND, url: ORIGIN + '/research' },
      mainEntityOfPage: { '@type': 'WebPage', '@id': urlOf(r) }, url: urlOf(r),
      encoding: { '@type': 'MediaObject', contentUrl: pdfUrl(r), encodingFormat: 'application/pdf', name: `${r.title} (PDF, ${r.pages} pages)` },
    },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Quorum', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: 'Research', item: ORIGIN + '/research' },
      { '@type': 'ListItem', position: 3, name: fileNo(r), item: urlOf(r) } ] },
  ])
  const body = `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Quorum</a> / <a href="/research">Research</a> / ${esc(fileNo(r))}</nav>
<article>
<p class="kicker">${esc(BRAND)} · ${esc(fileNo(r))}</p>
<h1>${esc(r.title)}</h1>
<p class="sub">${esc(r.subtitle)}</p>
<dl class="facts">
<div><dt>Company</dt><dd>${esc(r.company)}</dd></div>
<div><dt>Decision taken</dt><dd><time datetime="${r.decisionDate}">${fmt(r.decisionDate)}</time></dd></div>
<div><dt>Published</dt><dd><time datetime="${r.published}">${fmt(r.published)}</time></dd></div>
<div><dt>Full file</dt><dd>${r.pages} pages, ${r.sources} sources</dd></div>
</dl>
<p><a class="btn" href="/research-pdfs/${esc(r.pdf)}" download>Download the full file (PDF, ${r.pages} pages)</a></p>
<div class="box" id="status"><p><strong>Status of this file.</strong> ${esc(r.disclosure)}</p></div>

<h2 id="summary">The short version</h2>
${r.summary.map((p) => `<p>${esc(p)}</p>`).join('\n')}
<p class="take">${esc(r.takeaway)}</p>

<h2 id="decision">The decision, and what was on the table</h2>
<p><strong>Question:</strong> ${esc(r.decision)}?</p>
<p>Alternatives actually available on ${fmt(r.decisionDate)}:</p>
<ul class="plain">${r.alternatives.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
<p><strong>What was not promised.</strong> ${esc(r.notPromised)}</p>

<h2 id="record">Where it stands on ${fmt(r.asOf)}</h2>
${r.findings.map((f) => `<div class="finding"><p style="margin:0 0 8px">${esc(f.text)}</p><p>${chip(f.tag)}</p><p class="src" style="margin-top:-8px">Source: ${esc(f.source)}</p></div>`).join('\n')}

<h2 id="checkpoints">Checkpoints: how to prove us wrong</h2>
<p>A checkpoint is not a forecast. It is a statement with a date and a written condition under which it is wrong. Check each one against the named source on its date.</p>
${r.checkpoints.map((c) => `<section class="cp ${esc(c.status)}" id="checkpoint-${c.id}" aria-labelledby="cp${c.id}h">
<header><h3 id="cp${c.id}h">Checkpoint ${c.id}: ${esc(c.label)}</h3><span class="chip">${esc(cpLabel(c))}</span></header>
<p class="when">Date: <time datetime="${c.date}">${fmt(c.date)}</time></p>
<p class="stmt">${esc(c.statement)}</p>
<dl>
<div><dt>Where it stands</dt><dd>${esc(c.baseline)}</dd></div>
<div><dt>What would prove it wrong</dt><dd>${esc(c.falsifier)}</dd></div>
<div><dt>What it does not prove</dt><dd>${esc(c.caveat)}</dd></div>
${c.result ? `<div><dt>Result${c.checkedOn ? ', checked ' + fmt(c.checkedOn) : ''}</dt><dd>${esc(c.result)}</dd></div>` : ''}
</dl></section>`).join('\n')}

<h2 id="council">The Quorum council’s view, and the challenge to it</h2>
<div class="box"><p><strong>Engine output, not evidence.</strong> This is Quorum’s decision engine, quoted as produced. No fact in this file rests on it.</p>
<p>“${esc(r.council.verdict)}”</p>
<p><strong>The challenge.</strong> ${esc(r.council.challenge)}</p></div>

<h2 id="tags">How to read the evidence tags</h2>
<dl class="legend">${Object.entries(TAGS).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>

<h2 id="cite">Cite this file</h2>
<p>${esc(cite)}</p>
<p>The full file contains the evidence register with every source URL and date. A plain-text version of this page is at <a href="/research/${esc(r.slug)}.md">/research/${esc(r.slug)}.md</a>.</p>
</article>
<p class="nb">More research: ${others.length ? others.map((o) => `<a href="/research/${esc(o.slug)}">${esc(fileNo(o))}: ${esc(o.title)}</a>`).join(' · ') + ' · ' : ''}<a href="/research">all files</a>. For illustrative composite decisions with no real company’s name, see the <a href="/decision-library?ref=research_file">Decision Library</a>.</p>
${jsonld}`
  return shell({
    title: r.seoTitle, description: r.seoDescription, path: `/research/${r.slug}`, ogType: 'article', body,
    head: `<link rel="alternate" type="text/markdown" href="${urlOf(r)}.md" /><link rel="alternate" type="application/pdf" href="${pdfUrl(r)}" />\n<meta property="article:published_time" content="${r.published}" /><meta property="article:modified_time" content="${r.updated || r.published}" />`,
  })
}

/* ── plain-text twin for AI agents: /research/:slug.md ────────────── */
export function renderMarkdown(r) {
  const L = []
  L.push(`# ${r.title}: ${r.company}`, '', `_${BRAND}, ${fileNo(r)}. Published ${fmt(r.published)}. Decision taken ${fmt(r.decisionDate)}._`, '', r.subtitle, '', `Canonical page: ${urlOf(r)}`, `Full PDF (${r.pages} pages, ${r.sources} sources): ${pdfUrl(r)}`, '')
  L.push('## Status', '', r.disclosure, '', '## Summary', '', ...r.summary.flatMap((p) => [p, '']), `> ${r.takeaway}`, '')
  L.push('## The decision', '', `Question: ${r.decision}?`, '', 'Alternatives available on the decision date:', ...r.alternatives.map((a) => `- ${a}`), '', `What was not promised: ${r.notPromised}`, '')
  L.push(`## Where it stands on ${fmt(r.asOf)}`, '', ...r.findings.map((f) => `- [${f.tag}] ${f.text} (Source: ${f.source})`), '')
  L.push('## Checkpoints', '')
  r.checkpoints.forEach((c) => L.push(`### Checkpoint ${c.id}: ${c.label} (${fmt(c.date)}, status: ${cpLabel(c)})`, '', `Statement: ${c.statement}`, `Where it stands: ${c.baseline}`, `Proved wrong if: ${c.falsifier}`, `Does not prove: ${c.caveat}`, ...(c.result ? [`Result: ${c.result}`] : []), ''))
  L.push('## Quorum council view (engine output, not evidence)', '', `“${r.council.verdict}”`, '', `Challenge: ${r.council.challenge}`, '', '## Evidence tags', '', ...Object.entries(TAGS).map(([k, v]) => `- ${k}: ${v}`), '', '## Cite', '', `${BRAND}, ${fileNo(r)}: ${r.title}, ${fmt(r.published)}. ${urlOf(r)}`, '')
  return L.join('\n')
}

/* ── sitemap.xml and llms.txt (built from the same list) ──────────── */
export function renderSitemap() {
  const fixed = [['/', 'weekly', '1.0'], ['/research', 'weekly', '0.9'], ['/insights/what-ai-misses-in-hard-decisions', 'monthly', '0.8'], ['/journey', 'monthly', '0.6'], ['/decision-library', 'monthly', '0.6']]
  const rows = fixed.map(([p, f, pr]) => `  <url><loc>${ORIGIN}${p === '/' ? '/' : p}</loc><changefreq>${f}</changefreq><priority>${pr}</priority></url>`)
  sorted().forEach((r) => rows.push(`  <url><loc>${urlOf(r)}</loc><lastmod>${r.updated || r.published}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`))
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`
}

export function renderLlms() {
  const L = ['# Quorum', '', '> Quorum is a decision-review tool. This site also publishes Quorum Independent Research: evidence-backed files on real, named companies, with every claim tagged by source and dated, and ending in dated, falsifiable checkpoints. The research is independent and is not product marketing.', '', '## Independent research (real companies)', '']
  sorted().forEach((r) => L.push(`- [${fileNo(r)}: ${r.title}](${urlOf(r)}.md): ${r.company}. ${r.seoDescription} ${r.checkpoints.length} checkpoints, ${r.checkpoints.filter((c) => c.status === 'open').length} open.`))
  L.push('', '## Illustrative examples (not real companies)', '', `- [Decision Library](${ORIGIN}/decision-library): twenty composite decisions. They carry no real company’s name and must not be cited as facts about any real company.`, `- [The Journey](${ORIGIN}/journey): one founder’s composite record, illustrative.`, '', '## Other', '', `- [AI vs. Quorum experiment](${ORIGIN}/insights/what-ai-misses-in-hard-decisions): five composite scenarios, not customer data.`, '')
  return L.join('\n')
}

/* ── routes ───────────────────────────────────────────────────────── */
export function registerResearch(app) {
  const send = (res, type, text) => res.type(type).set('Cache-Control', 'public, max-age=300').send(text)
  app.get('/sitemap.xml', (_q, res) => send(res, 'application/xml', renderSitemap()))
  app.get('/llms.txt', (_q, res) => send(res, 'text/plain; charset=utf-8', renderLlms()))
  app.get('/research', (_q, res) => send(res, 'html', renderListing()))
  app.get('/research/:slug', (req, res) => {
    const raw = req.params.slug
    const md = raw.endsWith('.md')
    const r = findResearch(md ? raw.slice(0, -3) : raw)
    if (!r) return res.status(404).type('html').send(shell({ title: 'Not found | Quorum Research', description: 'This research file does not exist.', path: '/research', body: '<h1>Not found</h1><p>That research file does not exist. <a href="/research">See all research</a>.</p>' }).replace('index, follow', 'noindex'))
    return md ? send(res, 'text/markdown; charset=utf-8', renderMarkdown(r)) : send(res, 'html', renderFile(r))
  })
}
