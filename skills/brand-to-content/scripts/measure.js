() => {
  // Run as a read-only browser evaluation on a public page. No requests or writes.
  const sample = [], counts = new Map()
  const round = n => Math.round(n * 100) / 100
  const region = 'body, main, header, nav, section, h1, h1 span, h2, h3, p, a, button, article, img, video, svg, div'
  for (const el of document.querySelectorAll(region)) {
    if (sample.length === 90) break
    const r = el.getBoundingClientRect()
    if (r.bottom <= 0 || r.right <= 0 || r.x >= innerWidth || r.y >= innerHeight || r.width < 3 || r.height < 3) continue
    if (el.closest('form, [hidden], [contenteditable="true"]')) continue
    const s = getComputedStyle(el)
    if (s.visibility !== 'visible' || Number(s.opacity) === 0) continue
    const role = el.tagName.toLowerCase()
    if (role === 'div' && s.backgroundColor === 'rgba(0, 0, 0, 0)' && !s.backgroundImage.includes('gradient') &&
        s.boxShadow === 'none' && s.borderTopWidth === '0px') continue
    if ((counts.get(role) || 0) >= 14) continue
    counts.set(role,(counts.get(role) || 0) + 1)
    const label = /^(h[123]|a|button|span|p)$/.test(role) ?
      (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0,48) : ''
    sample.push({
      role, label, rect:[r.x, r.y, r.width, r.height].map(round),
      family:s.fontFamily, weight:s.fontWeight, style:s.fontStyle, size:s.fontSize,
      line:s.lineHeight, tracking:s.letterSpacing, align:s.textAlign, casing:s.textTransform,
      ink:s.color, surface:s.backgroundColor,
      gradient:s.backgroundImage.includes('gradient') && !s.backgroundImage.includes('url(') ? s.backgroundImage : '',
      border:s.borderTop, radius:s.borderRadius, padding:s.padding, gap:s.gap, shadow:s.boxShadow,
      fit:s.objectFit, transition:s.transitionProperty, animation:s.animationName
    })
  }
  return {viewport:[innerWidth,innerHeight], scroll:Math.round(scrollY), sample}
}
