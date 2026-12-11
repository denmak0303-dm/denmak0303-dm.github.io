import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

const root = new URL('../docs/', import.meta.url)
const origin = 'https://denmak0303-dm.github.io'
const locales = { en: '/', de: '/de/', ru: '/ru/' }
const sections = ['', 'articles/', 'articles/subscription-revenue/', 'articles/tool-routing/', 'about/', 'projects/']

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
    assert.doesNotMatch(html, /planner[\s-]*5d|linkedin|youtube|youtu\.be|telegram|\bt\.me\/|github\.com|twitter\.com|facebook\.com|instagram\.com/i)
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
          assert.equal(url.href.replace(/\/$/, ''), 'https://x.com/makagonovdenis', 'Unexpected external URL ' + ref)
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
