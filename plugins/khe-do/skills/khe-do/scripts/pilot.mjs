import { readFileSync } from 'node:fs'

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const present = v => typeof v === 'string' && Boolean(v.trim())
const blank = v => v == null || (typeof v === 'string' && !present(v))
const validFields = f => object(f) && Object.values(f).every(v =>
  v === null || typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v))

function parseTSV(text) {
  const records = []
  let cells = [], cell = '', quoted = false, closed = false
  for (let i = 0; i <= text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === undefined) throw Error()
      if (c !== '"') cell += c
      else if (text[i+1] === '"') { cell += '"'; i++ }
      else { quoted = false; closed = true }
    } else if (c === undefined || c === '\t' || c === '\r' || c === '\n') {
      cells.push(cell)
      cell = ''
      closed = false
      if (c !== '\t') {
        records.push(cells)
        cells = []
        if (c === '\r' && text[i+1] === '\n') i++
      }
    } else if (closed || (c === '"' && cell)) throw Error()
    else if (c === '"') quoted = true
    else cell += c
  }
  while (records.at(-1)?.every(v => v === '')) records.pop()
  return records
}

function difference(source, saved) {
  if (blank(source) && blank(saved)) return 'unchecked'
  if (blank(source)) return 'missing-source'
  if (blank(saved)) return 'missing-saved'
  return String(source) === String(saved) ? 'matched' : 'mismatch'
}

function compare({ containers, rows, loads, routes, cc, complete }) {
  if (![containers, rows, loads].every(Array.isArray) || !containers.every(present)
      || !object(routes) || typeof cc !== 'string' || typeof complete !== 'boolean'
      || ![...rows,...loads].every(r => object(r) && present(r.container) && validFields(r.fields))
      || !rows.every(r => present(r.row) || Number.isSafeInteger(r.row))) throw Error()

  const results = [], comparisons = [], previews = [], blocked = new Set()
  const totals = { matched:0, missing:0, ambiguous:0, duplicate:0, discrepancy:0, unchecked:0 }
  const scope = new Set(containers)
  const sources = rows.filter(r => scope.has(r.container))
  const groupKey = r => JSON.stringify([r.customer,r.warehouse])
  const record = (r,status,reason,identity={}) => {
    totals[status]++
    results.push({container:r.container,row:r.row,mbl:r.mbl,status,reason,...identity})
    if (status !== 'matched') blocked.add(groupKey(r))
  }
  for (const r of sources) {
    const candidates = loads.filter(l => l.container === r.container)
    const hits = candidates.filter(l => l.mbl === r.mbl)
    if (containers.indexOf(r.container) !== containers.lastIndexOf(r.container)) {
      record(r,'duplicate','repeated requested container')
      continue
    }
    if (!present(r.mbl)) {
      record(r,'unchecked','missing MBL')
      continue
    }
    if (sources.some(s => s !== r && s.container === r.container && s.mbl === r.mbl)) {
      record(r,'duplicate','repeated source identity')
      continue
    }
    if (hits.length > 1) {
      record(r,new Set(hits.map(l => l.load)).size === hits.length ? 'ambiguous' : 'duplicate',
        'multiple saved matches',{loads:hits.map(l => l.load)})
      continue
    }
    if (!complete || candidates.some(l => !present(l.mbl))) {
      record(r,'unchecked','incomplete lookup or identity')
      continue
    }
    const l = hits[0]
    if (!l) {
      record(r,'missing', candidates.length ? 'no exact MBL' : 'no saved container')
      continue
    }
    const short = present(l.load) ? l.load.match(/M\d+$/)?.[0] ?? null : null
    const identity = {load:l.load,short}
    if (!short || loads.some(other => other !== l && other.load === l.load)) {
      record(r,short ? 'duplicate' : 'unchecked','invalid or reused load number',identity)
      continue
    }
    const fields = [...new Set([...Object.keys(r.fields),...Object.keys(l.fields)])]
    const pairs = [['container',r.container,l.container],['mbl',r.mbl,l.mbl],
      ['customer',r.customer,l.customer],['warehouse',r.warehouse,l.warehouse],...fields.map(k => [k,
        Object.hasOwn(r.fields,k) ? r.fields[k] : null,
        Object.hasOwn(l.fields,k) ? l.fields[k] : null])]
    const checks = pairs.map(([field,source,saved]) => ({
      row:r.row,container:r.container,mbl:r.mbl,...identity,field,
      source:source ?? null,saved:saved ?? null,type:difference(source,saved)
    }))
    comparisons.push(...checks)
    const differs = checks.some(c => !['matched','unchecked'].includes(c.type))
    const unchecked = !present(r.warehouse) || !present(l.warehouse) || !present(r.customer) || !present(l.customer) || !fields.length || checks.some(c => c.type === 'unchecked')
    record(r, differs ? 'discrepancy' : unchecked ? 'unchecked' : 'matched',undefined,identity)
  }
  for (const container of scope) {
    if (!sources.some(r => r.container === container))
      record({container},complete ? 'missing' : 'unchecked','no source row')
  }

  const groups = new Map()
  const mailbox = s => present(s) && /^[^\s,;<>@]+@[^\s,;<>@]+$/.test(s)
  sources.forEach((r,i) => {
    const key = groupKey(r)
    const {warehouse,customer,mbl} = r
    if (blocked.has(key) || !['250','851','2200','20250'].includes(warehouse)
        || !Object.hasOwn(routes,warehouse) || !mailbox(routes[warehouse]) || !mailbox(cc)) return
    if (!groups.has(key)) {
      const group = {customer,warehouse,to:routes[warehouse],cc,mbls:[],rows:[]}
      groups.set(key,group)
      previews.push(group)
    }
    const group = groups.get(key)
    if (!group.mbls.includes(mbl)) group.mbls.push(mbl)
    group.mblCount = group.mbls.length
    group.rows.push({...r,load:results[i].load,short:results[i].short})
  })
  return {complete,totals,results,comparisons,previews}
}

try {
  const input = JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''))
  console.log(JSON.stringify(typeof input.tsv === 'string' ? {records:parseTSV(input.tsv)} : compare(input)))
} catch {
  console.error('Invalid pilot JSON, fields or TSV quoting')
  process.exitCode = 1
}
