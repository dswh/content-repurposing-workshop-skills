'use strict'
const get = id => document.getElementById(id)
const moving = Object.fromEntries(['scan','estimate','reply','rule','state'].map(id => [id, get(id).textContent]))
const stuck = {
  scan: 'Sorting centre',
  estimate: 'Unavailable',
  state: 'No new scan',
  reply: 'I’m sorry the tracking has stopped updating. The last scan was at the sorting centre. I don’t have a reliable delivery date yet. I’ll check with the carrier and write back when I hear from them.',
  rule: 'Keep the request open. Assign someone to contact the carrier and follow up with the customer.'
}
let active = 'moving'
let timer
function change(value) {
  active = value
  const delayed = value === 'stuck'
  document.body.classList.toggle('delayed', delayed)
  for (const [id, text] of Object.entries(delayed ? stuck : moving)) get(id).textContent = text
  for (const option of ['moving','stuck']) get(option).setAttribute('aria-pressed', String(value === option))
  get('status').textContent = ''
  get('copy').querySelector('span').textContent = 'Copy reply'
  clearTimeout(timer)
}
for (const option of ['moving','stuck']) get(option).addEventListener('click', () => change(option))
get('copy').addEventListener('click', async () => {
  const mode = active
  const field = get('reply')
  get('status').textContent = ''
  try {
    await navigator.clipboard.writeText(field.textContent)
  } catch {
    if (mode !== active) return
    const selection = window.getSelection()
    const range = document.createRange()
    field.focus({preventScroll:true})
    range.selectNodeContents(field)
    selection.removeAllRanges()
    selection.addRange(range)
    let copied = false
    try { copied = document.execCommand('copy') } catch {}
    if (!copied) {
      get('status').textContent = 'Use your device’s Copy command on the selected text.'
      return
    }
    selection.removeAllRanges()
    get('copy').focus({preventScroll:true})
  }
  if (mode !== active) return
  const label = get('copy').querySelector('span')
  label.textContent = 'Copied!'
  clearTimeout(timer)
  timer = setTimeout(() => { label.textContent = 'Copy reply' }, 2200)
})
get('download').addEventListener('click', () => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([get('reply').textContent + '\n'], {type:'text/plain;charset=utf-8'}))
  link.download = 'order-1842-' + active + '.txt'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
})
