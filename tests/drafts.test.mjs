import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { berlinDate, validateDate, validateDraft } from '../scripts/drafts.mjs'

function draft() {
  const edition = text => ({
    title: 'Agents', topic: 'Analytics', description: 'Which results can we trust?',
    blocks: [
      ['p', text],
      ['grid', { caption: 'Trials', head: ['Model', 'Count'], rows: [['A', '20'], ['B', '15']], note: '[Results][data2]' }]
    ]
  })
  return {
    slug: 'model-trials',
    sources: { study: 'https://arxiv.org/abs/2606.09863', data2: 'https://arxiv.org/html/2606.09863v1#S3.T2' },
    en: edition('[Study][study] counted 1,234.50, up 3.2% for Model-4.'),
    de: edition('Modell 4 stieg laut [Studie][study] um 3,2 % auf 1.234,5.'),
    ru: edition('Модель-4 выросла на 3,2 % до 1 234,5, по данным [исследования][study].')
  }
}

test('Berlin calendar days respect winter and summer UTC offsets', () => {
  assert.equal(berlinDate(new Date('2026-12-31T23:00:00Z')), '2027-01-01')
  assert.equal(berlinDate(new Date('2026-06-30T21:59:59Z')), '2026-06-30')
  assert.equal(berlinDate(new Date('2026-06-30T22:00:00Z')), '2026-07-01')
  assert.equal(validateDate('2028-02-29'), '2028-02-29')
  for (const date of ['2026-02-29', '2026-13-01', '2026-2-01', '../2026-02-01', null]) {
    assert.throws(() => validateDate(date), /YYYY-MM-DD/)
  }
})

test('accepts localized numbers, reordered phrases, named citations and the existing grid format', () => {
  validateDraft(draft())
  const article = JSON.parse(readFileSync(new URL('../content/agent-done.json', import.meta.url), 'utf8'))
  validateDraft({ slug: 'agent-done', ...article })
})

test('rejects duplicate or unsafe slugs and private fields', () => {
  assert.throws(() => validateDraft(draft(), ['model-trials']), /Duplicate/)
  for (const slug of ['../test', 'invalid slug', 'A', '-a', 'a--b', 'con', null]) {
    assert.throws(() => validateDraft({ ...draft(), slug }), /slug/)
  }
  for (const select of [d => d, d => d.en, d => d.ru.blocks[1][1]]) {
    const d = draft()
    select(d).privateNotes = 'Local'
    assert.throws(() => validateDraft(d), /unexpected field/)
  }
})

test('only public external HTTPS research sources are allowed', () => {
  for (const url of [
    'https://user:pass@arxiv.org/', 'http://arxiv.org/', 'https://arxiv.org/<tag>',
    'https://www.x.com./', 'https://denmak.ai/', 'https://localhost/', 'https://127.1/', 'https://[::1]/'
  ]) {
    const d = draft()
    d.sources.study = url
    assert.throws(() => validateDraft(d), /Source study/)
  }
})

test('requires complete plain-text editions with supported blocks and correct citations', () => {
  for (const text of [' ', '<b>Title</b>', 'TODO', 'https://arxiv.org', 'info@arxiv.org', '[label](url)']) {
    const d = draft()
    d.en.title = text
    assert.throws(() => validateDraft(d), /en.title/)
  }
  for (const text of ['[ ][study]', '[label][missing]', '[label] [study]', 'No citation']) {
    const d = draft()
    d.en.blocks[0][1] = text
    assert.throws(() => validateDraft(d), /citation|missing source/)
  }
  const d = draft()
  assert.throws(() => validateDraft({ ...d, ru: null }), /ru/)
  d.en.blocks[0][0] = 'html'
  assert.throws(() => validateDraft(d), /unsupported/)
})

test('detects block, value, citation and grid drift between editions', () => {
  for (const mutate of [
    blocks => blocks.pop(),
    blocks => { blocks[0][0] = 'note' },
    blocks => { blocks[0][1] = blocks[0][1].replace('3,2', '3,3') },
    blocks => { blocks[0][1] += ' [Extra][data2]' },
    blocks => blocks[1][1].rows[0].pop(),
    blocks => blocks[1][1].rows.reverse(),
    blocks => { blocks[1][1].rows[0][1] = 20 },
    blocks => { blocks[1][1].head[0] = '[Label][study]' }
  ]) {
    const d = draft()
    mutate(d.de.blocks)
    assert.throws(() => validateDraft(d), /de.*(?:block|column)/)
  }
})
