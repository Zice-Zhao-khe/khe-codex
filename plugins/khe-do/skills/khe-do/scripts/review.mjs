import {prepare,blank,shortNumber} from './rules.mjs'

const normalized = v => String(v ?? '').trim().toUpperCase()
const identity = r => !blank(r.container) && !blank(r.mbl) && r.container === r.target?.container && r.mbl === r.target?.mbl

function cell(r,mode) {
  const {header,actualHeader,expected,current,value,formula,authorized} = r
  const short = shortNumber(r.load)
  const backfill = mode === 'backfill'
  const next = backfill ? short : value
  if (!identity(r) || r.row !== r.target.row || blank(r.row) || blank(header) ||
      header !== actualHeader || authorized !== true || formula !== false ||
      normalized(header).replace(/\s+/g,' ') === 'DO NOT DELETE THIS COLUMN' || blank(next) ||
      !['number','string','boolean'].includes(typeof next) || /^\s*=/.test(next) ||
      current == null || current !== expected ||
      (backfill ? header !== 'PORT PRO#' || r.confirmed !== true :
        ['PORT PRO#','BILL TO','BILLED','DATE','INVOICE#'].includes(normalized(header))))
    return {decision:'blocked'}
  if (current === next) return {decision:'unchanged'}
  if (current !== '') return {decision:'conflict'}
  return {decision:'plan',header,before:current,value:next,valuesOnly:true}
}

function localTime(time) {
  if (!/(Z|[+-]\d\d:\d\d)$/.test(time) || !Number.isFinite(Date.parse(time))) return null
  const parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',
    month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
    .formatToParts(new Date(time))
  const get = key => parts.find(p => p.type === key).value
  return get('month')+'/'+get('day')+' '+get('hour')+get('minute')
}

function status(r) {
  if (r.lfdHeader !== 'LFD AT TERMINAL' || r.lfd == null || blank(r.container)) return {decision:'verify scope'}
  if (r.lfd !== '') return {decision:'skip'}
  if (!identity(r) || r.unique !== true || r.success !== true) return {decision:'lookup required or unverified'}
  const raw = r.status
  const state = normalized(raw)
  const time = localTime(r.queriedAt)
  const result = {raw,time,decision:'report',terminal:r.terminal,eta:r.eta,load:r.load,
    portLfd:r.portLfd ?? null,gate:r.gate ?? null,queriedAt:r.queriedAt}
  if (state === 'AVAILABLE') result.alert = 'Available'
  if (state === 'TERMINATED') result.alert = 'Terminated'
  if (state === 'OUTGATED') {
    result.alert = 'Outgated'
    result.verify = ['Check LFD and gate event against shipment dates']
    if (blank(r.portLfd)) result.verify.push('Missing LFD')
    if (blank(r.gate)) result.verify.push('Missing gate event')
    if (r.dateConflict === true) result.verify.push('Conflicting dates')
  }
  if (state === 'NOT FOUND') result.decision = 'skip'
  if (!['ON VESSEL','OV','NOT AVAILABLE'].includes(state)) return result
  result.evidence = r.holds ?? null
  if (!time || !Array.isArray(r.holds)) return {...result,decision:'unverified'}
  const holds = r.holds.filter(h => normalized(h.status) !== 'RELEASED')
  if (holds.some(h => blank(h.name) || normalized(h.status) !== 'ACTIVE')) return {...result,decision:'unverified'}
  result.active = holds.map(h => h.name)
  if (state === 'NOT AVAILABLE') result.suggestion = 'UNKNOWN YARD LOCATION'
  else {
    result.suggestion = time+' OV, '+(holds.length ? result.active.join(', ')+' hold' : 'FULLY RLSE')
    result.font = holds.length ? '#FF0000' : '#FF69B4'
  }
  return result
}

function billing(r) {
  if (blank(r.container) || r.container !== r.target?.container || r.unique !== true ||
      r.success !== true || (r.colorRequired && (!r.actualColor || r.actualColor !== r.requiredColor)))
    return {decision:'unverified'}
  if (r.billed === false) return {decision:'unbilled'}
  if (r.billed !== true || blank(r.invoiceDate) || blank(r.invoiceNumber)) return {decision:'unverified'}
  return {decision:'billed',BILLED:true,DATE:r.invoiceDate,'INVOICE#':r.invoiceNumber}
}

export function helper({mode,rows,config={},stopped=false}) {
  if (mode === 'handoff') {
    const totals = {total:rows.length}
    const stages = ['created','skipped','compared','corrected','backfilled','drafted','sent']
    for (const stage of stages) {
      const confirmed = rows.filter(r => r[stage] === true && !blank(r.receipts?.[stage]))
      totals[stage] = confirmed.length
      totals[stage+'Unverified'] = rows.filter(r => r[stage] !== false).length-confirmed.length
    }
    return {mode,totals,rows}
  }
  const results = rows.map((r,index) => {
    const id = {row:r.row,container:r.container,mbl:r.mbl}
    if (stopped) return {...id,decision:'paused'}
    switch (mode) {
      case 'prepare': {
        const plan = prepare(r,config)
        if (rows.some((s,i) => i !== index && s.container === r.container && s.mbl === r.mbl))
          plan.decision = 'duplicate'
        return {...id,...plan}
      }
      case 'sheet':
      case 'backfill':
        if (rows.some((s,i) => i !== index && String(s.row) === String(r.row) && s.header === r.header))
          return {...id,decision:'duplicate'}
        return {...id,...cell(r,mode)}
      case 'status': return {...id,...status(r)}
      case 'billing': return {...id,...billing(r)}
      case 'recovery':
        return {...id,stage:r.stage,receipt:r.receipt,reason:r.reason,
          decision:r.confirmed === true && !blank(r.receipt) ? 'already confirmed' : 'reconcile before retry'}
      default: throw Error()
    }
  })
  const totals = {total:results.length}
  for (const r of results) {
    const key = r.alert ?? r.decision
    totals[key] = (totals[key] ?? 0)+1
  }
  if (mode === 'status') {
    const report = results.filter(r => ['Available','Outgated'].includes(r.alert)).map(r => ({
      ...r,verify:r.verify ?? ['Verify availability and pickup readiness']
    }))
    return {mode,results,totals,report}
  }
  return {mode,results,totals}
}

export function intake(records,firstRow) {
  const [headers,...data] = records
  if (!headers || !Number.isSafeInteger(firstRow)) throw Error()
  const names = headers.map(normalized)
  function column(name) {
    const index = names.indexOf(name)
    if (index !== names.lastIndexOf(name)) throw Error()
    return index
  }
  const customer = column('CUSTOMER'), container = column('CONTAINER #')
  if (customer < 0 || container < 0) throw Error()
  while (data.length && blank(data.at(-1)[customer]) && blank(data.at(-1)[container])) data.pop()
  const rows = data.map((original,i) => {
    const get = name => original[column(name)] ?? null
    const mbl = get('MBL#')
    const stopOff = get('CONTAINER LOCATION / STOP-OFF') ?? get('STOP-OFF') ?? get('CONTAINER LOCATION')
    const terminal = get('TERMINAL LOCATION')
    const count = normalized(terminal) === 'ITS' ? 5 : 4
    return {row:firstRow+i,original,customer:original[customer],container:original[container],
      mbl,stopOff,warehouse:normalized(stopOff),finalDelivery:get('FINAL DELIVERY LOCATION'),
      fields:{loadNumber:get('PORT PRO#'),terminal,reference:mbl,
        pickupSuffix:!blank(terminal) && mbl?.length >= count ? mbl.slice(-count) : null,
        commodity:get('COMMODITY'),pieces:get('PKG'),pounds:get('WEIGHT'),
        equipment:get('CTNR SIZE'),eta:get('TERMINAL ETA'),template:null,
        serviceType:null,ssl:null,pickupAddress:null,deliveryAddress:null},
      review:original.length !== headers.length || blank(original[container]) || blank(original[customer]) || blank(mbl)}
  })
  const existing = rows.filter(r => !blank(r.fields.loadNumber)).length
  return {headers,rows,total:rows.length,existing,pending:rows.length-existing,review:rows.filter(r => r.review).length}
}
