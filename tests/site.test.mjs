import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { articles } from '../content/site.mjs'

const root = new URL('../docs/', import.meta.url)
const origin = 'https://denmak.ai'
const locales = { en: '/', de: '/de/', ru: '/ru/' }
const policies = ['privacy/', 'copyright/', 'data-policy/']
const series = [
  'robots-txt', 'citation-check', 'reviewer-prompts', 'shopping-badges', 'tool-descriptions',
  'booking-privacy', 'ask-permission', 'same-question', 'excel-models', 'agent-done'
]
const seriesRoutes = series.map(id=>'articles/'+id+'/')
const articleRoutes = articles.map(a => 'articles/' + a.slug + '/')
const sections = ['', 'articles/', ...articleRoutes, 'about/', 'projects/', ...policies]
const xProfile = 'https://x.com/makagonovdenis'
const references = {
  'articles/corporate-brain-ai-data-analyst-agents/': [
    'https://openai.com/index/inside-our-in-house-data-agent/',
    'https://docs.getdbt.com/docs/build/semantic-models',
    'https://docs.snowflake.com/en/user-guide/views-semantic/verified-query-repository',
    'https://www.postgresql.org/docs/current/ddl-rowsecurity.html',
    'https://x.com/bigaiguy/status/2136418170819014701'
  ],
  'articles/quality-check-snapshot/': [
    'https://www.postgresql.org/docs/16/transaction-iso.html#XACT-READ-COMMITTED',
    'https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-AGGREGATES',
    'https://www.postgresql.org/docs/16/transaction-iso.html#XACT-REPEATABLE-READ'
  ],
  'articles/missing-payment/': [
    'https://www.sqlite.org/lang_aggfunc.html',
    'https://aclanthology.org/2020.emnlp-main.29/',
    'https://aclanthology.org/2020.emnlp-main.29.pdf#page=7'
  ],
  'articles/citation-check/': [
    'https://arxiv.org/html/2604.27202v2#S5.T3',
    'https://arxiv.org/html/2605.06635v1',
    'https://arxiv.org/html/2605.06635v1#S3.SS2',
    'https://arxiv.org/html/2605.06635v1#S4.T1',
    'https://arxiv.org/html/2605.06635v1#S4.SS2',
    'https://arxiv.org/html/2605.06635v1#S3.SS3',
    'https://arxiv.org/html/2605.06635v1#S4.SS3'
  ],
  'articles/reviewer-prompts/': [
    'https://www.preprints.org/manuscript/202611.0885',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=As%20a%20live%20test',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=Hidden%20text%20is%20common%20and%20usually%20harmless',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=The%20practice%20is%20concentrated%20in%202025',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=Of%20the%2030%20papers',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=We%20drew%2060',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=Here%20the%20outcome%20depends',
    'https://www.preprints.org/manuscript/202611.0885#:~:text=We%20matched%20each'
  ],
  'articles/shopping-badges/': [
    'https://arxiv.org/html/2508.02630v3',
    'https://arxiv.org/html/2508.02630v3#S2',
    'https://arxiv.org/html/2508.02630v3#S5.SS1',
    'https://arxiv.org/html/2508.02630v3#S5.T2',
    'https://arxiv.org/html/2508.02630v3#S5.SS2',
    'https://arxiv.org/html/2508.02630v3#S7.SS3',
    'https://arxiv.org/html/2508.02630v3#S8'
  ],
  'articles/tool-descriptions/': [
    'https://arxiv.org/abs/2602.03580v1',
    'https://arxiv.org/html/2602.03580v1#Sx4',
    'https://arxiv.org/html/2602.03580v1#Sx5.SSx2',
    'https://arxiv.org/html/2602.03580v1#Sx7'
  ],
  'articles/booking-privacy/': [
    'https://arxiv.org/abs/2610.19158v1',
    'https://arxiv.org/html/2610.19158v1#S3.SS2',
    'https://arxiv.org/html/2610.19158v1#S3.SS3',
    'https://arxiv.org/html/2610.19158v1#S4.F4',
    'https://arxiv.org/html/2610.19158v1#A4.T5',
    'https://arxiv.org/html/2610.19158v1#S4.T2'
  ],
  'articles/ask-permission/': [
    'https://arxiv.org/abs/2610.05532v1',
    'https://arxiv.org/html/2610.05532v1#S3',
    'https://arxiv.org/html/2610.05532v1#A11.SS1',
    'https://arxiv.org/html/2610.05532v1#A4.T11',
    'https://arxiv.org/html/2610.05532v1#A11.T21',
    'https://arxiv.org/html/2610.05532v1#S5.SS3',
    'https://arxiv.org/html/2610.05532v1#S5.T2'
  ],
  'articles/same-question/': [
    'https://arxiv.org/abs/2609.09182',
    'https://arxiv.org/html/2609.09182v1#S5',
    'https://arxiv.org/html/2609.09182v1#S6.T3',
    'https://arxiv.org/html/2609.09182v1#S6.T6',
    'https://arxiv.org/html/2609.09182v1#S6.SS3',
    'https://arxiv.org/html/2609.09182v1#S9'
  ],
  'articles/excel-models/': [
    'https://arxiv.org/abs/2610.31711',
    'https://arxiv.org/html/2610.31711v1#S3.F6',
    'https://arxiv.org/html/2610.31711v1#S3.T1',
    'https://arxiv.org/html/2610.31711v1#S4.SS2',
    'https://arxiv.org/html/2610.31711v1#S5.SS1',
    'https://arxiv.org/html/2610.31711v1#S5.SS2.SSS2.Px1',
    'https://arxiv.org/html/2610.31711v1#S5.SS2.SSS2.Px3'
  ],
  'articles/agent-done/': [
    'https://arxiv.org/abs/2606.09863',
    'https://arxiv.org/html/2606.09863v1#S3.SS2',
    'https://arxiv.org/html/2606.09863v1#A6.T11',
    'https://arxiv.org/html/2606.09863v1#S3.T2',
    'https://arxiv.org/html/2606.09863v1#S5'
  ],
  'articles/robots-txt/': [
    'https://arxiv.org/html/2607.14447v2',
    'https://arxiv.org/html/2607.14447v2#S5.SS2',
    'https://arxiv.org/html/2607.14447v2#S6.T4',
    'https://arxiv.org/html/2607.14447v2#S6.SS2.SSS1',
    'https://arxiv.org/html/2607.14447v2#S6.SS2.SSS4',
    'https://arxiv.org/html/2607.14447v2#S8',
    'https://www.rfc-editor.org/rfc/rfc9309.html#section-1',
    'https://developers.openai.com/api/docs/bots'
  ],
  'articles/hidden-prompts/': [
    'https://x.com/MakagonovDenis/status/2131302539576426600',
    'https://x.com/MakagonovDenis/status/2131302544693494269',
    'https://arxiv.org/html/2604.27202v2',
    'https://arxiv.org/html/2604.27202v2#S5.T3',
    'https://arxiv.org/html/2604.27202v2#S8',
    'https://aclanthology.org/2024.findings-acl.624.pdf#page=5',
    'https://proceedings.neurips.cc/paper_files/paper/2025/file/1c9818387f5dd0a0bc151214660f059d-Paper-Datasets_and_Benchmarks_Track.pdf#page=7',
    'https://arxiv.org/html/2605.28999v1',
    'https://www.greenhouse.com/newsroom/an-ai-trust-crisis-70-of-hiring-managers-trust-ai-to-make-faster-and-better-hiring-decisions-only-8-of-job-seekers-call-it-fair'
  ],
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

test('GitHub Pages and the sitemap use the public domain', () => {
  assert.equal(readFileSync(new URL('CNAME', root), 'utf8').trim(), new URL(origin).hostname)
  assert.ok(readFileSync(new URL('robots.txt', root), 'utf8').includes('Sitemap: ' + origin + '/sitemap.xml'))
})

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
  test(prefix+' lists recent articles on the homepage and all articles in the archive', () => {
    const home = pages.get(prefix+'index.html')
    const archive = pages.get(prefix+'articles/index.html')
    const cards = html => [...html.matchAll(/class="entry-link" href="([^"]+)"/g)].map(m=>m[1])
    const all = articleRoutes.map(route=>prefix+route)
    assert.deepEqual(cards(home), all.slice(0,13))
    assert.deepEqual(cards(archive), all)
    assert.ok(home.includes('class="primary" href="'+all[0]+'"'))
    const sitemap=readFileSync(new URL('sitemap.xml',root),'utf8')
    for (const [i, article] of articles.entries()) {
      assert.ok(files.has('/assets/'+article.id+'.webp'))
      assert.ok(sitemap.includes('<loc>'+origin+all[i]+'</loc>'))
      if (!article.date) continue
      const html = pages.get(all[i]+'index.html')
      assert.ok(html.includes('<time datetime="'+article.date+'">'))
      const cited = (html.match(/<a class="source" [^>]+>/g) ?? []).map(tag=>attributes(tag).href)
      assert.ok(cited.length, 'Missing research citations')
      assert.deepEqual(new Set(cited), new Set(references[articleRoutes[i]]))
      assert.doesNotMatch(html,/\]\[[\w-]+\]/)
    }
  })
  test(prefix+' publishes the illustrated delivery feature and its reproducible example', () => {
    const slug = 'corporate-brain-ai-data-analyst-agents'
    const html = pages.get(prefix+'articles/'+slug+'/index.html')
    const data = JSON.parse(readFileSync(new URL('../content/'+slug+'.json',root),'utf8'))
    assert.deepEqual(data[lang].blocks.map(b => b[0]), data.en.blocks.map(b => b[0]))
    assert.ok(html.includes('property="og:image" content="'+origin+'/assets/'+slug+'.webp"'))
    assert.ok(html.includes('src="/assets/delivery-parcel.webp"'))
    assert.deepEqual([...html.matchAll(/data-value="(\d+)"/g)].map(m=>Number(m[1])), [86,94])
    assert.equal((html.match(/<figure class="diagram/g) ?? []).length,3)
    assert.ok(html.includes('href="/assets/delivery.sql"'))
    assert.ok(html.includes('NOV-0901'))
  })
  test(prefix+' links all ten parts in reading order and keeps the selected language', () => {
    for (const [index, section] of seriesRoutes.entries()) {
      const path=prefix+section
      assert.ok(articleRoutes.includes(section))
      const html=pages.get(path+'index.html')
      const contents=html.match(/<details class="series"[\s\S]*?<\/details>/)?.[0]
      assert.ok(contents)
      assert.deepEqual([...contents.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),
        seriesRoutes.filter(s=>s!==section).map(s=>prefix+s))
      const next = prefix+(seriesRoutes[index+1]??'articles/hidden-prompts/')
      assert.ok(html.match(/<aside class="next"[\s\S]*?<\/aside>/)?.[0].includes('href="'+next+'"'))
      assert.doesNotMatch(html,/\]\[[\w-]+\]/)
    }
  })
  test(prefix+' renders the research figures and localized examples', () => {
    const percent=new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1,maximumFractionDigits:2})
    for (const slug of series.slice(1)) {
      const data=JSON.parse(readFileSync(new URL('../content/'+slug+'.json',root),'utf8'))
      const edition=data[lang]
      const html=pages.get(prefix+'articles/'+slug+'/index.html')
      assert.deepEqual(edition.blocks.map(b=>b[0]),data.en.blocks.map(b=>b[0]))
      assert.ok(edition.blocks.some(([kind])=>['bars','choice','grid','shares','pairs','rates'].includes(kind)))
      for (const link of Object.values(data.sources)) {
        const href=link.startsWith('/articles/') ? origin+prefix+link.slice(1) : link
        assert.ok(html.includes('href="'+href+'"'),slug+' should reference '+href)
      }
      const values = [...html.matchAll(/class="score" style="--score:([\d.]+)%">([^<]+)</g)]
      const scores = data.choice ? [data.choice,...Object.values(data.otherModels)].flat() :
        data.pairs?.flat() ?? data.bars ?? []
      assert.deepEqual(values.map(m=>Number(m[1])),scores,slug)
      assert.deepEqual(values.map(m=>m[2]),scores.map(n=>percent.format(n/100)),slug)
      if(slug==='shopping-badges') {
        assert.deepEqual(scores,[7.9,10,42.6,8.9,10,24.3,8,10,19.9])
        assert.match(html,/id="badge-1" checked/)
      }
      if(slug==='citation-check') assert.deepEqual(scores,[99.3,87.4,38.9])
      if(slug==='booking-privacy') assert.deepEqual(scores,[84.7,76.5,29.4,17.1])
      if(slug==='ask-permission') assert.ok(data.pairs.some(([a,b])=>a===47.5&&b===4.2))
      if(slug==='same-question') {
        const change=new Intl.NumberFormat(lang,{style:'percent',signDisplay:'exceptZero'})
        assert.deepEqual([...html.matchAll(/class="change">([^<]+)</g)].map(m=>m[1]),
          [0.25,-0.2,0].map(n=>change.format(n)))
      }
      if(slug==='excel-models') assert.match(html,/class="rates grid sheet"/)
      if(slug==='agent-done') {
        const grid=edition.blocks.find(([kind])=>kind==='grid')[1]
        assert.deepEqual(grid.rows.map(row=>row.slice(1).map(Number)),[[96,3],[0,1]])
      }
    }
  })
  test(prefix + ' publishes the robots.txt comparison with separate request and answer counts', () => {
    const route = prefix + 'articles/robots-txt/'
    const html = pages.get(route + 'index.html')
    assert.ok(html.includes('href="' + origin + prefix + 'articles/hidden-prompts/"'))
    assert.ok(html.includes('href="' + origin + '/robots.txt"'))
    assert.doesNotMatch(html, /\]\[[\w-]+\]/)
    const rows = [...html.matchAll(/<tr><th scope="row">([^<]+)<\/th>(.*?)<\/tr>/g)]
    assert.equal(rows.length,10)
    for (const [mode, trials, requests, correct] of [['all',20,323,101],['allowed',10,181,62],['disallowed',10,142,39]]) {
      assert.ok(html.includes('for="visit-' + mode + '"'))
      const counts = rows.map(([,name,cells])=>{
        const values = [...cells.matchAll(/<span class="(\w+)"[^>]*>([^<]+)<\/span>/g)].filter(m=>m[1]===mode)
        const hits = Number(values[0][2])
        const [codes,total] = values[1][2].split(' / ').map(Number)
        assert.equal(total,trials)
        assert.ok(codes<=total && codes<=hits)
        if (name==='Copilot') assert.deepEqual([hits,codes],[trials,0])
        if (name==='ChatGPT') assert.deepEqual([hits,codes],[0,0])
        return [hits,codes]
      })
      assert.deepEqual(counts.reduce(([h,c],[x,y])=>[h+x,c+y],[0,0]),[requests,correct])
    }
  })
  test(prefix + ' publishes the hidden prompts article with localized research figures', () => {
    const route = prefix + 'articles/hidden-prompts/'
    const html = pages.get(route + 'index.html')
    const share = new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1})
    const chart = html.match(/<figure class="shares">([\s\S]*?)<\/figure>/)?.[1]
    assert.deepEqual([...chart.matchAll(/<strong>(.*?)<\/strong>/g)].map(m=>m[1]),
      [8894,4093,3096,2632,1521,13].map(n=>share.format(n/15387)))
    assert.deepEqual([...html.matchAll(/<td>(.*?)<\/td>/g)].map(m=>m[1]),
      [3.9,0.7,1.1,3.5,1.1,20.3,0.2,25.8].map(n=>share.format(n/100)))
    assert.doesNotMatch(html, /\]\[[\w-]+\]/)
  })
  for (const section of sections) {
    const route = prefix + section
    test(route + ' has local policy links and no private contact details', () => {
      const html = pages.get(route + 'index.html')
      const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1]
      for (const policy of policies) assert.ok(footer?.includes('href="' + prefix + policy + '"'))
      assert.doesNotMatch(html, /impressum|mailto:|tel:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)
      for (const url of references[section] ?? []) assert.ok(html.includes('href="' + url.replaceAll('&','&amp;') + '"'))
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
          const section = Object.keys(references).find(key => path.endsWith('/' + key + 'index.html'))
          assert.ok(!tag.src && (url.href === xProfile || references[section]?.includes(url.href)), 'Unexpected external URL ' + ref)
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
  assert.deepEqual(data.sort(), ['/assets/delivery.sql', '/assets/subscriptions.csv', '/assets/subscriptions.sql'])
  assert.ok(![...files].some(p => /impressum|\.env|\.work\//i.test(p)))
  for (const prefix of Object.values(locales)) {
    for (const route of policies) {
      assert.ok(pages.get('/404.html').includes('href="' + prefix + route + '"'))
    }
  }
})
