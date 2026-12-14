// Native static tables show all readings until the metric buttons can take over.
for (const section of document.querySelectorAll<HTMLElement>('.history-panel')) {
  const buttons = [...section.querySelectorAll<HTMLButtonElement>('[data-metric]')]
  const readings = section.querySelectorAll<HTMLElement>('[data-reading]')
  function activate(metric: string) {
    for (const button of buttons) button.setAttribute('aria-pressed',String(button.dataset.metric===metric))
    for (const cell of readings) cell.hidden = cell.dataset.reading !== metric
  }
  section.querySelector<HTMLElement>('.metric-tabs')!.hidden = false
  for (const button of buttons) button.addEventListener('click',() => activate(button.dataset.metric!))
  activate('availability')
}
