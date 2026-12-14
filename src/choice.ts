export const choices = (root: HTMLElement) => [...root.querySelectorAll<HTMLButtonElement>('button[role=option]')]

export function setChoice(root: HTMLElement, value: string, showTitle = true) {
  const options = choices(root)
  const chosen = options.find(item => item.dataset.value === value)
  if (!chosen || chosen.disabled) return
  for (const option of options) option.setAttribute('aria-selected', String(option === chosen))
  const trigger = root.querySelector<HTMLButtonElement>('.chooser-trigger')!
  const label = root.querySelector('.chooser-head strong')!.textContent ?? ''
  const note = root.dataset.kind === 'models' ? '' : chosen.dataset.note
  const text = chosen.dataset.name + (note ? ' · ' + note : '')
  root.dataset.value = value
  root.dataset.modelId = chosen.dataset.modelId ?? ''
  trigger.querySelector('.chooser-value')!.textContent = showTitle ? text : label
  trigger.setAttribute('aria-label',label + ' · ' + text)
  const narrow = trigger.querySelector('.narrow-choice strong')
  if (narrow) narrow.textContent = chosen.dataset.name ?? ''
  if (root.dataset.kind === 'models') root.classList.toggle('is-current',showTitle)
}

function mountChoice(root: HTMLElement) {
  const trigger = root.querySelector<HTMLButtonElement>('.chooser-trigger')!
  const panel = root.querySelector<HTMLDialogElement>('dialog')!
  const search = panel.querySelector<HTMLInputElement>('input')!
  const options = choices(root)
  const empty = panel.querySelector<HTMLParagraphElement>('p')!
  const list = panel.querySelector<HTMLElement>('[role=listbox]')!
  let active: HTMLButtonElement | undefined
  let visible: HTMLButtonElement[] = []
  const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s._-]/gu,'')
  function highlight(button?: HTMLButtonElement, scroll = true) {
    active?.removeAttribute('data-active')
    active = button
    if (!button) { search.removeAttribute('aria-activedescendant'); return }
    button.dataset.active = ''
    search.setAttribute('aria-activedescendant',button.id)
    if (scroll) button.scrollIntoView({ block:'nearest' })
  }
  function filter() {
    const query = normalize(search.value)
    visible = []
    for (const option of options) {
      const matches = normalize([option.dataset.name,option.dataset.note,option.dataset.modelId].join(' ')).includes(query)
      option.hidden = !matches
      if (matches && !option.disabled) visible.push(option)
    }
    empty.hidden = options.some(option => !option.hidden)
    list.scrollTop = 0
    highlight(visible.find(item => item.dataset.value === root.dataset.value) ?? visible[0])
  }
  function position() {
    if (!panel.open) return
    const vp = window.visualViewport
    const mobile = window.matchMedia('(max-width:650px)').matches
    const height = vp?.height ?? innerHeight
    if (mobile) {
      panel.style.left = ''
      panel.style.top = ''
      panel.style.bottom = Math.max(0, innerHeight - height - (vp?.offsetTop ?? 0)) + 'px'
      panel.style.maxHeight = Math.min(550,height - 16) + 'px'
      return
    }
    const rect = trigger.getBoundingClientRect()
    const width = panel.offsetWidth
    const below = height - rect.bottom - 19
    const above = rect.top - 19
    const up = below < 350 && above > below
    const x = root.dataset.kind === 'models' ? rect.right - width : rect.left
    panel.style.maxHeight = Math.max(140,Math.min(462, up ? above : below)) + 'px'
    panel.style.left = Math.min(Math.max(x,12),innerWidth - width - 12) + 'px'
    panel.style.top = up ? 'auto' : Math.max(10,rect.bottom + 7) + 'px'
    panel.style.bottom = up ? Math.max(10,innerHeight - rect.top + 7) + 'px' : 'auto'
  }
  function dismiss() { panel.close() }
  trigger.addEventListener('click', () => {
    search.value = ''
    panel.showModal()
    trigger.setAttribute('aria-expanded','true')
    position()
    filter()
    if (!matchMedia('(max-width:650px)').matches) search.focus({preventScroll:true})
    window.addEventListener('resize',position)
    window.visualViewport?.addEventListener('resize',position)
  })
  panel.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded','false')
    window.removeEventListener('resize',position)
    window.visualViewport?.removeEventListener('resize',position)
    trigger.focus({preventScroll:true})
  })
  panel.querySelector('[data-dismiss]')!.addEventListener('click',dismiss)
  panel.addEventListener('click',e => {
    const box = panel.getBoundingClientRect()
    if (e.target === panel && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dismiss()
  })
  for (const option of options) {
    option.addEventListener('pointermove',() => { if (!option.disabled) highlight(option,false) })
    option.addEventListener('click',() => {
      if (option.disabled || option.hidden) return
      const value = option.dataset.value!
      const changed = value !== root.dataset.value
      setChoice(root,value)
      dismiss()
      if (changed || root.dataset.kind === 'models') {
        root.dispatchEvent(new Event('relay-choice',{ bubbles:true }))
      }
    })
  }
  search.addEventListener('input', filter)
  search.addEventListener('keydown',e => {
    if (e.isComposing) return
    const index = active ? visible.indexOf(active) : -1
    if (e.key === 'Enter') { e.preventDefault(); active?.click(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    if (visible.length) highlight(visible[(index + (e.key === 'ArrowDown' ? 1 : -1) + visible.length) % visible.length])
  })
}

export function mountChoices() {
  document.querySelectorAll<HTMLElement>('[data-kind].chooser').forEach(mountChoice)
}
