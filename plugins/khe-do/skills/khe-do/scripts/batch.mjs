import {shortNumber} from './rules.mjs'

const id = v => typeof v === 'string' && v.trim() === v && v && !/^(unknown|tba|tbd|n\/a)$/i.test(v)
const distinct = values => [...new Set(values.filter(id))]
const keys = ['booking','mbl','hbl','order','load']
const canonical = v => typeof v === 'string' ? v.replace(/\s+/g,'').toUpperCase() : v
function normalize(r) {
  const values = Object.fromEntries(['container',...keys].map(k => [k,canonical(r[k])]))
  return {...r,...values,original:r}
}

// One observation per source location and container. Never join on booking alone.
export function reconcile({emails,rows,expected={},complete,loads,lookupComplete}) {
  if (![emails,rows].every(Array.isArray)) throw Error()
  const issues = []
  const messages = distinct(emails)
  if (messages.length !== emails.length) issues.push('duplicate or missing email ID')
  if (complete !== true) issues.push('document scope incomplete')
  if (lookupComplete !== true || !Array.isArray(loads)) issues.push('existing loads unchecked')
  const disputed = rows.filter(r => r.disputed === true)
  const accepted = rows.filter(r => r.disputed !== true).map(normalize)
  const saved = Array.isArray(loads) ? loads.map(normalize) : []
  const containers = distinct(accepted.map(r => r.container))
  const bills = accepted.filter(r => r.kind === 'bol' && id(r.container))
  const counts = {emails:messages.length,bols:distinct(bills.map(r => r.mbl)).length,containers:containers.length}
  for (const [key,n] of Object.entries(counts))
    if (!n || expected[key] !== n) issues.push(key+' count unverified')
  const unlinked = accepted.filter(r => !id(r.container) || !messages.includes(r.email) ||
    !id(r.source) || !id(r.version) || !id(r.locator))
  if (unlinked.length) issues.push('missing source or container')
  const uncovered = messages.filter(email => !rows.some(r => r.email === email))
  if (uncovered.length) issues.push('email without linked evidence')
  const extras = saved.filter(l => !containers.includes(l.container))
  if (extras.some(l => !id(l.container) || !disputed.some(r => canonical(r.container) === l.container)))
    issues.push('out-of-scope or unidentified loads')
  const results = containers.map(container => {
    const evidence = accepted.filter(r => r.container === container)
    const problems = []
    if (!evidence.some(r => r.kind === 'bol' && id(r.mbl))) problems.push('missing BOL evidence')
    if (disputed.some(r => canonical(r.container) === container)) problems.push('disputed identity')
    const values = {container}
    const sources = new Set()
    for (const r of evidence) {
      const key = JSON.stringify([r.email,r.source,r.version,r.locator])
      if (sources.has(key)) problems.push('duplicate source')
      sources.add(key)
      if (r.disputed !== false) problems.push('scope unresolved')
      if (r.duplicateWarning || r.uncertain) problems.push('reconcile prior activity')
    }
    for (const key of keys) {
      const raw = evidence.map(r => r[key]).filter(v => v != null && v !== '')
      const choices = distinct(raw)
      if (raw.some(v => !id(v))) problems.push('invalid '+key)
      if (choices.length > 1) problems.push('conflicting '+key)
      else if (choices.length) values[key] = choices[0]
      else if (['booking','mbl'].includes(key)) problems.push('missing '+key)
    }
    const fields = new Map()
    for (const r of evidence) {
      for (const [key,v] of Object.entries(r.fields ?? {})) {
        if (v == null || v === '') continue
        if (!['string','number','boolean'].includes(typeof v)) problems.push('invalid field '+key)
        else if (fields.has(key) && fields.get(key) !== v) problems.push('conflicting field '+key)
        else fields.set(key,v)
      }
    }
    const matches = saved.filter(l => l.container === container)
    if (matches.length > 1) problems.push('multiple existing loads')
    const match = matches[0]
    if (match && (!shortNumber(match.load) || match.mbl !== values.mbl ||
        keys.some(k => values[k] && match[k] && values[k] !== match[k]) ||
        saved.some(l => l !== match && l.load === match.load))) problems.push('existing identity unresolved')
    if (values.load && !match) problems.push('unconfirmed load reference')
    const decision = problems.length || issues.length ? 'review' : match ? 'existing' : 'new candidate'
    const result = {container,decision,problems:[...new Set(problems)],
      evidence:evidence.map(r => r.original),matches:matches.map(l => l.original)}
    if (decision !== 'review')
      result.preview = {...values,load:match?.original.load ?? null,fields:Object.fromEntries(fields)}
    return result
  })
  return {mode:'batch',dryRun:true,counts,expected,issues,disputed,unlinked:unlinked.map(r => r.original),
    uncovered,extras:extras.map(l => l.original),results}
}
