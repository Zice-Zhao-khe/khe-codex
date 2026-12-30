import {readFileSync,writeFileSync} from 'node:fs'
const read=url=>readFileSync(url,'utf8').replaceAll('\r\n','\n')
const check=process.argv.includes('--check')
for(const app of ['do','invoice','portpro','extensiv','quotation']){
 const dir=new URL('../plugins/khe-'+app+'/skills/khe-'+app+'/',import.meta.url)
 const template=name=>read(new URL(name+'.md',import.meta.url)).trim().replaceAll('APP',app)
 const skill=new URL('SKILL.md',dir)
 const previous=read(skill)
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
