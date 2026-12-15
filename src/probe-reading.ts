import type { RelaySitesCopy } from './site'

type Labels = Pick<RelaySitesCopy, 'probeRate' | 'untested' | 'probeCounts' | 'probeHigh' | 'probeGood' | 'probeMixed' | 'probeLow' | 'probeSmall' | 'probeMissing' | 'probeNote'>
export type Reading = { agree:number; total:number; time?:string | null }

export function probeTone(valid: Reading | null) {
  const rate = valid ? valid.agree / valid.total : 0
  return !valid ? 'missing' : valid.total < 10 ? 'small' : rate >= .90 ? 'high'
    : rate >= .75 ? 'good' : rate >= .50 ? 'mixed' : 'low'
}

export function probeReading(value: Reading | null | undefined, text: Labels) {
  const valid = value && Number.isSafeInteger(value.total) && value.total > 0 &&
    Number.isSafeInteger(value.agree) && value.agree >= 0 && value.agree <= value.total ? value : null
  const rate = valid ? valid.agree / valid.total : 0
  const tone = probeTone(valid)
  const percent = valid ? (100 * rate).toFixed(1) + '%' : text.untested
  const count = valid ? valid.agree + '/' + valid.total : ''
  const summary = valid ? text.probeCounts.replace('{total}',String(valid.total))
    .replace('{agree}',String(valid.agree)).replace('{diff}',String(valid.total-valid.agree)) : ''
  const reason = {
    high:text.probeHigh, good:text.probeGood, mixed:text.probeMixed, low:text.probeLow,
    small:text.probeSmall, missing:text.probeMissing,
  }[tone]
  // The monitor already formats its timestamp as UTC. Use ISO for portable browser parsing.
  const time = valid?.time?.replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC$/u, '$1T$2:00Z')
  const stamp = time && Number.isFinite(Date.parse(time))
    ? new Date(time).toISOString().slice(0,time.length===10?10:16).replace('T',' ')+' UTC' : ''
  const label = text.probeRate+' · '+percent
  return {tone, percent, count, summary, reason, attrs:{
    title:'',
    'data-probe-tone':tone,
    'data-probe-info':JSON.stringify([label,summary,reason,valid ? text.probeNote : '',stamp]),
    'aria-label':[label,count].filter(Boolean).join(' · '),
  }}
}
