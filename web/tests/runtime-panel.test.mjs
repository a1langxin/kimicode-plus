import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
import {runPanel} from '../../scripts/panel_browser.mjs'

test('生产宿主运行时挂载、交互、主题、停用和同标识更新', async t => {
  // Exercise the current source without reading or replacing an existing dist-host bundle.
  const result = await build({
    root: fileURLToPath(new URL('../', import.meta.url)),
    configFile: fileURLToPath(new URL('../vite.host.config.ts', import.meta.url)),
    logLevel: 'error',
    build: {write: false},
  })
  const files = [result].flat().flatMap(bundle => bundle.output)
  const chunks = files.filter(file => file.type === 'chunk')
  assert.equal(chunks.length, 1)
  const [entry] = chunks
  assert.ok(entry.isEntry)
  assert.deepEqual([...entry.imports, ...entry.dynamicImports], [])
  const css = files.find(file => file.type === 'asset' && file.fileName === 'enhancement.css')
  assert.ok(css?.source.length, '缺少宿主样式')
  const styles = JSON.stringify(Buffer.from(css.source).toString('utf8'))
  const scenario = readFileSync(new URL('./runtime-panel.mjs', import.meta.url), 'utf8')
  const restore = readFileSync(new URL('./plugin-restore.mjs', import.meta.url), 'utf8')
  const local = readFileSync(new URL('./plugin-local-update.mjs', import.meta.url), 'utf8')
  await runPanel(t, 'plugin-runtime', entry.code,
    `document.head.append(Object.assign(document.createElement('style'), {textContent: ${styles}}))\n${scenario}\n${restore}\n${local}`)
})
