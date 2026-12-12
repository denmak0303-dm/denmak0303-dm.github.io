import { isIP } from 'node:net'
import { isDeepStrictEqual } from 'node:util'

const berlin = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
})

export function berlinDate(now = new Date()) {
  return berlin.format(now)
}

export function validateDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) || date.startsWith('0000') ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw Error('Expected a valid calendar date in YYYY-MM-DD format')
  }
  return date
}

function fields(value, path, allowed) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(path + ' must be an object')
  if (allowed) for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) throw Error(path + ' has an unexpected field: ' + key)
  }
}

function nonemptyList(value, path) {
  if (!Array.isArray(value) || !value.length) throw Error(path + ' must be a nonempty array')
}

const excludedHost = /(?:^|\.)(?:localhost|local|internal|test|invalid|example|example\.(?:org|com|net)|denmak\.ai|denmak0303-dm\.github\.io|x\.com|t\.co|twitter\.com|facebook\.com|instagram\.com|linkedin\.com|telegram\.org|t\.me|youtube\.com|youtu\.be|threads\.net|bsky\.app|tiktok\.com|reddit\.com)$/

function validateSource(key, value) {
  if (!/^[\w-]+$/.test(key) || key === '__proto__') throw Error('Invalid source key: ' + key)
  const invalid = Error('Source ' + key + ' must be a public, external HTTPS source without credentials or social links')
  if (typeof value !== 'string' || !/^https:\/\/(?!\/)[^\s<>"'\\@]+$/.test(value) || !URL.canParse(value)) throw invalid
  const url = new URL(value)
  const host = url.hostname.replace(/\.$/, '')
  if (!/^(?:[a-z0-9-]+\.)+[a-z0-9-]+$/.test(host) || isIP(host) || excludedHost.test(host) ||
      url.username || url.password) throw invalid
}

// Keep numbers independent of word order. Ignore hyphens in names and ranges.
function numbers(text, lang) {
  const matches = text.match(/(?:(?<![\p{L}\d])[-−+])?\d+(?:[.,]\d+|[ \u00a0\u202f]\d{3}(?!\d))*(?:\s*%)?/gu) ?? []
  return matches.map(raw => {
    let value = raw.replace(/\s/g, '').replace('−', '-').replace(/^\+/, '')
    const grouping = lang === 'en' ? /,(?=\d{3}(?:\D|$))/g : /\.(?=\d{3}(?:\D|$))/g
    value = value.replace(grouping, '').replace(',', '.')
    return value.replace(/(\.\d*?)0+(?=%?$)/, '$1').replace(/\.(?=%?$)/, '')
  }).sort()
}

const forbidden = /[<>]|\/\/\S|\b(?:www\.|mailto:|tel:)|\b[\w.-]+\.[a-z]{2,}\/\S*|[^\s@]+@[^\s@]+|\b(?:TODO|TBD|FIXME|undefined|lorem ipsum)\b|\{\{|\$\{|__[A-Z0-9_]+__/i

function plain(value, path) {
  if (typeof value !== 'string' || !value.trim() || forbidden.test(value)) {
    throw Error(path + ' requires nonblank plain text without markup, links, email or placeholders')
  }
  if (/[\[\]]/.test(value)) throw Error(path + ' has a malformed or misplaced [label][key] citation')
}

function blockSignature(block, path, lang, sources, used) {
  if (!Array.isArray(block) || block.length !== 2) throw Error(path + ' must be [type, content]')
  const [type, content] = block
  const citations = []
  function check(value, field, inline = true) {
    if (inline && typeof value === 'string') {
      value = value.replace(/\[([^\[\]]+)\]\[([\w-]+)\]/g, (_, label, key) => {
        if (!label.trim() || !Object.hasOwn(sources, key)) throw Error(path + ' has an invalid citation: ' + key)
        used.add(key)
        citations.push(key)
        // Keep adjacent counts separate, e.g. "[Table 2][table] 454 cases".
        return '  ' + label + '  '
      })
    }
    plain(value, path + field)
    return numbers(value, lang)
  }
  if (['p', 'h2', 'quote', 'note'].includes(type)) {
    return { type, values: check(content, ''), citations: citations.sort() }
  }
  if (type !== 'grid') throw Error(path + ' has an unsupported block type')
  fields(content, path, ['caption', 'head', 'rows', 'note'])
  const { caption, head, rows, note } = content
  nonemptyList(head, path + '.head')
  nonemptyList(rows, path + '.rows')
  if (head.length < 2) throw Error(path + ' needs at least two columns')
  // The builder renders citations only in data cells and the optional note.
  return {
    type,
    caption: check(caption, '.caption', false),
    head: head.map((cell, i) => check(cell, '.head[' + i + ']', false)),
    rows: rows.map((row, i) => {
      if (!Array.isArray(row) || row.length !== head.length) throw Error(path + ' has a grid column count mismatch')
      return row.map((cell, j) => check(cell, '.rows[' + i + '][' + j + ']', j > 0))
    }),
    note: Object.hasOwn(content, 'note') ? check(note, '.note') : null,
    citations: citations.sort()
  }
}

export function validateDraft(draft, existingSlugs = []) {
  const languages = ['en', 'de', 'ru']
  fields(draft, 'Draft', ['slug', 'sources', ...languages])
  const { slug, sources } = draft
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      /^(?:con|prn|aux|nul|com\d|lpt\d)$/.test(slug)) throw Error('Use a lowercase, hyphenated article slug')
  if (new Set(existingSlugs).has(slug)) throw Error('Duplicate article slug: ' + slug)
  fields(sources, 'sources')
  if (!Object.keys(sources).length) throw Error('At least one source is required')
  for (const [key, url] of Object.entries(sources)) validateSource(key, url)
  let baseline
  for (const lang of languages) {
    const edition = draft[lang]
    fields(edition, lang, ['title', 'description', 'topic', 'blocks'])
    for (const key of ['title', 'description', 'topic']) plain(edition[key], lang + '.' + key)
    nonemptyList(edition.blocks, lang + '.blocks')
    if (baseline && baseline.length !== edition.blocks.length) throw Error(lang + ' block count differs from en')
    const used = new Set()
    const signatures = edition.blocks.map((block, i) => {
      const path = lang + '.blocks[' + i + ']'
      const signature = blockSignature(block, path, lang, sources, used)
      if (baseline && !isDeepStrictEqual(signature, baseline[i])) {
        throw Error(path + ' differs from en in block type, grid shape, numbers or citations')
      }
      return signature
    })
    for (const key of Object.keys(sources)) if (!used.has(key)) throw Error(lang + ' is missing source ' + key)
    baseline ??= signatures
  }
  return draft
}
