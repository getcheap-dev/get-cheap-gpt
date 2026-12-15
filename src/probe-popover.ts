// One delegated tooltip for static Astro pages and all hydrated React islands.
// Keep it outside scrollable tables. Only public, translated strings enter the DOM.
export function mountProbeHints() {
  if (typeof document === 'undefined' || document.documentElement.hasAttribute('data-probe-hints')) return
  document.documentElement.setAttribute('data-probe-hints','')
  const selector = 'button[data-probe-info]'
  const trigger = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLButtonElement>(selector) : null
  const tip = document.createElement('div')
  tip.id = 'route-probe-tooltip'
  tip.className = 'route-probe-tooltip'
  tip.setAttribute('role','tooltip')
  let active: HTMLButtonElement | null = null
  let pinned = false
  let timer: number | undefined
  const stopClosing = () => window.clearTimeout(timer)
  function close() {
    stopClosing()
    active?.removeAttribute('aria-describedby')
    active = null
    pinned = false
    tip.remove()
    observer.disconnect()
  }
  const observer = new MutationObserver(changes => {
    if (active && (!active.isConnected || !active.getClientRects().length || changes.some(change => change.target === active && change.attributeName === 'data-probe-info'))) close()
  })
  function deferClose() {
    stopClosing()
    if (!pinned) timer = window.setTimeout(close,150)
  }
  function position() {
    if (!active) return
    const rect = active.getBoundingClientRect()
    const w = document.documentElement.clientWidth
    const h = window.innerHeight
    if (!rect.width || rect.right < 0 || rect.bottom < 0 || rect.top > h || rect.left > w) return close()
    const space = 9
    const above = rect.top - space
    const below = h - rect.bottom - space
    tip.style.maxHeight = Math.max(96,Math.max(above,below)-12)+'px'
    const {width,height} = tip.getBoundingClientRect()
    const top = below >= height + 8 || below >= above ? rect.bottom+space : above-height
    const left = Math.min(w-width-10,Math.max(10,rect.left+(rect.width-width)/2))
    tip.style.left = Math.round(left)+'px'
    tip.style.top = Math.round(Math.max(8,Math.min(top,h-height-8)))+'px'
  }
  function show(button: HTMLButtonElement) {
    stopClosing()
    if (active===button) return
    close()
    const parts: string[] = JSON.parse(button.dataset.probeInfo!)
    const nodes = parts.map((text,i)=>{
      const line=document.createElement(['strong','p','p','small','time'][i]!)
      line.textContent=text
      return line
    })
    tip.replaceChildren(...nodes.filter(node=>node.textContent))
    tip.dataset.probeTone=button.dataset.probeTone
    document.body.append(tip)
    active=button
    button.setAttribute('aria-describedby',tip.id)
    position()
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-probe-info']})
  }
  document.addEventListener('pointerover',event=>{
    const button=trigger(event.target)
    if (event.pointerType==='mouse' && button && !pinned) show(button)
  })
  document.addEventListener('pointerout',event=>{
    if (active && event.pointerType==='mouse' && trigger(event.target)===active && trigger(event.relatedTarget)!==active) deferClose()
  })
  document.addEventListener('focusin',event=>{
    const button=trigger(event.target)
    if(button) show(button)
    else close()
  })
  document.addEventListener('focusout',event=>{
    if(active && trigger(event.target)===active) close()
  })
  document.addEventListener('click',event=>{
    const button=trigger(event.target)
    if (!button) { if (event.target instanceof Node && !tip.contains(event.target)) close(); return }
    event.preventDefault()
    event.stopPropagation()
    if (active===button && pinned) return close()
    show(button)
    pinned=true
  },true)
  document.addEventListener('pointerdown',event=>{
    if (active && trigger(event.target)!==active && event.target instanceof Node && !tip.contains(event.target)) close()
  },true)
  document.addEventListener('keydown',event=>{
    if (active && event.key==='Escape') { event.stopPropagation(); close() }
  },true)
  tip.addEventListener('pointerenter',stopClosing)
  tip.addEventListener('pointerleave',deferClose)
  window.addEventListener('scroll',position,true)
  window.addEventListener('resize',position)
  window.addEventListener('pagehide',close)
}
