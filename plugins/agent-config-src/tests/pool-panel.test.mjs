import test from 'node:test'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {runPanel} from '../../../scripts/panel_browser.mjs'
import {assertSelfContained, buildDeclaredPlugin, loadEsbuild, repoRoot} from '../../build/cli.mjs'
import {commonBuild} from '../../build/config.mjs'

test('子代理模型池 · 单文件产物及宿主控件交互', async t => {
  await buildDeclaredPlugin('agent-config', {check: true})
  const build = await loadEsbuild()
  const result = await build({
    ...commonBuild,
    absWorkingDir: repoRoot,
    entryPoints: ['plugins/agent-config-src/tests/pool-browser.mjs'],
  })
  assertSelfContained(result, 'pool-browser.mjs')
  const renderer = readFileSync(join(repoRoot, 'plugins/agent-config/renderer.js'))
  await runPanel(t, 'agent-pool-ui', renderer, result.outputFiles[0].contents)
})
