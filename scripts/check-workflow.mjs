import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'

const apps = ['do', 'extensiv', 'invoice', 'portpro', 'quotation']
const practice = process.argv[2] === '--practice'
if (process.argv.length !== (practice ? 3 : 2)) throw Error('Usage: node scripts/check-workflow.mjs [--practice]')
const cli = spawn('codex', ['app-server'], {stdio: ['pipe','pipe','ignore'], windowsHide: true})
const pending = new Map()
let sequence = 0
function failAll() {
  for (const request of pending.values()) request.reject(Error('Codex CLI connection closed'))
  pending.clear()
}
cli.on('error', failAll)
cli.on('exit', failAll)
cli.stdin.on('error', failAll)
createInterface({input:cli.stdout}).on('line', line => {
  let msg
  try { msg = JSON.parse(line) } catch { return }
  const request = pending.get(msg.id)
  if (!request) return
  pending.delete(msg.id)
  if (msg.error) request.reject(Error('Codex RPC failed (' + msg.error.code + ')'))
  else request.resolve(msg.result)
})
function call(method, params) {
  return new Promise((resolve,reject) => {
    const id = ++sequence
    pending.set(id, {resolve,reject})
    cli.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')
  })
}
const timer = setTimeout(() => { failAll(); cli.kill() }, 60000)
try {
  await call('initialize',{clientInfo:{name:'khe_catalog_check',version:'1.0.0'},capabilities:{experimentalApi:true}})
  cli.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'initialized'})+'\n')
  const servers = new Map()
  let cursor
  do {
    const page = await call('mcpServerStatus/list',{limit:100,cursor})
    for (const entry of page.data) servers.set(entry.name,entry)
    cursor = page.nextCursor
  } while (cursor)
  const session = practice && await call('thread/start',{ephemeral:true,approvalPolicy:'never',sandbox:'read-only'})
  for (const app of apps) {
    const server = 'khe_'+app
    try {
      if (!servers.get(server)?.tools.review_workflow) throw Error('tool absent in fresh catalog')
      if (practice) {
        const reference = 'TEST-ONLY-001'
        const result = await call('mcpServer/tool/call',{threadId:session.thread.id,server,tool:'review_workflow',
          arguments:{view:'practice',rows:[{reference}]}})
        if (result.isError) throw Error('practice call failed')
        let data = result.structuredContent
        if (!data?.review) {
          try { data = JSON.parse(result.content[0].text) } catch { throw Error('unexpected response') }
        }
        const review = data?.review
        if (!Array.isArray(data?.active) || review?.count !== 1 || review.exceptions?.length !== 1 ||
            review.exceptions[0]?.reference !== reference) throw Error('practice result mismatch')
        if (data.unclassified?.length || Number(data.unclassified)>0) console.warn(server,'unclassified guidance present')
      }
      console.log(server, practice ? 'practice passed' : 'tool available')
    } catch (error) {
      process.exitCode = 1
      console.error(server,error.message)
    }
  }
} finally {
  clearTimeout(timer)
  cli.kill()
}
