import {readFileSync,writeFileSync} from 'node:fs'
const read=url=>readFileSync(url,'utf8').replaceAll('\r\n','\n')
const check=process.argv.includes('--check')
for(const app of ['do','invoice','portpro','extensiv','quotation']){
 const dir=new URL('../plugins/khe-'+app+'/skills/khe-'+app+'/',import.meta.url)
 const fields={
  do:'Use container, equipment_type, delivery_address, appointment (confirmed/unconfirmed/unknown)',
  portpro:'Use load_reference, appointment (confirmed/unconfirmed/unknown), hold_status (active/released/unknown). Never infer release',
  invoice:'Use purchase_order, currency, quantity, rate, total, rate_ref, activity_ref. Subtotals cover computable rows only',
  quotation:'Use currency, quantity, rate, total, validity_date (YYYY-MM-DD), historical unit benchmark, rate_ref. Stay under 8 KiB. Verify expiry separately',
  extensiv:'Use item, unit, ordered, received, quantity (physical count), lot, receipt, inventory_status and optional on_hand, allocated, available'
 }
 const template=name=>read(new URL(name+'.md',import.meta.url)).trim().replaceAll('APP',app).replace('ROWFIELDS',fields[app])
 const skill=new URL('SKILL.md',dir)
 const previous=read(skill)
 const guidance=template('guidance')
 if(!guidance.includes('mcp__khe_'+app+'__get_skill_learning')||
    !guidance.includes('remember_'+app+'_preference')||
    !guidance.includes('remember_operational_rule'))throw Error('Incomplete tool mapping for '+app)
 if([...guidance.matchAll(/mcp__khe_(\w+?)__/g)].some(m=>m[1]!==app))
  throw Error('Cross-service tool mapping in '+app)
 const start=previous.indexOf('## Guidance\n')
 const end=previous.indexOf('\n## ',start+1)
 if(start<0||end<0)throw Error('Missing guidance boundaries in '+app)
 const updated=previous.slice(0,start)+template('guidance')+'\n'+previous.slice(end)
 for(const [url,body] of [[skill,updated],[new URL('learning.md',dir),template('learning')+'\n']]){
  if(check){
   if(read(url)!==body)throw Error('Outdated '+url.pathname)
  }else writeFileSync(url,body)
 }
 for(const file of ['SKILL.md','learning.md']){
  for(const [,ref] of read(new URL(file,dir)).matchAll(/\]\(([^)#]+\.md)/g))read(new URL(ref,dir))
 }
}
