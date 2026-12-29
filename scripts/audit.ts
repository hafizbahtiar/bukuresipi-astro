// Offline checks on the built site, including the Cloudflare clean URLs.
import assert from 'node:assert/strict'
import { SITE, STORES } from '../src/i18n'

const pages = Array.from(new Bun.Glob('**/*.html').scanSync('dist'))
assert(pages.includes('index.html') && pages.includes('en.html'))
const sitemap = await Bun.file('dist/sitemap.xml').text()
const listed = new Set(Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]))
const found = new Set<string>()
let installs = 0

for (const file of pages) {
    const path = file === 'index.html' ? '/' : '/' + file.slice(0, -5)
    const page = await Bun.file('dist/' + file).text()
    const ids = new Set<string>()
    const links: string[] = []
    const elements = new Map<string, number>()
    const parser = new HTMLRewriter()
    const checks = ['h1', 'main', 'title', 'meta[name="description"]', 'meta[name="robots"]',
        'meta[name="referrer"][content="no-referrer"]', 'link[rel="canonical"]',
        'link[hreflang]', 'img:not([alt])', 'form', 'form[method="post"][hidden]']
    for (const selector of checks) {
        parser.on(selector, { element() { elements.set(selector, (elements.get(selector) ?? 0) + 1) } })
    }
    parser.on('*', { element(el) {
        const id = el.getAttribute('id')
        if (id) {
            assert(!ids.has(id), `${path}: duplicate id ${id}`)
            ids.add(id)
        }
        for (const attr of ['href', 'src', 'poster']) {
            const value = el.getAttribute(attr)
            if (value) links.push(value)
        }
        for (const size of el.getAttribute('srcset')?.split(',') ?? []) links.push(size.trim().split(' ')[0])
    } })
    await parser.transform(new Response(page)).text()
    const count = (selector: string) => elements.get(selector) ?? 0
    for (const key of checks.slice(0, 4)) assert.equal(count(key), 1, `${path}: ${key}`)
    assert.equal(count('img:not([alt])'), 0, path)
    assert.equal(count('form'), count('form[method="post"][hidden]'), path)
    if (count('meta[name="robots"]')) {
        assert(!page.includes('googletagmanager.com'), path)
        assert.equal(count('meta[name="referrer"][content="no-referrer"]'), 1, path)
        assert(page.includes('noindex'), path)
    } else {
        found.add(SITE + path)
        assert.equal(count('link[rel="canonical"]'), 1, path)
        assert.equal(count('link[hreflang]'), 3, path)
    }
    assert(!/coming soon|tidak lama lagi|sedang diuji|in testing|\/api\/v1\/testers/i.test(page), path)
    for (const match of page.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
        const data = JSON.parse(match[1])
        if (data['@type'] === 'MobileApplication') assert.equal(data.downloadUrl, STORES.play)
    }
    const expected = path === '/' || path === '/en' ? 3 : path.endsWith('/family/join') ? 1 : 0
    assert.equal(links.filter(link => link === STORES.play).length, expected, path)
    installs += expected
    for (const link of links) {
        if (link.startsWith('#')) assert(ids.has(link.slice(1)), `${path}: ${link}`)
        if (!link.startsWith('/')) continue
        const target = new URL(link, SITE).pathname
        const local = target === '/' ? 'index.html' : target.slice(1)
        assert(pages.includes(local + '.html') || await Bun.file('dist/' + local).exists(), `${path}: ${link}`)
    }
}
for (const file of ['index.html', 'en.html']) {
    // Google reads "bukuresipi" as a typo of "buku resepi": both home pages must say in plain words that it is an app.
    const page = await Bun.file('dist/' + file).text()
    assert.match(page, /<title>Bukuresipi \| (App|Aplikasi) /, file)
    assert.match(page, /<p class="lead"[^>]*>Bukuresipi (is a free Android app|ialah aplikasi Android percuma) /, file)
}
assert.deepEqual(found, listed)
console.log(`${pages.length} pages, ${listed.size} sitemap entries, ${installs} Google Play links checked`)
