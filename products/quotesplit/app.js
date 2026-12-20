'use strict'

const byId = id => document.getElementById(id)
const fee = byId('fee')
const rate = byId('rate')
const slider = byId('slider')
const presets = document.querySelectorAll('[data-rate]')
const examples = document.querySelectorAll('[data-example]')
const copyButton = byId('copyMessage')
const downloadButton = byId('downloadPlan')
const liveStatus = byId('status')
const formatter = new Intl.NumberFormat('en-IN', {maximumFractionDigits: 2})
let current = null
let copyTimer

function amount(paise) {
  return '₹' + formatter.format(paise / 100)
}

function parseFee(value) {
  const clean = value.trim().replace(/^₹\s*/, '')
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{0,2})?$/.test(clean)) return null
  const [rupees, fraction = ''] = clean.replaceAll(',', '').split('.')
  const paise = Number(rupees) * 100 + Number(fraction.padEnd(2, '0'))
  return paise >= 100 && paise <= 999999999 ? paise : null
}

function split(paise, percentage) {
  // Round the first payment once, then keep the exact remainder.
  const deposit = Math.floor((paise * percentage + 50) / 100)
  const balance = paise - deposit
  const total = amount(paise)
  const first = amount(deposit)
  const last = amount(balance)
  return {
    paise, percentage, deposit, balance, total, first, last,
    message: `The project fee is ${total}. To get started, I ask for a ${percentage}% deposit of ${first}. The remaining ${last} is due when I hand over the final files.`
  }
}

function error(input, message) {
  const description = byId(input.id + 'Error')
  input.setAttribute('aria-invalid', String(Boolean(message)))
  description.hidden = !message
  description.textContent = message
}

function renderComparison(paise) {
  const table = document.querySelector('table')
  table.classList.toggle('large', paise >= 10000000 || paise % 100 !== 0)
  byId('comparisonTitle').textContent = paise ? 'Compare deposits on ' + amount(paise) : 'Example deposits on ₹40,000'
  const base = paise || 4000000
  for (const link of examples) {
    const cells = link.closest('tr').cells
    const example = split(base, Number(link.dataset.example))
    cells[1].textContent = example.first
    cells[2].textContent = example.last
  }
  const change = split(base, 40).deposit - split(base, 25).deposit
  byId('difference').textContent = 'Moving from 25% to 40% brings ' + amount(change) + ' forward. The total stays the same.'
}

function render() {
  clearTimeout(copyTimer)
  showCopied(false)
  liveStatus.textContent = ''
  const paise = parseFee(fee.value)
  const percentage = /^\d{1,2}$/.test(rate.value) ? Number(rate.value) : 0
  error(fee, paise ? '' : 'Enter ₹1 to ₹99,99,999.99 with up to two decimal places.')
  error(rate, percentage ? '' : 'Choose a whole percentage from 1 to 99.')
  if (percentage) {
    slider.value = String(percentage)
    slider.setAttribute('aria-valuetext', percentage + '%')
    slider.style.setProperty('--fill', ((percentage - 1) / 98 * 100) + '%')
  }
  for (const button of presets) button.setAttribute('aria-pressed', String(Number(button.dataset.rate) === percentage))
  current = paise && percentage ? split(paise, percentage) : null
  byId('total').textContent = paise ? amount(paise) : '-'
  byId('firstRate').textContent = percentage ? percentage + '%' : ''
  byId('lastRate').textContent = percentage ? (100 - percentage) + '%' : ''
  for (const id of ['first', 'last']) {
    const text = current ? current[id] : '-'
    byId(id).textContent = text
    byId(id).classList.toggle('long', text.length > 11)
  }
  byId('message').textContent = current ? current.message : 'Check your fee and deposit to preview the message.'
  copyButton.disabled = downloadButton.disabled = !current
  renderComparison(paise)
}

function useRate(value) {
  rate.value = value
  render()
}

fee.addEventListener('input', render)
fee.addEventListener('focus', () => {
  if (parseFee(fee.value)) fee.value = fee.value.replace(/[₹,\s]/g, '')
  fee.select()
})
fee.addEventListener('blur', () => {
  const value = parseFee(fee.value)
  if (value) fee.value = formatter.format(value / 100)
})
rate.addEventListener('focus', () => rate.select())
rate.addEventListener('input', render)
rate.addEventListener('blur', () => {
  if (current) rate.value = String(current.percentage)
})
for (const input of [fee, rate]) {
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && current) {
      input.blur()
      if (matchMedia('(max-width: 900px)').matches) byId('plan').scrollIntoView()
    }
  })
}
slider.addEventListener('input', () => useRate(slider.value))
slider.addEventListener('change', () => useRate(slider.value))
for (const button of presets) button.addEventListener('click', () => useRate(button.dataset.rate))
for (const link of examples) link.addEventListener('click', () => {
  if (!parseFee(fee.value)) fee.value = '40,000'
  useRate(link.dataset.example)
})
byId('reset').addEventListener('click', () => {
  fee.value = '40,000'
  useRate('25')
})

function showCopied(copied) {
  copyButton.querySelector('use').setAttribute('href', copied ? '#check' : '#copy')
  copyButton.querySelector('span').textContent = copied ? 'Copied!' : 'Copy message'
}

copyButton.addEventListener('click', async () => {
  const plan = current
  if (!plan) return
  try {
    await navigator.clipboard.writeText(plan.message)
  } catch {
    if (plan !== current) return
    const selection = window.getSelection()
    const range = document.createRange()
    const message = byId('message')
    message.focus({preventScroll:true})
    range.selectNodeContents(message)
    selection.removeAllRanges()
    selection.addRange(range)
    let copied = false
    try { copied = document.execCommand('copy') } catch {}
    if (!copied) {
      liveStatus.textContent = 'Use your device’s Copy command on the selected message.'
      return
    }
    selection.removeAllRanges()
    copyButton.focus({preventScroll:true})
  }
  if (plan !== current) return
  clearTimeout(copyTimer)
  showCopied(true)
  liveStatus.textContent = ''
  copyTimer = setTimeout(() => showCopied(false), 2300)
})

async function makePNG(plan) {
  if (document.fonts) {
    await Promise.all([
      document.fonts.load('700 48px DM', '₹40,000'),
      document.fonts.load('500 36px DM', '₹40,000'),
      document.fonts.load('500 72px Plex', '40,000')
    ])
  }
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1360
  const context = canvas.getContext('2d')
  const ink = '#201e1b'
  const rust = '#bc3515'
  const orange = '#ff572d'
  function rect(x, y, width, height, colour) {
    context.fillStyle = colour
    context.fillRect(x, y, width, height)
  }
  function label(text, x, y, size, settings = {}) {
    const {weight = 500, colour = ink, align = 'left', font = 'DM', width = 880} = settings
    context.font = weight + ' ' + size + 'px ' + font + ', DM, Arial, sans-serif'
    context.textAlign = align
    context.fillStyle = colour
    context.fillText(text, x, y, width)
  }
  rect(0, 0, 1200, 1360, orange)
  rect(80, 80, 1040, 1175, '#fffdf6')
  context.beginPath()
  context.moveTo(80,1254)
  for (let x = 80; x < 1120; x += 40) {
    context.lineTo(x + 20, 1275)
    context.lineTo(x + 40, 1254)
  }
  context.closePath()
  context.fill()
  label('Payment plan', 160, 240, 82, {weight:700})
  label('INR', 1040, 240, 38, {align:'right', font:'Plex'})
  label('Project fee', 160, 356, 42)
  label(plan.total, 1040, 356, 46, {font:'Plex',align:'right',width:560})
  rect(160, 411, 880, 3, ink)
  label('Before work starts', 160, 518, 43, {colour:rust})
  label(plan.percentage + '%', 1040, 518, 42, {font:'Plex',align:'right',colour:rust})
  label(plan.first, 154, 655, 114, {font:'Plex',colour:rust})
  rect(160, 734, 880, 2, '#cbc5b9')
  label('At handover of the final files', 160, 839, 43, {width:700})
  label((100 - plan.percentage) + '%', 1040, 839, 42, {font:'Plex',align:'right'})
  label(plan.last, 154, 976, 114, {font:'Plex'})
  for (let x = 160; x < 1040; x += 32) rect(x, 1065, 16, 3, '#979185')
  label('QuoteSplit', 160, 1175, 38, {weight:700})
  label('Proposed payments', 1040, 1175, 34, {align:'right'})
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG unavailable')), 'image/png'))
}

downloadButton.addEventListener('click', async () => {
  const plan = current
  if (!plan) return
  liveStatus.textContent = ''
  downloadButton.disabled = true
  try {
    const png = await makePNG(plan)
    if (current !== plan) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(png)
    link.download = 'quotesplit-inr-' + plan.paise / 100 + '-' + plan.percentage + 'pct.png'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 60000)
  } catch {
    if (current === plan) liveStatus.textContent = 'Couldn’t create an image. You can still copy the message.'
  } finally {
    downloadButton.disabled = !current
  }
})

render()
