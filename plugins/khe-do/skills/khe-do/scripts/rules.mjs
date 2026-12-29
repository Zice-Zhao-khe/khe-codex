export const required = 'loadNumber terminal reference pickupSuffix commodity pieces pounds equipment eta template serviceType ssl pickupAddress deliveryAddress'.split(' ')
export const warehouses = ['250','851','2200','20250']
export const blank = v => v == null || String(v).trim() === ''
const upper = v => String(v ?? '').trim().toUpperCase()
const lookup = (map,key) => Object.hasOwn(map ?? {},upper(key)) ? map[upper(key)] : undefined
export const shortNumber = v => typeof v === 'string' ? v.match(/^[A-Za-z0-9][A-Za-z0-9_-]*(M\d+)$/)?.[1] : undefined

function calendar(value) {
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value)
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value)
  if (!iso && !us) return null
  const [y,m,d] = (iso ? iso.slice(1) : [us[3],us[1],us[2]]).map(Number)
  const date = new Date(Date.UTC(y,m-1,d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m-1 && date.getUTCDate() === d
    ? date.getTime() : null
}
const unknown = v => blank(v) || /^(TBA|TBD|UNKNOWN|N\/A)$/i.test(String(v).trim())

function equipment(value) {
  const parts = upper(value).match(/^(20|40)\s*['’]?\s*([A-Z]*)$/)
  if (!parts) return null
  const [,size,type] = parts
  return {size,type:type || 'STD'}
}

export function prepare(r,c={}) {
  const f = Object.fromEntries(required.map(k => [k,r.fields[k] ?? null]))
  const issues = []
  const customer = lookup(c.customers,r.customer) ?? r.customer
  const site = value => {
    const key = upper(value).replace(/\s+/g,' ')
    if (!key || c.ambiguous?.includes(key)) return undefined
    const code = warehouses.includes(key) ? key : lookup(c.warehouseAddresses,key)
    return warehouses.includes(code) ? code : undefined
  }
  const finalSite = site(r.finalDelivery)
  const deliverySite = site(f.deliveryAddress)
  const stop = site(r.stopOff) ?? (upper(r.stopOff) || upper(r.warehouse) || deliverySite || finalSite || '')
  const warehouse = r.warehouse ?? (warehouses.includes(stop) ? stop : undefined)
  const conflict = new Set([warehouse,stop,deliverySite,finalSite].filter(Boolean)).size > 1
  if (conflict) issues.push('stopOff')
  const address = value => lookup(c.customerLocations,upper(r.customer)+'|'+upper(value)) ?? lookup(c.locations,value)
  for (const [field,key] of [['pickupAddress',f.terminal],['deliveryAddress',stop]]) {
    if (c.ambiguous?.includes(upper(key)) && blank(f[field])) issues.push(field)
    const mapped = address(key) ?? (/^TB[AD]$/.test(upper(key)) && r.pendingApproved === true ? c.pending : undefined)
    if (mapped && (!unknown(key) || (r.pendingApproved === true && /^TB[AD]$/.test(upper(key))))) {
      if (!blank(f[field]) && f[field] !== mapped) issues.push(field)
      f[field] = mapped
    }
    if (/^TB[AD]$/.test(upper(key)) && r.pendingApproved !== true) issues.push(field)
  }
  f.commodity = lookup(c.commodities,r.customer) ?? f.commodity
  if (r.options) {
    for (const [field,value] of Object.entries({customer,commodity:f.commodity,ssl:f.ssl,
      pickupAddress:f.pickupAddress,deliveryAddress:f.deliveryAddress})) {
      const hits = (r.options[field] ?? []).filter(v => field === 'commodity'
        ? String(v).toLowerCase() === String(value).toLowerCase() : v === value)
      if (hits.length !== 1) issues.push(field)
    }
  }
  const instruction = upper(r.override) || upper(r.finalDelivery)
  const live = /\bLIVE\b/.test(instruction), drop = /\bDROP\b/.test(instruction)
  let template
  if (live && drop) issues.push('template')
  else if (live) template = 'Prepull + Live'
  else if (drop) template = 'Prepull + Drop & Hook'
  else if (!conflict && [upper(r.customer),stop].some(v => c.live?.includes(v))) template = 'Prepull + Live'
  else if (!conflict && warehouses.includes(warehouse) && (!instruction || site(instruction) === warehouse)) template = 'Pick and Run + Drop & Hook'
  const handling = upper(r.handling)
  const saved = r.verifiedRouting
  const confirmedDrop = template === 'Pick and Run + Drop & Hook' &&
    /^WUP(?:\s*-\s*WAIT FOR PACK\/UNPACK)?$/.test(handling) &&
    !unknown(f.loadNumber) && !unknown(customer) && !unknown(r.container) && !unknown(r.mbl) &&
    saved?.load === f.loadNumber && saved.customer === customer &&
    saved.container === r.container && saved.mbl === r.mbl && saved.warehouse === warehouse &&
    saved.preset === 'PULL_DELIVER_DROP_RETURN' && saved.isLive === false
  if (/\bWUP\b|WAIT FOR PACK\/UNPACK/.test(handling) && !confirmedDrop) issues.push('handling')
  if (template) {
    if (!blank(f.template) && f.template !== template) issues.push('template')
    f.template = template
  }
  const suffixLength = upper(f.terminal) === 'ITS' ? 5 : 4
  if (!unknown(r.mbl)) {
    for (const [field,value] of [['reference',r.mbl],['pickupSuffix',String(r.mbl).slice(-suffixLength)]]) {
      if (field === 'pickupSuffix' && (unknown(f.terminal) || value.length !== suffixLength)) {
        issues.push(field)
        continue
      }
      if (!blank(f[field]) && f[field] !== value) issues.push(field)
      f[field] = value
    }
  }
  for (const field of required) {
    if (field === 'loadNumber') continue
    if (unknown(f[field]) && !(f[field] === '' && r.approvedBlanks?.includes(field))) issues.push(field)
  }
  if (!blank(f.pieces) && !/^\d+$/.test(f.pieces)) issues.push('pieces')
  if (!blank(f.pounds) && !/^\d+(\.\d+)?$/.test(f.pounds)) issues.push('pounds')
  if (!blank(f.eta) && calendar(f.eta) == null) issues.push('eta')
  if (r.review) issues.push('source')
  const box = equipment(f.equipment)
  if (!blank(f.equipment) && !box) issues.push('equipment')
  if (unknown(customer)) issues.push('customer')
  if (unknown(r.mbl)) issues.push('mbl')
  if (blank(r.container)) issues.push('container')
  const skip = !blank(f.loadNumber) || r.duplicateWarning === true
  return {customer,warehouse,fields:f,box,branch:lookup(c.branches,r.customer),
    pickupLabel:lookup(c.labels,f.terminal),deliveryLabel:lookup(c.labels,stop),
    issues:[...new Set(issues)],decision:r.uncertain ? 'reconcile' : skip ? 'skip' :
      issues.length || !r.options ? 'review' : 'ready-for-review'}
}

export function check(field,source,saved,r,load) {
  if (r.issues.includes(field)) return 'unverified'
  if (field === 'loadNumber') {
    if (blank(source) || blank(saved)) return 'unverified'
    return [load,shortNumber(load)].includes(source) && [load,shortNumber(load)].includes(saved) ? 'matched' : 'mismatch'
  }
  if (required.includes(field) && r.approvedBlanks?.includes(field) && source === '') {
    if (saved === '') return 'approved-blank'
    return unknown(saved) ? 'unverified' : 'mismatch'
  }
  if (unknown(source) || saved == null) return 'unverified'
  if (blank(saved)) return 'missing-saved'
  if (unknown(saved)) return 'unverified'
  if (field === 'eta') return calendar(saved) == null ? 'unverified' :
    calendar(source) === calendar(saved) ? 'matched' : 'mismatch'
  if (field === 'commodity') return String(source).toLowerCase() === String(saved).toLowerCase() ? 'matched' : 'mismatch'
  if (field === 'equipment' && equipment(saved)) return JSON.stringify(equipment(source)) === JSON.stringify(equipment(saved)) ? 'matched' : 'mismatch'
  return String(source) === String(saved) ? 'matched' : 'mismatch'
}
