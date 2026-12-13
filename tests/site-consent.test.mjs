// Run with: node --test tests/site-consent.test.mjs   (Node 18+, no dependencies)
// The website's cookie banner (Essential only / Accept all), the shared choice cookie, the phone start button and the
// anonymous visit/click counter. The consent code is lifted out of index.html and run against small stand-ins for the browser.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const server = readFileSync(new URL('../server.js', import.meta.url), 'utf8')

function consentSource() {
  const a = html.indexOf("const CONSENT_KEY = 'quorum_cookie_consent'")
  const b = html.indexOf('/* Show banner after 900 ms on first visit', a)
  const end = html.indexOf('})()\n', b) + 5
  assert.ok(a > 0 && b > a && end > b, 'consent block found')
  return html.slice(a, end)
}

// A tiny browser: localStorage, document.cookie, location, a banner element, and setTimeout.
function browser({ host = 'quorumvault.org', protocol = 'https:', cookie = '', storage = {} } = {}) {
  const jar = new Map(cookie ? cookie.split('; ').map(p => p.split(/=(.*)/s).slice(0, 2)) : [])
  const written = []
  const store = { ...storage }
  const banner = { style: {}, classList: { add() {}, remove() {} } }
  const timers = []
  const ctx = {
    location: { hostname: host, protocol },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v) } },
    document: {
      get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join('; ') },
      set cookie(str) { written.push(str); const [kv] = str.split(';'); const i = kv.indexOf('='); jar.set(kv.slice(0, i), kv.slice(i + 1)) },
      getElementById: id => (id === 'cookieBanner' ? banner : null),
    },
    requestAnimationFrame: f => f(),
    setTimeout: (f, ms) => { timers.push({ f, ms }); return timers.length },
    JSON, Date, encodeURIComponent, decodeURIComponent, RegExp, Array, Map,
  }
  vm.createContext(ctx)
  vm.runInContext(consentSource() + '\n;globalThis.__api = { getConsent, setCookieConsent, showBanner }', ctx)
  return { ctx, api: ctx.__api, store, written, jar, banner, timers }
}

test('first visit with no choice anywhere: the banner is scheduled and nothing is written', () => {
  const b = browser()
  assert.equal(b.timers.length, 1)
  assert.equal(b.timers[0].ms, 900)
  assert.deepEqual(b.store, {})
  assert.deepEqual(b.written, [])
})

test('Essential only saves functional:false locally and in the shared cookie on the parent domain', () => {
  const b = browser()
  b.api.setCookieConsent('essential')
  assert.deepEqual(JSON.parse(b.store.quorum_cookie_consent).prefs, { functional: false })
  const c = b.written.at(-1)
  assert.match(c, /^quorum_cookie_consent=/)
  assert.match(c, /Domain=\.quorumvault\.org/)
  assert.match(c, /Max-Age=31536000/)
  assert.match(c, /SameSite=Lax/)
  assert.match(c, /Secure/)
  const shared = JSON.parse(decodeURIComponent(c.split(';')[0].split('=')[1]))
  assert.equal(shared.functional, false)
  assert.deepEqual(Object.keys(shared).sort(), ['analytics', 'functional', 'ts'])
})

test('Accept all saves functional:true', () => {
  const b = browser()
  b.api.setCookieConsent('all')
  assert.equal(JSON.parse(b.store.quorum_cookie_consent).level, 'all')
  const shared = JSON.parse(decodeURIComponent(b.written.at(-1).split(';')[0].split('=')[1]))
  assert.equal(shared.functional, true)
})

test('anything other than "all" is treated as Essential only (the safe default)', () => {
  const b = browser()
  b.api.setCookieConsent('custom')
  assert.equal(JSON.parse(b.store.quorum_cookie_consent).level, 'essential')
})

test('a choice already made in the app is adopted quietly: no banner, nothing written back', () => {
  const val = encodeURIComponent(JSON.stringify({ functional: true, analytics: true, ts: 1 }))
  const b = browser({ cookie: `quorum_cookie_consent=${val}` })
  assert.equal(b.timers.length, 0)
  assert.equal(JSON.parse(b.store.quorum_cookie_consent).level, 'all')
  assert.deepEqual(b.written, [])
})

test('a tampered or malformed shared cookie is ignored (the banner shows, Essential only applies)', () => {
  for (const bad of ['quorum_cookie_consent=garbage', `quorum_cookie_consent=${encodeURIComponent('{"functional":"yes"}')}`]) {
    const b = browser({ cookie: bad })
    assert.equal(b.timers.length, 1)
    assert.deepEqual(b.store, {})
  }
})

test('off the real domain (localhost, preview) the cookie is host-only and cannot reach production', () => {
  for (const host of ['localhost', 'quorum-site.up.railway.app', 'quorumvault.org.evil.com', 'notquorumvault.org']) {
    const b = browser({ host })
    b.api.setCookieConsent('all')
    assert.doesNotMatch(b.written.at(-1), /Domain=/, host)
  }
})

test('on a local http page the cookie is not marked Secure (so it still works in development)', () => {
  const b = browser({ host: 'localhost', protocol: 'http:' })
  b.api.setCookieConsent('essential')
  assert.doesNotMatch(b.written.at(-1), /Secure/)
})

test('the banner has exactly two choices, Essential only first, and no preferences screen is left behind', () => {
  const a = html.indexOf('<div id="cookieBanner"')
  const banner = html.slice(a, html.indexOf('<script>', a))
  assert.equal((banner.match(/<button/g) || []).length, 2)
  assert.ok(banner.indexOf("setCookieConsent('essential')") < banner.indexOf("setCookieConsent('all')"))   // the default choice is first
  assert.match(banner, /setCookieConsent\('essential'\)/)
  assert.match(banner, /setCookieConsent\('all'\)/)
  for (const gone of ['cookiePrefsModal', 'openCookiePrefs', 'savePrefs', 'Manage Preferences', 'Reject Non-Essential', 'cprefs']) {
    assert.ok(!html.includes(gone), gone + ' should be gone')
  }
})

test('the banner no longer claims there is no advertising or third-party tracking (the page loads the Meta Pixel)', () => {
  const a = html.indexOf('<div id="cookieBanner"')
  const banner = html.slice(a, html.indexOf('<script>', a))
  assert.doesNotMatch(banner, /No advertising|third-party tracking/i)
})

test('on phones the banner is a compact bar and the start action is the always-visible top button', () => {
  assert.match(html, /@media \(max-width: 600px\) \{\s*\.cookie-banner \{ padding: 10px 14px calc\(10px \+ env\(safe-area-inset-bottom/)
  assert.match(html, /\.cookie-banner-title \{ display: none; \}/)
  const nav = html.slice(html.indexOf('<nav id="nav">'), html.indexOf('</nav>'))
  assert.match(nav, /<a class="btn-request-mobile"[^>]*href="https:\/\/app\.quorumvault\.org\?[^"]*utm_content=nav_mobile"[^>]*>Bring a decision/)
  assert.doesNotMatch(nav, /openModal\(\)">Get access →/)   // the phone button no longer opens the pilot form
})

test('the pilot form is still reachable on phones (hero and contact buttons are unchanged)', () => {
  assert.match(html, /onclick="openModal\('founder'\)" data-track="cta_hero_pilot"/)
  assert.match(html, /data-cta="contact_access" onclick="openModal\(\)"/)
})

test('visit and click counting is anonymous: no storage, no cookie, no id, simple request to our own events endpoint', () => {
  const a = html.indexOf('FIRST-PARTY VISIT / CLICK COUNTS')
  const code = html.slice(a, html.indexOf('</script>', a))
  assert.match(code, /https:\/\/app\.quorumvault\.org\/api\/events/)
  assert.doesNotMatch(code, /localStorage|sessionStorage|document\.cookie|deviceId|device_id/)
  assert.match(code, /text\/plain;charset=UTF-8/)
  assert.match(code, /credentials: 'omit'/)
  assert.match(code, /siteBeacon\('site_view'\)/)
  assert.match(code, /siteBeacon\('site_cta_click'/)
})

test('every link from the page to the app carries a placement tag, so each button can be told apart', () => {
  const links = [...html.matchAll(/href="(https:\/\/app\.quorumvault\.org[^"]*)"/g)].map(m => m[1])
  assert.ok(links.length >= 15)
  const untagged = links.filter(l => !/utm_content=/.test(l))
  assert.deepEqual(untagged, [])
})

test('the Meta Pixel is untouched', () => {
  assert.match(html, /fbq\('init', '1015465961468881'\)/)
  assert.match(html, /fbq\('track', 'PageView'\)/)
  assert.match(html, /fbq\('trackCustom', eventName\)/)
})

test('the cookie policy names the shared cookie and the anonymous counter, and no longer says the app uses no cookies', () => {
  assert.match(server, /one small cookie on quorumvault\.org/)
  assert.match(server, /anonymous counter/)
  assert.doesNotMatch(server, /does not use traditional HTTP cookies/)
})

test('every scenario link points at a scenario that exists in the app (an unknown one opens a blank box)', () => {
  // Slugs in the app's lib/post-scenarios.ts as of 11 Dec 2026. If the app adds or renames one, update this list with it.
  const appSlugs = ['raise_or_bootstrap', 'hire_senior_leader', 'new_market', 'add_cofounder', 'change_pricing', 'sell_or_scale',
    'job_offers', 'move_city', 'co_founder', 'ask_for_raise', 'buy_or_rent', 'side_project', 'move_in', 'study_abroad', 'hire_first']
  const used = [...new Set([...html.matchAll(/\?scenario=([a-z0-9_-]+)/g)].map(m => m[1]))]
  assert.ok(used.length >= 7)
  assert.deepEqual(used.filter(s => !appSlugs.includes(s)), [])
})
