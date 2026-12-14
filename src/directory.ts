import { setChoice } from './choice'

function hideMissingAvatar(image: HTMLImageElement) {
  if (image.complete && !image.naturalWidth) image.hidden = true
  else image.addEventListener('error', () => { image.hidden = true }, { once: true })
}

export function setupDirectory(localLink: (path: string) => string) {
  const listings = [...document.querySelectorAll<HTMLElement>('[data-listing]')]
  if (!listings.length) return
  document.querySelectorAll<HTMLImageElement>('.mark img,.portrait img').forEach(hideMissingAvatar)
  const extras = document.querySelectorAll<HTMLElement>('[data-extra]')
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-switch]')]
  const menu = document.getElementById('more-models')
  if (menu) menu.closest('nav')?.classList.add('enhanced')
  const stamp = document.querySelector<HTMLTimeElement>('[data-stamp]')
  const primary = document.body.dataset.current
  function show(notify: boolean) {
    const id = location.hash.slice(1)
    if (notify && (id === 'tool' || id === 'reading')) return
    const active = listings.find(section => section.dataset.listing === id)
      ?? listings.find(section => section.dataset.listing === primary) ?? listings[0]
    const selected = active.dataset.listing!
    for (const panel of listings) panel.hidden = panel !== active
    for (const extra of extras) extra.hidden = extra.dataset.extra !== selected
    for (const link of links) {
      if (link.dataset.switch === selected) link.setAttribute('aria-current','true')
      else link.removeAttribute('aria-current')
    }
    const tab = links.find(link => link.dataset.switch === selected)
    const strip = tab?.parentElement
    if (strip && tab && strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft += tab.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - tab.offsetWidth) / 2
    }
    if (menu) {
      const more = !links.some(link => link.dataset.switch === selected)
      setChoice(menu,selected,more)
    }
    if (stamp && active.dataset.generated && !document.querySelector('meta[name="robots"]')) {
      stamp.dateTime = active.dataset.generated
      stamp.textContent = stamp.dateTime.slice(0,16).replace('T',' ') + ' UTC'
    }
    const previous = document.body.dataset.current
    document.body.dataset.current = selected
    if (notify && previous !== selected) document.dispatchEvent(new Event('relay-model'))
  }
  function change(href: string) {
    if (!href.startsWith('#')) { location.assign(localLink(href)); return }
    if (location.hash !== href) history.pushState(null,'',href)
    show(true)
  }
  for (const link of links) {
    const href = link.getAttribute('href')
    if (!href?.startsWith('#')) continue
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      change(href)
    })
  }
  menu?.addEventListener('relay-choice', () => {
    const option = menu.querySelector<HTMLElement>('[role=option][aria-selected=true]')
    const path = option?.dataset.destination
    if (path) change(path)
  })
  window.addEventListener('hashchange', () => show(true))
  show(false)
}
