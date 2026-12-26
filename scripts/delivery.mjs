import { readFileSync } from 'node:fs'
import { esc } from './prose.mjs'

const sql = readFileSync('docs/assets/delivery.sql','utf8').trim()
const pic = (name,alt,caption='') => `<figure class="picture">
  <img src="/assets/${name}.webp" width="1774" height="887" alt="${esc(alt)}">
${caption ? '<figcaption>'+esc(caption)+'</figcaption>' : ''}
</figure>`

export function deliveryBlock(kind, lang) {
  const t = (en,de,ru) => ({en,de,ru})[lang]
  const first=t('At checkout','Beim Kauf','При покупке'),last=t('Latest estimate','Letzte Prognose','Последний прогноз')
  const oct=t('October','Oktober','Октябрь'),nov=t('November','November','Ноябрь')
  if (kind==='cover') return pic('corporate-brain-ai-data-analyst-agents',t('A warehouse in the shape of a head connects files and parcels by conveyor belt.','Ein Förderband verbindet Akten und Pakete in einem Lagerhaus in Kopfform.','Склад в форме головы. Конвейер связывает архив документов и полки с посылками.'))
  if (kind==='parcel') return pic('delivery-parcel',t('A shipping label peels back to reveal the earlier date.','Unter dem neuen Versandetikett kommt der alte Termin zum Vorschein.','Под новой наклейкой виден прежний срок доставки.'),t('NOV-0901  ·  Promised Tuesday. Revised to Thursday. Delivered Wednesday.','NOV-0901  ·  Dienstag zugesagt. Auf Donnerstag verschoben. Mittwoch geliefert.','NOV-0901  ·  Обещали ко вторнику. Перенесли на четверг. Привезли в среду.'))
  if (kind==='chart') {
    const diff=t('percentage points','Prozentpunkte','п. п.')
    return `<figure class="diagram chart"><h3>${t('Which date counts?','Welcher Termin zählt?','Какой срок выберем?')}</h3>
    <div class="toggles"><button aria-pressed="false" data-value="86">${first}</button><button aria-pressed="true" data-value="94">${last}</button></div>
    ${[oct,nov].map((s,j)=>`<div class="bar"><span>${s}</span><div class="track"><div class="fill" style="width:${j?94:88}%"></div></div><b>${j?94:88}%</b></div>`).join('')}
    <div role="status" data-unit="${diff}">+6 ${diff}</div>
    <figcaption>${t('Share delivered on time. Each bar starts at zero and represents 1,000 deliveries.','Anteil pünktlicher Lieferungen. Jeder Balken beginnt bei null und steht für 1.000 Lieferungen.','Доля доставок в срок. Обе шкалы начинаются с нуля. В каждом месяце 1 000 доставок.')}</figcaption></figure>`
  }
  if (kind==='architecture') {
    const box=(title,desc,cls='')=>`<div class="box ${cls}"><b>${title}</b><span>${desc}</span></div>`
    return `<figure class="diagram"><h3>${t('How an answer gets checked','Wie eine Antwort geprüft wird','Как проверить ответ')}</h3>
    <div class="split">${box(t('Corporate memory','Unternehmens&shy;wissen','Память компании'),t('Decision, owner, dates, tested rule','Beschluss, Zuständigkeit, Frist, geprüfte Regel','Решение, ответственный, сроки, правило'))}
    ${box(t('Source records','Quelldaten','Исходные данные'),t('Orders, promises, delivery scans','Bestellungen, Termine, Zustellscans','Заказы, сроки, отметки о вручении'))}</div>
    <div class="arrows">↘　　　 ↙</div>
    ${box(t('AI data analyst agent','KI-Agent für Datenanalyse','ИИ-аналитик'),t('Select a rule · Query permitted rows · Check exceptions','Regel wählen · Erlaubte Daten abfragen · Ausnahmen prüfen','Выбрать правило · Запросить доступные данные · Проверить исключения'),'ink')}
    <div class="arrows">↓</div>
    ${box(t('Editor reviews the claim','Redaktion prüft die Aussage','Редактор проверяет вывод'),t('Rate, denominator, evidence, limitations','Quote, Grundgesamtheit, Belege, Grenzen','Доля, знаменатель, подтверждения, ограничения'))}
    <div class="feedback">↺ &nbsp;${t('A correction goes back to the metric owner for review.','Korrekturen prüft die für die Kennzahl verantwortliche Person.','Поправку проверяет ответственный за показатель.')}</div></figure>`
  }
  if (kind==='schema') {
    return `<figure class="diagram"><h3>${t('One order, two promises','Eine Bestellung, zwei Termine','Один заказ, два срока')}</h3>
    <div class="record"><b>deliveries</b><div>order_id <strong>NOV-0901</strong></div><div>delivered_on <strong>2026-11-11</strong></div></div>
    <div class="join">1 &nbsp; ─── order_id ─── &nbsp; N</div>
    <div class="record"><b>promise_events</b><div>order_id <span>version</span> <span>promised_on</span></div><div>NOV-0901 <span>1</span> <strong>2026-11-10</strong></div><div>NOV-0901 <span>2</span> <strong>2026-11-12</strong></div></div>
    <figcaption>${t('Join by order ID. Select one date per rule before counting orders.','Über die Bestellnummer verknüpfen. Vor dem Zählen pro Regel einen Termin auswählen.','Связь по номеру заказа. Перед подсчётом заказов выберите по одной дате для каждого правила.')}</figcaption></figure>`
  }
  if (kind==='sql') {
    return `<div class="code"><a download="delivery.sql" href="/assets/delivery.sql">↓ &nbsp; ${t('Download the SQLite example','SQLite-Beispiel herunterladen','Скачать пример для SQLite')}</a><details><summary>${t('Read the SQL','SQL anzeigen','Показать SQL')}</summary><pre>${esc(sql)}</pre></details></div>`
  }
  throw Error('Unknown delivery figure '+kind)
}
