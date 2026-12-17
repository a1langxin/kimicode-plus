// Standalone local HTTP fixture for the installed desktop's built-in backend.
import { createServer } from 'node:http'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const home = process.cwd()
assert.equal(process.env.KIMI_CODE_HOME, home)
assert.equal(fs.readFileSync('fixture-only', 'utf8'), 'isolated')
const exe = join(process.env.LOCALAPPDATA_REAL || process.env.LOCALAPPDATA, 'Programs/Kimi Code/Kimi Code.exe')
assert.ok(fs.existsSync(exe))
const flash = 'deepseek-v4.1-flash'
let active = 0, first = true
const provider = createServer(async (req, res) => {
  let raw = ''
  for await (const chunk of req) raw += chunk
  const body = JSON.parse(raw)
  const model = body.model
  const isTurn = body.tools?.length > 0 || body.prompt_cache_key
  const level = model === flash ? body.thinking?.effort : model === 'second' ? body.reasoning?.effort : body.reasoning_effort
  if (isTurn && model === flash) {
    assert.equal(body.thinking?.type, 'enabled')
    console.error('kimi thinking', body.thinking)
  }
  const sameModelChild = model === 'parent' && body.messages?.some(m => m.role === 'user' && JSON.stringify(m.content).includes('same-model-child'))
  const row = { name: sameModelChild ? 'child' : model, level, concurrent: active > 0, path: req.url.split('?')[0] }
  if (isTurn) fs.appendFileSync('requests.jsonl', JSON.stringify(row) + '\n')
  let calls
  if (model === 'parent' && isTurn && first) {
    first = false
    calls = [`demo/${flash}`, undefined, 'demo/parent'].map((model, index) => ({ index, id: 'call' + index, type: 'function',
      function: { name: 'Agent', arguments: JSON.stringify({ model, description: 'fixture', subagent_type: 'explore', prompt: index === 2 ? 'same-model-child' : 'read only' }) } }))
  } else if (model === 'parent' && isTurn && fs.existsSync('resume-next')) {
    fs.unlinkSync('resume-next')
    const result = body.messages.find(m => m.role === 'tool' && m.tool_call_id === 'call0')
    const resume = JSON.stringify(result.content).match(/agent_id: ([\w-]+)/)[1]
    calls = [{ index: 0, id: 'resume', type: 'function', function: { name: 'Agent', arguments: JSON.stringify({ resume, prompt: 'continue', description: 'resume' }) } }]
  } else if (model === 'parent' && isTurn && fs.existsSync('new-next')) {
    fs.unlinkSync('new-next')
    calls = [{ index: 0, id: 'fresh', type: 'function', function: { name: 'Agent', arguments: JSON.stringify({ model: `demo/${flash}`, subagent_type: 'explore', prompt: 'read', description: 'fresh' }) } }]
  } else if (model !== 'parent' || sameModelChild) {
    active++
    await delay(500)
    active--
  } else if (isTurn) {
    const results = body.messages.filter(m => m.role === 'tool')
    if (!fs.existsSync('explore-count')) fs.writeFileSync('explore-count', String(results.filter(m => JSON.stringify(m.content).includes('actual_subagent_type: explore')).length))
  }
  res.writeHead(200, { 'content-type': 'text/event-stream' })
  if (req.url.endsWith('/responses')) {
    let sequence = 0
    const emit = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, sequence_number: sequence++, ...data })}\n\n`)
    const response = { object: 'response', id: 'resp_fixture', model, created_at: 1700000000 }
    const item = { type: 'message', id: 'msg_0', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'done', annotations: [] }] }
    const base = { output_index: 0, item_id: item.id }
    emit('response.created', { response: { ...response, status: 'in_progress', output: [] } })
    emit('response.output_item.added', { ...base, item: { ...item, status: 'in_progress', content: [] } })
    emit('response.output_text.delta', { ...base, content_index: 0, delta: 'done' })
    emit('response.output_item.done', { ...base, item })
    emit('response.completed', { response: { ...response, status: 'completed', output: [item] } })
    res.end()
    return
  }
  const chunk = (delta, finish_reason) => res.write('data: ' + JSON.stringify({ id: 'fixture', object: 'chat.completion.chunk', created: 1700000000, model, choices: [{ index: 0, delta, finish_reason }] }) + '\n\n')
  chunk(calls ? { role: 'assistant', tool_calls: calls } : { role: 'assistant', content: 'done' }, null)
  chunk({}, calls ? 'tool_calls' : 'stop')
  res.end('data: [DONE]\n\n')
})
provider.listen(0,'127.0.0.1')
await once(provider, 'listening')
const toml = `default_model = "demo/parent"
telemetry = false
[thinking]
enabled = true
effort = "low"
[secondary_model]
default_model = "demo/second"
default_effort = "medium"
[secondary_model.models]
"demo/${flash}" = "Explore"
"demo/second" = "Default"
"demo/parent" = "Shared"
${['parent', flash, 'second'].map((name, i) => `[providers.p${i}]
type = "${['openai', 'kimi', 'openai_responses'][i]}"
base_url = "http://127.0.0.1:${provider.address().port}/v1"
api_key = "fixture"
[models."demo/${name}"]
provider = "p${i}"
model = "${name}"
capabilities = ["tool_use", "thinking"]
max_context_size = 131072
[models."demo/${name}".overrides]
capabilities = ["tool_use", "thinking", "always_thinking"]
support_efforts = ${i === 1 ? '["high", "max"]' : '["low", "medium", "high"]'}
default_effort = "${i === 1 ? 'max' : 'low'}"`).join('\n')}`
fs.writeFileSync('config.toml', toml, { flag: 'wx' })
fs.mkdirSync('work/.git/objects', { recursive: true })
fs.mkdirSync('work/.git/refs/heads', { recursive: true })
fs.writeFileSync('work/.git/HEAD', 'ref: refs/heads/test\n')
for (const folder of ['Downloads','Documents','Desktop','Pictures','Videos','Music']) fs.mkdirSync(folder, { recursive: true })
const env = { ...process.env }
for (const k of Object.keys(env)) if (/^(KIMI_|MOONSHOT_|OPENAI_|ANTHROPIC_|.*_PROXY$|ELECTRON_)/i.test(k)) delete env[k]
Object.assign(env, { HOME: home, USERPROFILE: home, LOCALAPPDATA: home, APPDATA: home, KIMI_CODE_HOME: home, KIMI_DESKTOP_NO_SHELL_ENV: '1' })
async function runDesktop(phase) {
  const desktop = spawn(exe, [`--user-data-dir=${join(home,'electron')}`, '--no-pr-preview', '--disable-background-networking'], { env, stdio: 'ignore' })
  try {
  const dir = join(home, 'server/instances')
  let ready = false
  for (let n = 0; n < 120; n++) {
    if (desktop.exitCode !== null) throw Error('隔离桌面已退出 ' + desktop.exitCode)
    await delay(150)
    if (fs.existsSync(dir) && fs.readdirSync(dir).some(name => {
      if (!name.endsWith('.json')) return false
      const item = JSON.parse(fs.readFileSync(join(dir,name),'utf8'))
      return item.pid === desktop.pid && item.port > 0
    })) { ready = true; break }
  }
  if (!ready) {
    console.error('fixture home', fs.readdirSync(home), 'pid', desktop.pid)
    for (const f of fs.globSync(['logs/*.log', 'logs/*/*.log', 'server/instances/*.json', '.kimi-code/logs/*.log'])) {
      const lines = fs.readFileSync(f, 'utf8').split('\n').filter(line => /startup|error|single.instance|warn|server_start|failed|\"pid\"/i.test(line))
      console.error(f, lines.slice(-8).map(l => l.slice(0, 220)))
    }
  }
  assert.ok(ready, '官方内置后端未注册隔离实例')
  console.log(phase)
  for await (const cmd of process.stdin.iterator({ destroyOnReturn: false })) return cmd.toString().trim()
  } finally {
    if (desktop.exitCode === null) { desktop.kill(); await once(desktop, 'exit') }
  }
}
try {
  if (await runDesktop('ready') === 'restart') {
    await delay(750)
    await runDesktop('restarted')
  }
} finally {
  process.stdin.pause()
  provider.closeAllConnections()
  provider.close()
}
