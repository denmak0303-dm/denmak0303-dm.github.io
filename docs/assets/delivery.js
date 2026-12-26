for (const chart of document.querySelectorAll('.diagram.chart')) {
  const buttons = chart.querySelectorAll('button')
  const baseline = parseInt(chart.querySelector('.bar b').textContent, 10)
  const result = chart.querySelector('.bar+.bar')
  const status = chart.querySelector('[role=status]')
  for (const button of buttons) button.addEventListener('click', () => {
    for (const other of buttons) other.setAttribute('aria-pressed', String(other === button))
    const rate = Number(button.dataset.value)
    result.querySelector('.fill').style.width = rate + '%'
    result.querySelector('b').textContent = rate + '%'
    const delta = rate - baseline
    status.textContent = (delta < 0 ? '−' : '+') + Math.abs(delta) + ' ' + status.dataset.unit
  })
}
