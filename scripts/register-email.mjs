// Local package assembly only. Never provision or modify an OAuth client here.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const root=new URL('../',import.meta.url)
const file=p=>new URL(p,root)
const read=p=>JSON.parse(readFileSync(file(p),'utf8'))
const catalog='.agents/plugins/marketplace.json'
const listing=read(catalog)
const [clientId,callbackUrl]=process.argv.slice(2)
if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(clientId) ||
   !/^http:\/\/127\.0\.0\.1:18770\/callback(?:\/[\w-]+)?$/.test(callbackUrl))
 throw Error('Provide the registered public KHE Email OAuth client UUID and exact loopback callback on port 18770.')
for(const plugin of listing.plugins){
 const path=plugin.source.path+'/.mcp.json'
 if(!existsSync(file(path))) continue
 for(const server of Object.values(read(path).mcpServers)){
  if(server.oauth?.clientId===clientId || server.oauth?.callbackPort===18770) throw Error('Duplicate client or port')
 }
}
if(listing.plugins.some(p=>p.name==='khe-email')) throw Error('Already listed')
const server={type:'http',url:'https://operations-mcp.kairharborexpress.com/mcp/email',
 oauth:{clientId,callbackPort:18770,callbackUrl}}
const json=v=>JSON.stringify(v,null,2)+'\n'
writeFileSync(file('plugins/khe-email/.mcp.json'),json({mcpServers:{khe_email:server}}),{flag:'wx'})
listing.plugins.push({name:'khe-email',source:{source:'local',path:'./plugins/khe-email'}})
writeFileSync(file(catalog),json(listing))
