'use strict'

const menu = document.querySelector('.compact')
if (menu) {
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false
      menu.querySelector('summary').focus()
    }
  })
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false
  })
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target)) menu.open = false
  })
}

const calculator = document.querySelector('.calculator')
if (calculator) {
  const count = calculator.querySelector('#count')
  const price = calculator.querySelector('#price')
  const month = calculator.querySelector('#month')
  const csv = calculator.querySelector('.download')
  const outputs = calculator.querySelectorAll('output')
  const bars = calculator.querySelectorAll('meter')
  const error = calculator.querySelector('.error')
  const money = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2
  })

  function update() {
    const valid = count.validity.valid && price.validity.valid
    error.hidden = valid
    csv.hidden = !valid
    if (!valid) {
      outputs.forEach(output => {output.value = '—'})
      bars.forEach(bar => {bar.value = 0})
      return
    }
    const total = count.valueAsNumber * price.valueAsNumber
    const values = [month.value === '0' ? total : 0, total / 12]
    values.forEach((value,i) => {
      outputs[i].value = money.format(value)
      bars[i].max = total
      bars[i].value = value
    })
    const rows = ['month,cash_eur,allocated_eur']
    for (let i=0; i<12; i++) {
      const monthNumber = (9 + i) % 12 + 1
      rows.push([monthNumber, i===0 ? total : 0, Number((total/12).toFixed(8))].join(','))
    }
    csv.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.join('\r\n') + '\r\n')
  }
  calculator.addEventListener('input',update)
  calculator.querySelector('.reset').addEventListener('click', () => {
    count.value = count.defaultValue
    price.value = price.defaultValue
    month.selectedIndex = 0
    update()
  })
  update()
}
