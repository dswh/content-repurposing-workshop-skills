const room = document.querySelector('#room')
const result = document.querySelector('#result')
const reply = document.querySelector('#reply')
const toggle = document.querySelector('#toggle')
const copy = document.querySelector('#copy')
const copyLabel = copy.querySelector('span')
const tables = [
  { seats: 2, free: true },
  { seats: 4, free: false },
  { seats: 2, free: false },
  { seats: 4, free: true },
  { seats: 2, free: false },
  { seats: 2, free: true }
]
const chair = `<path d="M-17 -9Q-17 -13 -11 -14Q0 -16 11 -14Q17 -13 17 -9V9Q17 14 11 14H-11Q-17 14 -17 9Z" fill="currentColor"/>
<path d="M-11 -8Q0 -11 11 -8" fill="none" stroke="#102f31" stroke-width="2.5" stroke-linecap="round"/>`
function drawTable(table,index) {
  const number = index + 1
  const status = table.free ? 'Free' : 'Taken'
  const four = table.seats === 4
  const chairs = four ? [0,90,180,270] : [0,180]
  return `<div class="table ${table.free?'free':''} ${number===4?'focus':''}" role="listitem" aria-label="Table ${number}, ${table.seats} seats, ${status}">
    <svg viewBox="-70 -70 140 140" aria-hidden="true">
      ${chairs.map(angle => `<g transform="rotate(${angle}) translate(0 -51)">${chair}</g>`).join('')}
      ${four ? '<rect x="-38" y="-38" width="76" height="76" rx="15" fill="currentColor"/>' : '<circle r="36" fill="currentColor"/>'}
      <text y="-3">${number}</text><text y="16" class="seats">${table.seats} seats</text>
    </svg>
  </div>`
}
function redraw() {
  const fit = tables.find(table => table.free && table.seats >= 4)
  const seats = tables.reduce((total,table) => total + (table.free ? table.seats : 0),0)
  room.innerHTML = tables.map(drawTable).join('')
  result.textContent = fit ? 'Table 4 fits four' : seats + ' seats free, no table for four'
  reply.textContent = fit
    ? 'We have a table that seats four. What time would you like to come in?'
    : 'I only have two separate tables for two. Would you like me to check another time for a table together?'
  toggle.textContent = fit ? 'Mark Table 4 taken' : 'Free Table 4'
  copyLabel.textContent = 'Copy reply'
}
toggle.addEventListener('click', () => {
  tables[3].free = !tables[3].free
  redraw()
})
copy.addEventListener('click', async () => {
  const text = reply.textContent
  try {
    await navigator.clipboard.writeText(text)
    if (reply.textContent === text) copyLabel.textContent = 'Copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(reply)
    const selected = window.getSelection()
    selected.removeAllRanges()
    selected.addRange(range)
    copyLabel.textContent = 'Copy selected text'
  }
})
redraw()
