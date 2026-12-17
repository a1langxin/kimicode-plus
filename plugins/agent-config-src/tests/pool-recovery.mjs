import { createHost, mountSlot } from './pool-host.mjs';

export async function recoverModel(activate, kit, app) {
  const old = 'p/x@kp1-fixed-max-dbdd38fa1b';
  const host = createHost();
  host.items.push({ id: old, provider: 'p', model: 'x', name: '新名称', capabilities: ['image_in', 'thinking'] });
  host.remote.legacyModelIds = [old];
  host.remote.recoverableModelIds = { [old]: 'p/x' };
  host.remote.effortOptions['p/x'] = ['high', 'xhigh', 'max'];
  host.remote.modelDefaults = { 'p/x': 'max' };
  const { root, dispose } = await mountSlot(activate, kit, app, host);
  const frame = () => new Promise(requestAnimationFrame);
  const button = label => [...root.querySelectorAll('button')].find(el => el.textContent.trim() === label);
  const last = selector => [...root.querySelectorAll(selector)].at(-1);
  const model = () => last('.ekdp-ac-pool-model select');
  const effort = () => last('.ekdp-ac-pool-effort select');
  const choose = (el, value) => {
    el.value = value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };
  await frame();
  if (!button('保存模型池').disabled) throw Error('未选中的旧模型不应触发迁移');
  button('添加模型').click();
  const opts = [...model().options].filter(o => o.value === 'p/x');
  if (opts.length !== 1 || !opts[0].text.includes('图片') || !opts[0].text.includes('新名称') || root.textContent.includes('@kp1-')) throw Error('缺失原模型时应显示可恢复的唯一候选');
  choose(model(), 'p/x');
  if (![...effort().options].some(o => o.value === 'xhigh')) throw Error('缺少旧模型的档位');
  choose(effort(), 'xhigh');
  host.items.at(-1).capabilities = ['thinking'];
  window.dispatchEvent(new CustomEvent('ekd:config-saved', { detail: { source: 'kimipp.models' } }));
  await frame();
  if (model().selectedOptions[0].text.includes('图片') || effort().value !== 'xhigh') throw Error('能力刷新或保留草稿失败');
  button('保存模型池').click();
  if (!button('备份并迁移') || host.calls.some(c => c.action === 'agents.pool.set')) throw Error('必须先确认恢复');
  button('备份并迁移').click();
  await frame();
  const sent = host.calls.find(c => c.action === 'agents.pool.set')?.payload;
  if (!sent?.migrateLegacy || sent.fixedEfforts['p/x'] !== 'xhigh' || sent.entries.at(-1).key !== 'p/x') throw Error('迁移请求错误');
  if (root.textContent.includes('模型缺失') || model().value !== 'p/x' || effort().value !== 'xhigh' || !button('保存模型池').disabled) throw Error('恢复后模型或档位丢失');
  host.remote.effortOptions['p/x'] = [];
  window.dispatchEvent(new CustomEvent('ekd:config-saved', { detail: { source: 'kimipp.models' } }));
  await frame();
  const help = document.getElementById(effort().getAttribute('aria-describedby'));
  if (!help?.textContent.includes('模型管理') || !effort().selectedOptions[0].text.includes('档位待核对')) throw Error('未声明档位需要提示核对');
  choose(effort(), '');
  if (button('保存模型池').disabled) throw Error('缺少档位时应可切回模型默认');
  dispose();
}
