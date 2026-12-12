import { origin } from '../content/site.mjs'

export const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

export function sourceLinks(content, home) {
  return value => esc(value).replace(/\[([^\]]+)\]\[([\w-]+)\]/g, (_,label,key) => {
    const source = content.sources?.[key]
    const url = source?.startsWith('/articles/') ? origin + home + source.slice(1) : source
    if (!url?.startsWith('https://')) throw Error('Invalid article source '+key)
    return `<a class="source" href="${esc(url)}">${label}</a>`
  })
}

export function textBlock(type, text, inline) {
  if (type==='note') return `<p class="article-note">${inline(text)}</p>`
  const tag=({p:'p',h2:'h2',quote:'blockquote'})[type]
  if (!tag) throw Error('Unsupported article block '+type)
  return `<${tag}>${inline(text)}</${tag}>`
}

export function comparison(type, text, content, inline, lang, score) {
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
