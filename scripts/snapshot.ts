import { readFile,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const origin='https://getcheapgpt.dev'
const site='gpt'
const updating=process.argv.includes('--refresh')
const limit=2_000_000

async function published() {
  const res=await fetch(origin+'/rankings.json',{redirect:'error',signal:AbortSignal.timeout(30000)})
  if (!res.ok || !res.body) throw new Error('Ranking feed unavailable')
  const chunks:Uint8Array[]=[]
  let length=0
  for await (const chunk of res.body) {
    length+=chunk.length
    assert(length<=limit,'Snapshot size limit exceeded')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}
const raw=updating?await published():await readFile('snapshot.json','utf8')
assert(raw.length<=limit)
const data=JSON.parse(raw)
assert.equal(data.format,1)
assert.equal(data.origin,origin)
assert.equal(data.site,site)
assert.match(data.date,/^\d{4}-\d{2}-\d{2}$/)
assert.match(data.version,/^public-[a-f0-9]{64}$/)
assert.equal(data.archive,'https://folkbench.com/data/v1/daily/'+data.date+'.json')
assert(Array.isArray(data.boards) && data.boards.length>0)
assert(Array.isArray(data.calculators))
assert(data.copy && Object.values(data.copy).every((value)=>typeof value==='string'))
const hosts=new Set(['getcheapai.dev','getcheapgpt.dev','getcheapclaude.dev'])
const seen=new Set()
for (const board of data.boards) {
  assert.match(board.id,/^[a-z0-9-]+$/)
  assert(!seen.has(board.id))
  seen.add(board.id)
  if(board.details) {
    const url=new URL(board.details)
    assert(hosts.has(url.hostname) && board.details==='https://'+url.hostname+'/models/'+board.id+'/')
  }
  assert(Array.isArray(board.rows) && board.rows.length>0)
  for(const item of board.rows) {
    const {row,list}=item
    if (item.probe) {
      const {agree,total,time}=item.probe
      assert(Number.isSafeInteger(total) && total>0 && Number.isSafeInteger(agree) && agree>=0 && agree<=total)
      assert(Number.isFinite(Date.parse(time)))
      assert.deepEqual(Object.keys(item.probe).sort(),['agree','time','total'])
    }
    assert.match(row.station_slug,/^[a-zA-Z0-9._-]+$/)
    assert(Number.isInteger(row.sample_size) && row.sample_size>=3)
    assert(Number.isInteger(row.availability_bps) && row.availability_bps>=0 && row.availability_bps<=10000)
    assert(typeof row.station_name==='string' && row.station_name.length>0)
    assert(Array.isArray(list.windows))
    if(list.avatarPath)assert.match(list.avatarPath,/^\/media\/station-avatars\/[a-z0-9./_-]+$/i)
    if(site==='gpt')assert(Array.isArray(item.history) && item.history.length===7)
  }
}
assert(data.readme.startsWith('# Get Cheap GPT · ') && data.readme.includes(data.version) && data.readme.includes(data.archive))
assert(!/<(?:script|iframe|img|object|form)\b|!\[|javascript:/i.test(data.readme))
const readme=data.readme.replace(/\[Folkbench\]\([^)]+\)/,'[Folkbench](https://folkbench.com/)').trimEnd()+'\n\n[开源使用与每日更新](DEVELOPMENT.md) · [公开数据](snapshot.json) · [代码许可](LICENSE)\n'
if(updating) {
  const archiveDate=new Date(Date.now()-750*60*1000).toISOString().slice(0,10)
  assert.equal(data.date,archiveDate,'Waiting for the current daily archive')
  await writeFile('snapshot.json',JSON.stringify(data,null,2)+'\n')
  await writeFile('README.md',readme)
} else {
  assert.equal(await readFile('README.md','utf8'),readme,'README and public data must match')
}
console.log(data.date,site,data.boards.length,'models')
