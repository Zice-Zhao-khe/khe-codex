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

import { required, prepare, check, warehouses, shortNumber } from './rules.mjs'
import { helper, intake } from './review.mjs'
import { reconcile } from './batch.mjs'

function compare({ containers, rows, loads, config={}, routes=config.routes ?? {}, cc=config.cc ?? '', complete }) {
  if (![containers, rows, loads].every(Array.isArray) || !containers.every(present)
      || !object(routes) || typeof cc !== 'string' || typeof complete !== 'boolean'
      || ![...rows,...loads].every(r => object(r) && present(r.container) && validFields(r.fields))
      || !rows.every(r => (present(r.row) || Number.isSafeInteger(r.row))
        && (r.approvedBlanks == null || Array.isArray(r.approvedBlanks)))) throw Error()

  const results = [], comparisons = [], previews = [], blocked = new Set()
  const totals = { matched:0, missing:0, ambiguous:0, duplicate:0, discrepancy:0, unchecked:0 }
  const scope = new Set(containers)
  const sources = rows.filter(r => scope.has(r.container)).map(raw => ({...raw,raw,...prepare(raw,config)}))
  const groupKey = r => JSON.stringify([r.customer,r.warehouse])
  const record = (r,status,reason,identity={}) => {
    totals[status]++
    identity.differences ??= []
    identity.unverified ??= [reason]
    if (identity.unverified.length && status !== 'unchecked') totals.unchecked++
    results.push({container:r.container,row:r.row,mbl:r.mbl,status,reason,...identity})
    if (status !== 'matched') blocked.add(groupKey(r))
  }
  for (const r of sources) {
    const candidates = loads.filter(l => l.container === r.container)
    const exact = candidates.filter(l => l.mbl === r.mbl)
    const known = r.fields.loadNumber
    const identified = exact.filter(l => present(known) && [l.load,shortNumber(l.load)].includes(known))
    const hits = identified.length ? identified : exact
    if (containers.indexOf(r.container) !== containers.lastIndexOf(r.container)) {
      record(r,'duplicate','repeated requested container')
      continue
    }
    if (!present(r.mbl) || r.issues.includes('mbl')) {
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
    if ((!complete && !hits.length) || candidates.some(l => !present(l.mbl))) {
      record(r,'unchecked','incomplete lookup or identity')
      continue
    }
    const l = hits[0]
    if (!l) {
      record(r,'missing', candidates.length ? 'no exact MBL' : 'no saved container')
      continue
    }
    const short = shortNumber(l.load) ?? null
    const identity = {load:l.load,short}
    if (!short || loads.some(other => other !== l && other.load === l.load)) {
      record(r,short ? 'duplicate' : 'unchecked','invalid or reused load number',identity)
      continue
    }
    const fields = [...new Set([...required,...Object.keys(r.raw.fields),...Object.keys(l.fields)])]
    const checks = ['container','mbl','customer','warehouse',...fields].map(field => {
      const top = ['container','mbl','customer','warehouse'].includes(field)
      const source = (top ? r.raw : r.raw.fields)[field] ?? null
      const expected = top ? r[field] ?? null : required.includes(field) ? r.fields[field] : source
      const saved = field === 'loadNumber' && !Object.hasOwn(l.fields,field)
        ? l.load : (top ? l : l.fields)[field] ?? null
      let type = check(field,expected,saved,r,l.load)
      if (r.uncertain === true && field === 'loadNumber') type = 'unverified'
      let notes
      if (type === 'unverified') {
        notes = blank(source) ? 'missing source evidence' : saved == null ? 'missing saved evidence' :
          r.issues.includes(field) ? 'unresolved source rule or selection' : 'unknown or uncertain value'
      }
      if (type === 'approved-blank') notes = 'row-specific approval'
      else if (blank(source) && !blank(expected) && type !== 'unverified') notes = 'derived from source rules'
      return {row:r.row,container:r.container,mbl:r.mbl,...identity,field,source,expected,saved,type,notes}
    })
    comparisons.push(...checks)
    const differences = checks.filter(c => ['mismatch','missing-saved'].includes(c.type)).map(c => c.field)
    const unverified = checks.filter(c => c.type === 'unverified').map(c => c.field)
    if (!complete) unverified.push('incomplete lookup')
    if (r.issues.includes('stopOff')) unverified.push('stopOff')
    if (r.review || r.duplicateWarning || r.uncertain) unverified.push('review required')
    record(r,differences.length ? 'discrepancy' : unverified.length ? 'unchecked' : 'matched',
      undefined,{...identity,differences,unverified})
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
    if (blocked.has(key) || !warehouses.includes(warehouse)
        || [r.raw.customer,r.stopOff].some(v => config.direct?.includes(String(v).trim().toUpperCase()))
        || (config.routes && routes[warehouse] !== config.routes[warehouse]) || (config.cc && cc !== config.cc)
        || !Object.hasOwn(routes,warehouse) || !mailbox(routes[warehouse]) || !mailbox(cc)) return
    if (!groups.has(key)) {
      const group = {customer,warehouse,to:routes[warehouse],cc,mbls:[],rows:[]}
      groups.set(key,group)
      previews.push(group)
    }
    const group = groups.get(key)
    if (!group.mbls.includes(mbl)) group.mbls.push(mbl)
    group.mblCount = group.mbls.length
    group.containerCount = group.rows.length + 1
    group.subjectCount = 'NEW DO ' + group.mblCount
    group.rows.push({...r.raw,load:results[i].load,short:results[i].short})
  })
  totals.total = results.length
  totals.approvedBlanks = comparisons.filter(c => c.type === 'approved-blank').length
  totals.differenceFields = results.reduce((n,r) => n+r.differences.length,0)
  totals.unverified = totals.unchecked
  const differences = comparisons.filter(c => ['mismatch','missing-saved'].includes(c.type))
  const unverified = results.filter(r => r.unverified.length)
  return {differences,unverified,complete,totals,results,comparisons,previews}
}

try {
  const input = JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,''))
  let result
  if (input.stopped === true) result = {decision:'paused'}
  else if (input.mode === 'batch') result = reconcile(input)
  else if (typeof input.tsv === 'string') {
    const records = parseTSV(input.tsv)
    result = input.mode === 'intake' ? intake(records,input.firstRow) : {records}
  } else result = input.mode ? helper(input) : compare(input)
  console.log(JSON.stringify(result))
} catch {
  console.error('Invalid pilot JSON, fields or TSV quoting')
  process.exitCode = 1
}
