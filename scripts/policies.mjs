import { social } from '../content/site.mjs'
import { privacy } from '../content/privacy.mjs'
import { publication } from '../content/publication.mjs'
import { rights } from '../content/rights.mjs'

const pages = { privacy, copyright: rights, 'data-policy': publication }
const updated = '2026-12-11'

const labels = {
  en: {
    nav: 'Site policies', privacy: 'Privacy', copyright: 'Copyright', 'data-policy': 'Data and corrections',
    updated: 'Updated', pages: 'GitHub Pages and IP addresses', github: 'GitHub privacy statement',
    berlin: 'File a complaint in Berlin', gdpr: 'General Data Protection Regulation',
    x: 'X privacy policy', contact: 'Contact @makagonovdenis on X', terms: 'GitHub terms of service',
    warning: 'Please keep personal details out of public posts. For a privacy request, ask for a private channel first.',
    source: 'Synthetic data by Denis Makagonov. Version 1, 11 December 2026. The CSV reflects your inputs. The SQL uses the starting values.',
    reproduce: 'Read the method and download SQL', data: 'Data source and method'
  },
  de: {
    nav: 'Hinweise zur Website', privacy: 'Datenschutz', copyright: 'Urheberrecht', 'data-policy': 'Daten und Korrekturen',
    updated: 'Stand', pages: 'GitHub Pages und IP-Adressen', github: 'Datenschutzerklärung von GitHub',
    berlin: 'Beschwerde in Berlin einreichen', gdpr: 'Datenschutz-Grundverordnung',
    x: 'Datenschutzerklärung von X', contact: 'Kontakt auf X über @makagonovdenis', terms: 'Nutzungsbedingungen von GitHub',
    warning: 'Veröffentliche keine persönlichen Angaben. Frag bei Datenschutzanliegen zuerst nach einem vertraulichen Kontaktweg.',
    source: 'Synthetische Daten von Denis Makagonov. Version 1 vom 11. Dezember 2026. Die CSV-Datei übernimmt deine Eingaben. Die SQL-Abfrage verwendet die Ausgangswerte.',
    reproduce: 'Methode nachlesen und SQL herunterladen', data: 'Datenquelle und Methode'
  },
  ru: {
    nav: 'Правила сайта', privacy: 'Конфиденциальность', copyright: 'Авторские права', 'data-policy': 'Данные и исправления',
    updated: 'Обновлено', pages: 'GitHub Pages и IP-адреса', github: 'Политика конфиденциальности GitHub',
    berlin: 'Подать жалобу в Берлине', gdpr: 'Общий регламент ЕС по защите данных',
    x: 'Политика конфиденциальности X', contact: 'Написать @makagonovdenis в X', terms: 'Условия использования GitHub',
    warning: 'Не оставляйте личные данные в открытых сообщениях. По вопросам конфиденциальности сначала запросите закрытый канал связи.',
    source: 'Синтетические данные подготовил Денис Макагонов. Версия 1 от 11 декабря 2026 года. В CSV учитываются ваши значения, а в запросе SQL используются исходные параметры.',
    reproduce: 'Прочитать о методике и скачать SQL', data: 'Источник данных и методика'
  }
}

const urls = {
  pages: 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection',
  github: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  x: 'https://x.com/en/privacy',
  contact: social,
  berlin: 'https://www.datenschutz-berlin.de/buergerinnen-und-buerger/beschwerde/',
  gdpr: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679',
  terms: 'https://docs.github.com/en/site-policy/github-terms/github-terms-of-service',
  inter: '/assets/inter-LICENSE.txt',
  manrope: '/assets/manrope-LICENSE.txt',
  icons: '/assets/icons-LICENSE.txt'
}

const licenceNames = {inter: 'Inter', manrope: 'Manrope', icons: 'Bootstrap Icons'}

export function policyNav(lang, link) {
  const local = labels[lang]
  const links = Object.keys(pages).map(key => `<a href="${link(key)}">${local[key]}</a>`)
  return `<nav class="policy-nav" aria-label="${local.nav}">${links.join('')}</nav>`
}

export function dataLink(lang, link) {
  return `<a class="data-link" href="${link('data-policy')}#subscriptions">${labels[lang].data}</a>`
}

export function renderPolicies({lang, t, link, page, esc, authorsName}) {
  const local = labels[lang]
  const date = new Intl.DateTimeFormat(lang, { dateStyle:'long', timeZone:'UTC' }).format(new Date(updated))
  function references(keys) {
    if (!keys?.length) return ''
    const anchor = key => {
      const url = key === 'reproduce' ? link('articles/subscription-revenue')
        : Object.hasOwn(pages,key) ? link(key) : urls[key]
      const text = local[key] ?? licenceNames[key]
      if (!url || !text) throw Error('Missing policy link ' + key)
      return `<li><a href="${esc(url)}" rel="noreferrer">${esc(text)}</a></li>`
    }
    return `<ul class="references">${keys.map(anchor).join('')}</ul>`
  }
  for (const [slug,translations] of Object.entries(pages)) {
    const {title, lead, controller, sections} = translations[lang]
    const contact = controller ? `<section>
      <h2>${esc(controller)}</h2>
      <address>${authorsName} · ${esc(t.city)}</address>
      ${references(['contact'])}
      <p>${esc(local.warning)}</p>
    </section>` : ''
    const content = sections.map(({heading, paragraphs, links},index) => {
      const isExample = slug === 'data-policy' && index === 0
      const isReport = slug === 'data-policy' && index === sections.length - 1
      const extra = isExample ? ['reproduce','copyright'] : isReport ? ['contact'] : links
      return `<section${isExample?' id="subscriptions"':''}>
        <h2>${esc(heading)}</h2>
        ${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('\n')}
        ${isExample?`<p class="provenance">${esc(local.source)}</p>`:''}
        ${references(extra)}
      </section>`
    }).join('\n').replace(/^[\t ]+$/gm, '')
    page(slug, title, lead, `<article class="reading policy policy-${slug}">
      <p class="tag">${local.updated} <time datetime="${updated}">${date}</time></p>
      <h1>${esc(title)}</h1>
      <p class="sub">${esc(lead)}</p>
      <div class="prose">${contact}${content}</div>
    </article>`)
  }
}
