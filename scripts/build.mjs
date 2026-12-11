import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { languages, origin, social, ui, articles } from '../content/site.mjs'
import { dataLink, policyNav, renderPolicies } from './policies.mjs'

const locales = Object.keys(languages)
const authorsName = 'Denis Makagonov'
const base = lang => lang === 'en' ? '/' : `/${lang}/`
const path = (lang, route = '') => base(lang) + (route ? route + '/' : '')
const routes = ['articles', 'projects', 'about', 'about#contact']
const articlePath = a => 'articles/' + a.slug
const file = (route, name, data) => {
  const dir = join('docs', route)
  mkdirSync(dir, {recursive:true})
  writeFileSync(join(dir, name), data.trim() + '\n')
}
const sql = readFileSync('docs/assets/subscriptions.sql', 'utf8')
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon = name => `<span class="icon i-${name}" aria-hidden="true"></span>`
const arrow = icon('arrow-up-right')
const allPages = []
const posts = articles.map(a => ({...a, content: JSON.parse(readFileSync(`content/${a.id}.json`,'utf8'))}))
const series = posts.filter(a=>a.part).sort((a,b)=>a.part-b.part)
const readingOrder = [...series, ...posts.filter(a=>!a.part)]
for (const a of posts) for (const lang of locales) {
  const entry = a.content[lang]
  if (!entry?.title || !entry.description || !entry.topic || !entry.blocks?.length)
    throw Error(`Missing ${lang} edition of ${a.id}`)
}

function renderSite(lang) {
  const t = ui[lang]
  const link = route => path(lang,route)
  const home = base(lang)
  const brand = `<a class="brand" href="${home}"><img width="54" height="26" src="/assets/dm.png" alt="">${authorsName}</a>`
  const x = (label=t.follow) => `<a class="social" href="${social}" rel="me noopener" target="_blank">${icon('twitter-x')}${label}</a>`
  function header(route) {
    const nav = routes.map((item,i) => {
      const [to,hash] = item.split('#')
      return `<a href="${link(to)}${hash?'#'+hash:''}"${route===item?' aria-current="page"':''}>${t.nav[i]}${hash?arrow:''}</a>`
    }).join('')
    const switcher = locales.map(l => `<a href="${path(l,route)}" hreflang="${l}" lang="${l}" aria-label="${languages[l]}"${l===lang?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join('')
    return `<header class="mast">${brand}<nav class="full-nav">${nav}</nav>
      <nav class="langs" aria-label="${t.language}">${switcher}</nav>
      <details class="compact"><summary aria-label="${t.menu}">${icon('list')}${icon('x-lg')}</summary><nav>${nav}</nav></details>
    </header>`
  }

  function page(route, title, description, body, isPost=false) {
    const href = origin + link(route)
    const headline = esc(title) + ' · ' + authorsName
    const alternatives = locales.map(l => `<link rel="alternate" hreflang="${l}" href="${origin + path(l,route)}">`)
    const content = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${headline}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${authorsName}">
  <meta name="theme-color" content="#070e19">
  <link rel="canonical" href="${href}">
  ${alternatives.join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${origin + path('en',route)}">
  <meta property="og:url" content="${href}">
  <meta property="og:type" content="${isPost?'article':'website'}">
  <meta property="og:site_name" content="${authorsName}">
  <meta property="og:title" content="${headline}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${origin}/assets/share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@makagonovdenis">
  <link rel="icon" type="image/png" href="/assets/favicon.png">
  <link rel="preload" href="/assets/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site.css">
  <script defer src="/assets/site.js"></script>
</head>
<body id="top" class="${route?'inner':'landing'}">
  <a class="skip" href="#main">${t.skip}</a>
${route?header(route):''}
  <main id="main">${body}</main>
  <footer class="wrap"><a href="${home}">© ${authorsName}</a>${policyNav(lang,link)}${x()}<a class="top" href="#top" aria-label="${t.top}">${icon('arrow-up')}</a></footer>
</body>
</html>`
    file(link(route), 'index.html', content)
    allPages.push(href)
  }

  function meta(a) {
    return `<div class="meta"><span>${esc(a.content[lang].topic)}</span><span>${a.minutes} ${t.minute}</span></div>`
  }
  function seriesIndex(current) {
    const items = series.map(a => {
      const title = esc(a.content[lang].title)
      const entry = current===a ? `<span aria-current="page">${title}</span>` : `<a href="${link(articlePath(a))}">${title}</a>`
      return `<li>${entry}</li>`
    })
    return `<details class="series" id="series">
      <summary><span>${t.series}</span><span>${current ? current.part+' / '+series.length : t.index}</span></summary>
      <nav aria-label="${t.index}"><ol>${items.join('\n')}</ol></nav>
    </details>`
  }
  function listing(level) {
    return posts.map(a => {
      const p=a.content[lang]
      return `<article class="entry"><a class="entry-link" href="${link(articlePath(a))}">
        <img src="/assets/${a.id}.webp" width="1080" height="515" alt="" loading="lazy">
        <div class="entry-copy">${meta(a)}
          <${level}>${esc(p.title)}${icon('arrow-right')}</${level}><p>${esc(p.description)}</p>
        </div></a></article>`
    }).join('\n')
  }
  const hero = `<section class="hero">
    <picture class="panorama">
      <source media="(max-width: 700px)" srcset="/assets/berlin-small.webp">
      <img src="/assets/berlin.webp" alt="" width="1839" height="855" fetchpriority="high">
    </picture>
    ${header('')}
    <div class="intro">
      <p class="eyebrow">${icon('circle-fill')}${t.city}</p>
      <h1>${t.hero[0]}<br>${t.hero[1]}<span>.</span></h1>
      <p class="lede">${t.intro}</p>
      <a class="primary" href="${link(articlePath(posts[0]))}">${t.read}${icon('arrow-down-right')}</a>
      ${x()}
    </div>
  </section>`
  page('', t.hero.join(' '), t.description, hero+`
    <section class="wrap latest" id="latest">
      <div class="section-head"><h2>${t.latest}</h2><a href="${link('articles')}">${t.archive}${arrow}</a></div>
      ${listing('h3')}
    </section>`)
  page('articles', t.nav[0],t.archiveIntro,`<div class="wrap archive">
    <h1>${t.archive}</h1><p class="sub">${t.archiveIntro}</p>${seriesIndex()}${listing('h2')}</div>`)

  function demo(){
    const months = Array.from({length:12},(_,i) => new Intl.DateTimeFormat(lang,{month:'long',timeZone:'UTC'}).format(Date.UTC(2026,9+i,1)))
    const currency = value => new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(value)
    return `<section class="calculator" id="calculator" aria-labelledby="calc-title">
      <div class="section-head"><h2 id="calc-title">${t.try}</h2><button type="button" class="reset">${t.reset}</button></div>
      <div class="fields">
        <label>${t.count}<input type="number" id="count" value="1000" min="1" max="100000" required></label>
        <label>${t.price}<input type="number" id="price" value="120" min="1" max="10000" required></label>
        <label>${t.month}<select id="month">${months.map((m,i)=>`<option value="${i}">${m}</option>`).join('')}</select></label>
      </div>
      <p class="error" role="alert" hidden>${t.invalid}</p>
      <div class="readings" aria-live="polite">
        <div>${t.cash}<output id="cash" for="count price month">${currency(120000)}</output><meter aria-label="${t.cash}" min="0" max="120000" value="120000"></meter></div>
        <div>${t.service}<output id="service" for="count price month">${currency(10000)}</output><meter aria-label="${t.service}" min="0" max="120000" value="10000"></meter></div>
      </div>
      <a class="download" href="/assets/subscriptions.csv" download="subscriptions.csv">${icon('download')}${t.csv}</a>
      ${dataLink(lang,link)}
    </section>`
  }
  const sqlBlock = `<pre tabindex="0"><code>${esc(sql)}</code></pre><a class="download" href="/assets/subscriptions.sql" download>${icon('download')}${t.sql}</a>`
  function visitComparison({visits,trialsPerGroup}, text, inline) {
    const modes = ['all','allowed','disallowed']
    const controls = modes.map((mode,i) => `<input type="radio" name="visit-rule" id="visit-${mode}"${i===0?' checked':''}>
      <label for="visit-${mode}">${esc(text.options[i])}</label>`).join('')
    const rows = Object.entries(visits).map(([name,{allowed,disallowed}]) => {
      const combined = allowed.map((n,i)=>n+disallowed[i])
      const values = [combined,allowed,disallowed]
      const requests = values.map(([count],i)=>`<span class="${modes[i]}">${count}</span>`)
      const answers = values.map(([,correct],i)=>{
        const total = i===0 ? 2*trialsPerGroup : trialsPerGroup
        return `<span class="${modes[i]}" style="--score:${100*correct/total}%">${correct} / ${total}</span>`
      })
      return `<tr><th scope="row">${esc(name)}</th><td>${requests.join('')}</td><td>${answers.join('')}</td></tr>`
    })
    return `<figure class="visits">
      <figcaption id="visits-title">${esc(text.caption)}</figcaption>
      <fieldset><legend>${esc(text.filter)}</legend><div class="visit-options">${controls}
        <table class="rates" aria-labelledby="visits-title">
          <thead><tr>${text.head.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
          <tbody>${rows.join('\n')}</tbody>
        </table>
      </div></fieldset><div class="visit-note">${inline(text.note)}</div></figure>`
  }
  const percentage = new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1,maximumFractionDigits:2})
  function score(n) {
    if (!Number.isFinite(n) || n<0 || n>100) throw Error('Invalid percentage '+n)
    return `<span class="score" style="--score:${n}%">${percentage.format(n/100)}</span>`
  }
  function comparison(type, text, content, inline) {
    const pairs = type==='pairs'
    if (pairs && text.labels.length !== content.pairs.length) throw Error('Missing model names')
    const change = new Intl.NumberFormat(lang,{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:1})
    const toggle = text.compare ? `<input type="checkbox" id="compare"><label for="compare">${esc(text.compare)}</label>` : ''
    const rows = pairs ? content.pairs.map((values,i)=>[text.labels[i], ...values]) : text.rows
    const body = rows.map(([name,...values]) => {
      if (values.length+1!==text.head.length) throw Error('Column count mismatch')
      const cells = values.map((v,i)=>{
        let value = pairs ? score(v) : inline(v)
        if (text.compare && i===1) {
          const ratio=Number(v)/Number(values[0])-1
          if (!Number.isFinite(ratio)) throw Error('Invalid comparison values')
          value+=`<span class="change">${change.format(ratio)}</span>`
        }
        return `<td>${value}</td>`
      })
      return `<tr><th scope="row">${esc(name)}</th>${cells.join('')}</tr>`
    })
    return `<figure class="comparison">
      ${toggle}<table class="rates ${type}${text.spreadsheet?' sheet':''}"><caption>${esc(text.caption)}</caption>
        <thead><tr>${text.head.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
        <tbody>${body.join('\n')}</tbody>
      </table>${text.note?`<div class="visit-note">${inline(text.note)}</div>`:''}</figure>`
  }
  function badgeExperiment(text, content, inline) {
    const controls = text.labels.map((label,i)=>`<input type="radio" name="badge" id="badge-${i}"${i===1?' checked':''}>
      <label for="badge-${i}">${esc(label)}</label>`)
    const models = {'Gemini 2.5 Flash':content.choice,...content.otherModels}
    const rows = Object.entries(models).map(([name,values])=>{
      if (values.length!==3 || text.labels.length!==3) throw Error('Expected three badge conditions')
      return `<tr><th scope="row">${esc(name)}</th><td>${values.map(score).join('')}</td></tr>`
    })
    return `<figure class="visits badges">
      <figcaption>${esc(text.caption)}</figcaption>
      <fieldset><legend>${esc(text.choiceLabel)}</legend>
        <div class="visit-options">${controls.join('')}
          <table class="rates"><caption>${esc(text.product)}</caption>
            <thead><tr><th scope="col">${lang==='de'?'Modell':lang==='ru'?'Модель':'Model'}</th><th scope="col">${esc(text.outcome)}</th></tr></thead>
            <tbody>${rows.join('\n')}</tbody>
          </table>
        </div>
      </fieldset><div class="visit-note">${inline(text.note)}</div></figure>`
  }
  function block([type,text],content){
    if (type==='demo') return demo()
    if (type==='sql') return sqlBlock
    const inline = value => esc(value).replace(/\[([^\]]+)\]\[([\w-]+)\]/g, (_,label,key) => {
      const source = content.sources?.[key]
      const url = source?.startsWith('/articles/') ? origin + home + source.slice(1) : source
      if (!url?.startsWith('https://')) throw Error('Invalid article source '+key)
      return `<a class="source" href="${esc(url)}">${label}</a>`
    })
    if (type==='note') return `<p class="article-note">${inline(text)}</p>`
    if (type==='visits') return visitComparison(content,text,inline)
    if (type==='grid' || type==='pairs') return comparison(type,text,content,inline)
    if (type==='choice') return badgeExperiment(text,content,inline)
    if (type==='bars') {
      if (text.labels.length!==content.bars.length) throw Error('Missing chart labels for '+lang)
      const rows = content.bars.map((n,i)=>`<li><span>${esc(text.labels[i])}</span>${score(n)}</li>`)
      return `<figure class="shares bars"><figcaption>${esc(text.caption)}</figcaption>
        <ul>${rows.join('')}</ul><div>${inline(text.note)}</div></figure>`
    }
    if (type==='shares') {
      const { total, counts } = content.shares
      if (text.labels.length !== counts.length) throw Error('Missing chart labels for '+lang)
      const number = new Intl.NumberFormat(lang,{useGrouping:'always'})
      const percent = new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1})
      const rows = counts.map((n,i) => {
        const share = n / total
        return `<li><span>${esc(text.labels[i])}</span><span>${number.format(n)}</span>
          <strong>${percent.format(share)}</strong><span class="track" aria-hidden="true" style="--share:${share*100}%"></span></li>`
      })
      return `<figure class="shares"><figcaption>${esc(text.caption)}</figcaption>
        <ul>${rows.join('')}</ul><div>${inline(text.note)}</div></figure>`
    }
    if (type==='rates') {
      if (text.labels.length !== content.rates.length) throw Error('Missing table labels for '+lang)
      const percent = new Intl.NumberFormat(lang,{style:'percent',minimumFractionDigits:1})
      const rows = content.rates.map((row,i) => `<tr><th scope="row">${esc(text.labels[i])}</th>
        ${row.map(n=>`<td>${percent.format(n/100)}</td>`).join('')}</tr>`)
      return `<table class="rates"><caption>${esc(text.caption)}</caption>
        <thead><tr>${text.head.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead>
        <tbody>${rows.join('')}</tbody></table>`
    }
    const tag=({p:'p',h2:'h2',quote:'blockquote'})[type]
    if (!tag) throw Error('Unsupported article block '+type)
    return `<${tag}>${inline(text)}</${tag}>`
  }

  for (const [index,a] of readingOrder.entries()) {
    const p=a.content[lang], next=readingOrder[(index+1)%readingOrder.length]
    page(articlePath(a),p.title,p.description,`<article class="reading">
      <a class="back" href="${link('articles')}">${icon('arrow-left')}${t.archive}</a>
      ${meta(a)}<h1>${esc(p.title)}</h1>
      <p class="byline">${authorsName}</p>
      <div class="prose">${p.blocks.map(b=>block(b,a.content)).join('\n')}</div>${a.part ? '\n      '+seriesIndex(a) : ''}
      <aside class="next"><p>${t.other}</p><a href="${link(articlePath(next))}">${esc(next.content[lang].title)} ${icon('arrow-right')}</a></aside>
    </article>`,true)
  }
  page('projects', t.nav[1],t.projectIntro,`<div class="reading projects">
    <h1>${t.nav[1]}</h1><p class="sub">${t.projectIntro}</p>
    <div class="prose"><p class="tag">${t.demo} · ${t.example}</p><h2>${t.project}</h2><p>${t.projectText}</p></div>
    ${demo()}<a class="more" href="${link('articles/subscription-revenue')}">${t.story} ${icon('arrow-right')}</a>
  </div>`)
  page('about',t.nav[2],t.bio[0],`<div class="reading about">
    <p class="eyebrow">${icon('circle-fill')}${t.city}</p>
    <h1>${t.nav[2]}</h1><div class="prose">${t.bio.map(s=>`<p>${s}</p>`).join('')}
    <section id="contact"><h2>${t.nav[3]}</h2><p>${t.invite}</p>${x(t.contact)}</section>
    </div></div>`)
  renderPolicies({lang, t, link, page, esc, authorsName})
}

for (const locale of locales) renderSite(locale)
// Match the exact file GitHub writes when the Pages domain is saved.
writeFileSync('docs/CNAME', new URL(origin).hostname)
file('', 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(url=>`  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`)
file('', 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml`)
file('', '404.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · ${authorsName}</title><link rel="stylesheet" href="/assets/site.css"><main class="reading"><h1>404</h1>
${locales.map(lang=>`<section class="missing" lang="${lang}"><p>${ui[lang].missing}. <a class="more" href="${base(lang)}">${ui[lang].home} ${arrow}</a></p>
${policyNav(lang,route=>path(lang,route))}</section>`).join('')}</main></html>`)
console.log(`Built ${allPages.length} static pages in ${locales.length} languages.`)
