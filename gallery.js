// Keep the two video links playable even when scripting is unavailable.
const players = document.querySelectorAll('video')
for (const player of players) {
  player.addEventListener('play', () => {
    for (const other of players) if (other !== player) other.pause()
  })
  const article = player.closest('article')
  const name = article.querySelector('h3').textContent
  const file = article.querySelector('.save')
  const poster = player.poster
  const edits = article.querySelectorAll('[data-cut]')
  for (const edit of edits) {
    edit.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (player.src !== edit.href) {
        player.pause()
        player.src = edit.href
        player.setAttribute('aria-label', name + ' ' + edit.textContent)
        if (edit === edits[0]) player.poster = poster
        else player.removeAttribute('poster')
        for (const link of edits) link.removeAttribute('aria-current')
        edit.setAttribute('aria-current', 'true')
        file.href = edit.href
        file.download = article.id.replace('-video', '') + '-' + edit.pathname.split('/').pop()
      }
      player.play().catch(() => {
        if (player.error) window.location.href = edit.href
      })
    })
  }
}

// Reading pages retain the source drafts alongside their formatted text.
for (const button of document.querySelectorAll('[data-copy]')) {
  const raw = document.getElementById(button.dataset.copy).content.textContent
  button.hidden = false
  button.addEventListener('click', async () => {
    const status = button.parentElement.querySelector('[role=status]')
    try {
      await navigator.clipboard.writeText(raw)
      status.textContent = 'Copied'
    } catch {
      const source = document.createElement('textarea')
      source.setAttribute('aria-label', 'Draft to copy')
      source.readOnly = true
      source.value = raw
      button.parentElement.after(source)
      source.select()
      button.hidden = true
      status.textContent = 'Select and copy below.'
    }
  })
}
const sectionLinks = [...document.querySelectorAll('.contents a[href^="#"]')]
if (sectionLinks.length) {
  function activeSection() {
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
    const before = sectionLinks.filter(link =>
      document.querySelector(link.hash).getBoundingClientRect().top < window.innerHeight * .35
    )
    const active = atEnd ? sectionLinks.at(-1) : before.at(-1) || sectionLinks[0]
    for (const link of sectionLinks) {
      if (link === active) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  window.addEventListener('scroll', activeSection, {passive:true})
  window.addEventListener('resize', activeSection)
  activeSection()
}
