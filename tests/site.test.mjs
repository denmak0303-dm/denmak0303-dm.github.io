import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

const root = new URL('../docs/', import.meta.url)
const origin = 'https://denmak0303-dm.github.io'
const locales = { en: '/', de: '/de/', ru: '/ru/' }
const policies = ['privacy/', 'copyright/', 'data-policy/']
const sections = ['', 'articles/', 'articles/subscription-revenue/', 'articles/tool-routing/', 'about/', 'projects/', ...policies]
const xProfile = 'https://x.com/makagonovdenis'
const references = {
  'privacy/': [
    'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection',
    'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
    'https://www.datenschutz-berlin.de/buergerinnen-und-buerger/beschwerde/',
    'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679',
    'https://x.com/en/privacy'
  ],
  'copyright/': ['https://docs.github.com/en/site-policy/github-terms/github-terms-of-service']
}

function listFiles(dir, prefix = '/') {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = prefix + entry.name
    return entry.isDirectory() ? listFiles(new URL(entry.name + '/', dir), path + '/') : [path]
  })
}

const files = new Set(listFiles(root))
const pages = new Map([...files].filter(path => path.endsWith('.html')).map(path => [
  path, readFileSync(new URL(path.slice(1), root), 'utf8')
]))

function attributes(tag) {
  const result = {}
  for (const [, name, double, single, plain] of tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    result[name.toLowerCase()] = (double ?? single ?? plain).replaceAll('&amp;', '&')
  }
  return result
}

const tags = new Map([...pages].map(([path, html]) => [
  path, (html.match(/<[a-z][^>]*>/gi) ?? []).map(attributes)
]))

for (const [lang, prefix] of Object.entries(locales)) {
  for (const section of sections) {
    const route = prefix + section
    test(route + ' has local policy links and no private contact details', () => {
      const html = pages.get(route + 'index.html')
      const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1]
      for (const policy of policies) assert.ok(footer?.includes('href="' + prefix + policy + '"'))
      assert.doesNotMatch(html, /impressum|mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)
      for (const url of references[section] ?? []) assert.ok(html.includes('href="' + url + '"'))
      if (section === 'projects/' || section === 'articles/subscription-revenue/') {
        assert.ok(html.includes('href="' + prefix + 'data-policy/#subscriptions"'))
      }
      if (section === 'copyright/') {
        for (const item of ['inter', 'manrope', 'icons']) assert.ok(html.includes('/assets/' + item + '-LICENSE.txt'))
      }
    })
    test(route + ' has a localized page and matching metadata', () => {
      const html = pages.get(route + 'index.html')
      assert.ok(html, 'Missing ' + route + 'index.html')
      assert.equal(attributes(html.match(/<html\b[^>]*>/i)?.[0] ?? '').lang, lang)
      const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]
      assert.ok(head, 'Missing head')
      const links = (head.match(/<link\b[^>]*>/gi) ?? []).map(attributes)
      assert.deepEqual(links.filter(a => a.rel === 'canonical').map(a => a.href), [origin + route])
      for (const [locale, base] of Object.entries(locales)) {
        const alternates = links.filter(a => a.rel === 'alternate' && a.hreflang === locale)
        assert.deepEqual(alternates.map(a => a.href), [origin + base + section], 'Alternate for ' + locale)
      }
    })
  }
}

for (const [path, html] of pages) {
  test(path + ' contains no draft markers, employer names or unapproved channels', () => {
    assert.doesNotMatch(html, /planner[\s-]*5d|linkedin|youtube|youtu\.be|telegram|\bt\.me\/|twitter\.com|facebook\.com|instagram\.com/i)
    assert.doesNotMatch(html, /\{\{[^{}]+\}\}|\$\{[^{}]+\}|__[A-Z][A-Z_0-9]+__|\b(?:TODO|FIXME|TBD|undefined)\b|lorem ipsum|example\.(?:org|com|net)\b/i)
  })

  test(path + ' resolves its links, assets and fragment identifiers', () => {
    const base = origin + path.replace(/index\.html$/, '')
    for (const tag of tags.get(path)) {
      for (const ref of [tag.href, tag.src]) {
        if (ref === undefined || /^(?:data|blob|javascript):/i.test(ref)) continue
        assert.ok(ref.trim(), 'Empty link or asset reference')
        const url = new URL(ref, base)
        if (url.origin !== origin) {
          const policy = policies.find(section => path.endsWith('/' + section + 'index.html'))
          assert.ok(!tag.src && (url.href === xProfile || references[policy]?.includes(url.href)), 'Unexpected external URL ' + ref)
          continue
        }
        const pathname = decodeURIComponent(url.pathname)
        const target = files.has(pathname) ? pathname : pathname.replace(/\/?$/, '/index.html')
        assert.ok(files.has(target), 'Missing target for ' + ref)
        if (url.hash && tags.has(target)) {
          const id = decodeURIComponent(url.hash.slice(1))
          assert.ok(tags.get(target).some(element => element.id === id), 'Missing fragment for ' + ref)
        }
      }
    }
  })
}

test('only approved datasets and queries are included in the public directory', () => {
  const data = [...files].filter(path => /\.(?:csv|tsv|sql|xls[xm]?|jsonl?|parquet|sqlite3?|db|zip|gz|ipynb)$/i.test(path))
  assert.deepEqual(data.sort(), ['/assets/subscriptions.csv', '/assets/subscriptions.sql'])
  assert.ok(![...files].some(p => /impressum|\.env|\.work\//i.test(p)))
  for (const prefix of Object.values(locales)) {
    for (const route of policies) {
      assert.ok(pages.get('/404.html').includes('href="' + prefix + route + '"'))
    }
  }
})
