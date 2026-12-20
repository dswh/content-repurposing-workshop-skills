const $ = id => document.getElementById(id)
const icon = id => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`
const pantry = new Set(sample)
let expanded = false

// Draw a different steel bowl for each recipe using the ingredients it contains.
function bowl({ color, needs }) {
  const shapes = {
    rice: '<path d="M-3 0h7" fill="none" stroke="#fff5bc" stroke-width="3" stroke-linecap="round"/>',
    peas: '<circle r="4.5" fill="#80b949"/>',
    tomato: '<path d="M-5-4h10l-1 9h-9z" fill="#f24629"/>',
    potato: '<path d="M-7-5h11l3 11H-6z" fill="#fc5"/>',
    chickpeas: '<path d="M-5 1Q-5-5 0-4L5-6L4-2Q8 4 1 5Q-5 6-5 1Z" fill="#ffd185"/>',
    paneer: '<rect x="-6" y="-6" width="12" height="12" rx="1" fill="#fff7da"/>',
    spinach: '<ellipse rx="7" ry="3.5" fill="#46834a"/>',
    onion: '<path d="M-6 0Q0 8 6 0" fill="none" stroke="#8b447c" stroke-width="2"/>',
    garlic: '<ellipse rx="5" ry="2" fill="#fff7d4"/>'
  }
  const toppings = Object.keys(shapes).filter(key => needs[key])
  const points = [[31,27],[47,19],[61,17],[76,25],[87,32],[61,29],[42,33],[71,39],[32,43],[52,45],[89,45],[21,36],[100,35],[70,51],[41,52]]
  const garnish = points.map(([x,y],i) =>
    `<g transform="translate(${x} ${y}) rotate(${i*73})">${shapes[toppings[i % toppings.length]]}</g>`
  ).join('')
  const flecks = [[26,34],[38,22],[41,39],[56,24],[83,38],[93,29],[75,32],[61,45],[69,18],[97,40],[28,41],[49,29],[31,31],[48,46],[79,43]]
    .map(([x,y],i) => `<ellipse cx="${x}" cy="${y}" rx="${i%2 && needs.rice ? '3.4' : '2'}" ry="1" fill="${i%2 && needs.rice ? '#fff8bf' : '#6f3d18'}" transform="rotate(${85*i} ${x} ${y})"/>`).join('')
  return `<svg class="dish" viewBox="0 0 120 88" aria-hidden="true" stroke="#1b3324" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="59" cy="79" rx="40" ry="4" fill="#dcd6b9" stroke="none"/>
    <path fill="#377acc" d="M5 36Q9 79 60 79T115 36Z"/>
    <path fill="none" stroke="#fff3c9" d="M17 56Q60 81 103 56"/>
    <ellipse cx="60" cy="36" rx="55" ry="23" fill="#fffbea"/>
    <path d="M12 37Q12 25 24 22Q30 13 42 14Q57 6 70 12Q83 10 90 20Q105 19 108 37Q105 53 60 54Q16 53 12 37Z" fill="${color}" stroke-width="2"/>
    <g stroke="none">${flecks}</g><g stroke-width="1.5">${garnish}</g>
  </svg>`
}

function row({recipe, missing}) {
  const label = missing.length
    ? 'Missing ' + missing.map(key => ingredients[key].toLowerCase()).join(', ')
    : '<span class="ready">You have everything</span>'
  return `<button class="recipe" data-id="${recipes.indexOf(recipe)}">${bowl(recipe)}
    <span><strong>${recipe.name}</strong><small>${label}</small></span>${icon('right')}</button>`
}

function refresh() {
  $('count').textContent = pantry.size
  $('clear').disabled = !pantry.size
  $('example').disabled = pantry.size === sample.length && sample.every(key => pantry.has(key))
  for (const button of $('ingredients').children) {
    const has = pantry.has(button.value)
    button.setAttribute('aria-pressed', has)
    button.innerHTML = icon(has ? 'tick' : 'plus') + ingredients[button.value]
  }
  const ranked = rank(pantry)
  const ready = ranked.filter(item => !item.missing.length).length
  $('result-summary').textContent = !ranked.length ? 'Your pantry is empty.' :
    ready ? (ready === 1 ? 'You can make 1 dish' : 'You can make ' + ready + ' dishes') + ' without buying anything.' :
      'The closest recipes come first. Pick one to see how much to buy.'
  $('results').innerHTML = ranked.length
    ? (expanded ? ranked : ranked.slice(0,3)).map(row).join('')
    : '<div class="empty">Choose an ingredient to see recipes that use it, or try the sample pantry.</div>'
  $('more').hidden = ranked.length <= 3
  $('more').textContent = expanded ? 'Show fewer recipes' : 'Show all ' + ranked.length + ' matches'
  $('more').setAttribute('aria-expanded', expanded)
}

for (const key of Object.keys(ingredients)) {
  const button = document.createElement('button')
  button.className = 'chip'
  button.value = key
  button.onclick = () => {
    if (pantry.has(key)) pantry.delete(key)
    else pantry.add(key)
    expanded = false
    refresh()
  }
  $('ingredients').append(button)
}
$('clear').onclick = () => { pantry.clear(); expanded = false; refresh() }
$('example').onclick = () => {
  pantry.clear()
  sample.forEach(key => pantry.add(key))
  expanded = false
  refresh()
}
$('more').onclick = () => { expanded = !expanded; refresh() }

function plan({ recipe, have, missing }) {
  const list = keys => keys.map(key => `<li>${recipe.needs[key]}</li>`).join('')
  const shopping = missing.map(key =>
    `<li><label><input type="checkbox"><span>${recipe.needs[key]}</span></label></li>`
  ).join('')
  return `<section class="shopping"><h3>Shopping list</h3>
    ${missing.length ? '<ul>' + shopping + '</ul>' : '<p>Nothing to buy. Check that you have enough of each ingredient below.</p>'}
    </section>
    ${have.length ? '<h3>From your pantry</h3><ul>' + list(have) + '</ul>' : ''}
    <p>${recipe.name === 'Chana chaat' ? 'Keep salt handy.' : 'Keep oil, salt and water handy.'}</p>
    <h3>How to cook it</h3>
    <ol>${recipe.steps.map(step => '<li>' + step + '</li>').join('')}</ol>`
}

function download(item) {
  const title = item.recipe.name
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Pantry Picnic</title>
<style>
:root{color-scheme:light}body{font:17px/1.5 system-ui,sans-serif;color:#1b3324;background:#fffcf0;max-width:40em;margin:auto;padding:2em 6%}
h1,h3{font-family:Georgia,serif;line-height:1.1;margin:0 0 .45em}
h1{font-size:2.45em}h3{font-size:1.45em}li{padding:.2em}ul,ol{padding-left:1.25em}
.shopping{background:#ffed92;border-radius:1em;padding:1em;margin:1.5em 0}
.shopping ul{padding:0;list-style:none}.shopping ul,.shopping p{margin:0}
input{width:1.25em;height:1.25em;vertical-align:middle;margin-right:.6em;accent-color:#305539}
label{cursor:pointer}input:checked+span{text-decoration:line-through}
footer{font:700 1.2em Georgia;border-top:2px solid;padding-top:1em;margin-top:2em}
.dish{width:6em;float:right;margin:0 0 10px 8px}
@media(max-width:480px){.dish{width:4em}h1{font-size:2em}}
@media print{body{font-size:11pt;background:white;padding:0}.shopping{border:1pt solid}li,h3{break-inside:avoid}h3{break-after:avoid}}
</style></head><body>${bowl(item.recipe)}<h1>${title}</h1><p>Vegetarian dinner for two</p>
${plan(item)}<footer>Pantry Picnic</footer></body></html>`
  const url = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = 'pantry-picnic-' + title.toLowerCase().replaceAll(' ', '-') + '.html'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
function showPaper(html, back = false) {
  $('paper').innerHTML = html
  $('back').hidden = !back
  if (!$('detail').open) $('detail').showModal()
  $('detail').scrollTop = 0
  $('detail-title').focus({preventScroll:true})
}
function book() {
  showPaper(`<h2 id="detail-title" tabindex="-1">Recipe book</h2>
    <p>Each dish serves two. Choose one to check it against your pantry.</p>
    ${recipes.map(recipe => row(match(recipe, pantry))).join('')}`)
}
function choose(event) {
  const button = event.target.closest('[data-id]')
  if (!button) return
  const recipe = recipes[button.dataset.id]
  const item = match(recipe, pantry)
  showPaper(`<h2 id="detail-title" tabindex="-1">${recipe.name}</h2>
    <p>Vegetarian dinner for two</p>
    <button class="primary" id="save">Download dinner plan ${icon('download')}</button>
    <p class="explain">A printable HTML recipe and shopping list</p>
    ${plan(item)}`, event.currentTarget === $('paper'))
  $('save').onclick = () => download(item)
}
$('results').onclick = choose
$('paper').onclick = choose
$('back').onclick = book
$('open-book').onclick = book
$('dismiss').onclick = () => $('detail').close()
refresh()
