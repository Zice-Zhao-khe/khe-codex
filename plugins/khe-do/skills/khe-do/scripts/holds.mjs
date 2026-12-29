const sources = ['portpro','terminal','carrier']
const norm = value => String(value ?? '').trim().toUpperCase()
const count = rows => new Set(rows.map(r=>norm(r.container))).size
const fields = ['status','holds','release','lfd','gate','arrival','discharge']

function values(s) {
  const data = {}
  for (const key of fields) {
    if (key==='holds') {
      if (s.holdsComplete===true && Array.isArray(s.holds) &&
          s.holds.every(h=>norm(h?.name) && ['ACTIVE','RELEASED'].includes(norm(h.status)))) {
        data.holds = [...new Set(s.holds.filter(h=>norm(h.status)==='ACTIVE').map(h=>norm(h.name)))].sort()
      }
    } else if (typeof s[key]==='string' && norm(s[key]) && !['NOT PROVIDED','UNKNOWN','N/A'].includes(norm(s[key]))) {
      data[key] = s[key]
    }
  }
  return data
}

function comparable(field,value) {
  if (field==='holds') return JSON.stringify(value)
  const text = norm(value)
  return field==='status' && text==='ON VESSEL' ? 'OV' : text
}

export function holdReview(rows,localTime) {
  const available=[], outgatedExceptions=[], its=[], terminated=[], discrepancies=[], unable=[], results=[]
  const groups = {available,outgatedExceptions,its,terminated}
  const seen = new Map(Object.values(groups).map(group=>[group,new Set()]))
  function add(group,row) {
    const id=norm(row.container)
    if (!seen.get(group).has(id)) { group.push(row); seen.get(group).add(id) }
  }
  for (const r of rows) {
    const {row,container,mbl,terminal,carrier,load,eta}=r
    const base={row,container,mbl,terminal,carrier,load,eta}
    if (r.lfdHeader!=='LFD AT TERMINAL' || typeof r.lfd!=='string' || !norm(container)) {
      results.push({...base,decision:'verify scope'})
      continue
    }
    if (r.lfd!=='') { results.push({...base,decision:'skip'}); continue }
    const record={...base,sources:{},decision:'review only'}
    results.push(record)
    if (norm(terminal)==='ITS') its.push(record)
    const alerts=new Set()
    for (const key of sources) {
      const s=r.sources?.[key]
      const time=localTime(s?.queriedAt)
      const ok=!!time && s?.success===true && s.unique===true && norm(mbl) &&
        s.container===container && s.mbl===mbl && (key==='portpro' || (s.official===true &&
        norm(r[key]) && norm(s.provider)===norm(r[key])))
      const data=ok ? values(s) : {}
      const missing=fields.filter(field=>!Object.hasOwn(data,field))
      const active=ok && Array.isArray(s.holds) ? s.holds.filter(h=>norm(h?.status)==='ACTIVE' && norm(h?.name)).map(h=>h.name) : []
      record.sources[key]={queriedAt:s?.queriedAt ?? null,time,...data,active,missing}
      const state=norm(data.status)
      if (!ok || !state || state==='NOT FOUND' || missing.length) {
        const reason=!ok ? s?.reason || 'Unverified identity, access or time' :
          state==='NOT FOUND' ? 'Not Found' : 'Not provided: '+missing.join(', ')
        unable.push({...base,source:key,reason})
        record.decision='verify'
      }
      if (state==='AVAILABLE') alerts.add(available)
      if (state==='TERMINATED') alerts.add(terminated)
      if (state==='OUTGATED' && (!data.gate || !data.lfd || s.dateConflict===true)) alerts.add(outgatedExceptions)
    }
    for (const field of fields) {
      const known=sources.filter(k=>Object.hasOwn(record.sources[k],field))
      if (new Set(known.map(k=>comparable(field,record.sources[k][field]))).size<2) continue
      discrepancies.push({...base,field,observations:Object.fromEntries(sources.map(k=>[k,{
        value:record.sources[k][field] ?? null,queriedAt:record.sources[k].queriedAt
      }]))})
      record.decision='hold for confirmation'
      if (['gate','lfd'].includes(field) && sources.some(k=>norm(record.sources[k].status)==='OUTGATED'))
        alerts.add(outgatedExceptions)
    }
    for (const group of alerts) add(group,record)
  }
  const counts=Object.fromEntries(Object.entries(groups).map(([key,list])=>[key,count(list)]))
  return {mode:'holds',results,...groups,discrepancies,unable,counts:{...counts,
    total:count([...available,...outgatedExceptions,...its]),discrepancyContainers:count(discrepancies),
    discrepancyFields:discrepancies.length},previewOnly:true}
}
