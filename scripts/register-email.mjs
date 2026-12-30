// Local package assembly only. Never provision or modify an OAuth client here.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
const root=new URL('../',import.meta.url)
const file=p=>new URL(p,root)
const read=p=>JSON.parse(readFileSync(file(p),'utf8'))
const catalog='.agents/plugins/marketplace.json'
const listing=read(catalog)
const [clientId,callbackUrl]=process.argv.slice(2)
const url='https://operations-mcp.kairharborexpress.com/mcp/email'
const callbackId=createHash('sha256').update(url).digest('base64url').slice(0,12)
if(callbackUrl!==`http://127.0.0.1:18771/callback/${callbackId}`)
 throw Error('Registered callback must match the Codex KHE Email server URL.')
if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(clientId) ||
   !/^http:\/\/127\.0\.0\.1:18771\/callback(?:\/[\w-]+)?$/.test(callbackUrl))
 throw Error('Provide the registered public KHE Email OAuth client UUID and exact loopback callback on port 18771.')
for(const plugin of listing.plugins){
 const path=plugin.source.path+'/.mcp.json'
 if(!existsSync(file(path))) continue
 for(const server of Object.values(read(path).mcpServers)){
  if(server.oauth?.clientId===clientId || server.oauth?.callbackPort===18771) throw Error('Duplicate client or port')
 }
}
if(listing.plugins.some(p=>p.name==='khe-email')) throw Error('Already listed')
const server={type:'http',url,
 oauth:{clientId,callbackPort:18771,callbackUrl}}
const json=v=>JSON.stringify(v,null,2)+'\n'
writeFileSync(file('plugins/khe-email/.mcp.json'),json({mcpServers:{khe_email:server}}),{flag:'wx'})
listing.plugins.push({name:'khe-email',source:{source:'local',path:'./plugins/khe-email'}})
writeFileSync(file(catalog),json(listing))
