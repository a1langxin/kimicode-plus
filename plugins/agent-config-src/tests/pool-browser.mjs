import {createUIKit, ensureUIKitStyles} from '../../../web/src/plugin-runtime/ui/kit.ts'
import cssText from '../../../web/src/plugin-runtime/ui/kit.css'
import exerciseSlot from './pool-panel.mjs'

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve))

function check(value, message) {
  if (!value) throw Error(message)
}

// The settings page shares its busy state across the pool and permissions sections.
async function exerciseSettings(renderSettings, kit) {
  const host = document.getElementById('app')
  const reads = []
  const unexpected = []
  const modelReads = []
  const cleanup = await renderSettings({
    ui: {kit},
    models: {
      async list(_query, {signal}) {
        modelReads.push(signal)
        if (modelReads.length === 2 || modelReads.length === 4) {
          return new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(signal.reason), {once: true})
          })
        }
        return [{model: 'test/live'}]
      },
    },
    core: {
      async request(action, payload, {signal} = {}) {
        if (action === 'agents.rules.get') return {revision: 'rules', rules: []}
        if (action !== 'agents.pool.get' || payload !== undefined) {
          unexpected.push(action)
          throw Error(`Unexpected request ${action}`)
        }
        return new Promise(resolve => reads.push({resolve, signal}))
      },
    },
  }, host)
  const refresh = host.querySelector('.ekdp-ac-page-actions button')
  const getRow = () => host.querySelector('[data-ekdp-ac-section="settings-subagent"] .ekdp-ac-pool-desc input')
  check(refresh.disabled && reads.length === 1, 'initial loading must disable refresh')
  reads[0].resolve({revision: 'r1', entries: [{key:'test/live', desc:'original'}]})
  await nextFrame()
  check(!refresh.disabled && getRow()?.value === 'original', 'settings did not load')
  check(!host.querySelector('[role="alert"]'), 'unexpected settings error')
  refresh.click()
  check(refresh.disabled && reads.length === 2, 'refresh all did not start a pool read')
  const notify = () => window.dispatchEvent(new CustomEvent('ekd:official-config-changed', {detail:{scope:'pool'}}))
  notify()
  check(reads.length === 3 && reads[1].signal.aborted && modelReads[1]?.aborted,
    'superseded pool or model read was not cancelled')
  reads[2].resolve({revision: 'r3', entries: [{key:'test/live', desc:'latest'}]})
  await nextFrame()
  reads[1].resolve({revision: 'r2', entries: [{key:'test/live', desc:'outdated'}]})
  await nextFrame()
  check(getRow()?.value === 'latest' && !refresh.disabled, 'a stale response replaced the latest view')
  check(!host.querySelector('[role="alert"]'), 'cancelled read displayed a stale error')
  notify()
  check(reads.length === 4, 'refresh before disposal did not start')
  cleanup()
  cleanup()
  check(reads[3].signal.aborted && modelReads[3]?.aborted, 'closing the page did not cancel both reads')
  reads[3].resolve({revision: 'r4', entries: []})
  notify()
  await nextFrame()
  check(!unexpected.length, `unexpected actions ${unexpected.join(', ')}`)
  check(!host.children.length && reads.length === 4, 'closed page still responds to refresh events')
  check(!document.querySelector('[data-ekdp-ac-styles]'), 'settings did not release plugin styles')
}

export default async function run(activate, {renderSettings}) {
  ensureUIKitStyles(document, {cssText})
  const kit = createUIKit({onCallbackError(error) { throw error }})
  await exerciseSettings(renderSettings, kit)
  await exerciseSlot(activate, {kit, renderSettings})
}
