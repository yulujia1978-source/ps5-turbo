// Execute the embedded page's own script with mocked DOM and HTTP endpoints.
const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const version = fs.readFileSync('../payload/version.h', 'utf8').match(/TURBO_VERSION "([^"]+)"/)[1];
const script = fs.readFileSync('../payload/web/portal.html', 'utf8')
  .split('<script>')[1].split('</script>')[0].replaceAll('{{TURBO_VERSION}}', version);

async function fixture({ offline = false, storage = new Map() } = {}) {
  const ids = Object.fromEntries(
    ['status', 'enabled', 'controls', 'msg', 'form', 'clear', 'save', 'language'].map(id => [
      '#' + id, { disabled: id === 'controls', checked: false, textContent: '', className: '' }
    ])
  );
  const input = value => ({ value: String(value), checked: false });
  const keys = [16384, 8192, 32768, 4096, 1024, 2048, 256, 512].map(input);
  const shortcuts = [1, 2].map(input);
  const f = {
    ids, keys, shortcuts, offline, reloads: 0, posts: [], reads: 0,
    state: { version, token: 'original', enabled: 1, mask: 0, half_us: 25000, shortcuts: 1 },
    submit: () => ids['#form'].onsubmit({ preventDefault() {} }),
    edit: () => ids['#form'].onchange(),
    switchLanguage: value => {
      ids['#language'].value = value;
      ids['#language'].onchange();
    }
  };
  const document = f.document = {
    documentElement: {},
    querySelector: selector => { assert(ids[selector], selector); return ids[selector]; },
    querySelectorAll: selector => ({ '.key input': keys, '.shortcut input': shortcuts }[selector] || [])
  };
  vm.runInNewContext(script, {
    document, URLSearchParams, AbortController, setTimeout, clearTimeout,
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    location: { reload: () => f.reloads++ },
    setInterval: fn => { f.poll = fn; },
    fetch: async (path, options) => {
      if (path === '/api/settings') {
        f.posts.push(Object.fromEntries(options.body));
        if (f.postResult) return await f.postResult;
        return { ok: true, json: async () => ({ ok: true }) };
      }
      assert.equal(path, '/api/state');
      f.reads++;
      if (f.offline) throw Error('disconnected');
      return { ok: true, json: async () => ({ ...f.state }) };
    }
  });
  await new Promise(setImmediate);
  return f;
}

(async () => {
  let f = await fixture({ offline: true });
  assert(f.ids['#controls'].disabled);
  assert(f.ids['#status'].textContent.includes('重连'));
  f.offline = false;
  await f.poll();
  assert(!f.ids['#controls'].disabled);
  assert(f.ids['#save'].disabled);
  assert.equal(f.ids['#status'].textContent, '插件运行中');
  await f.submit();
  assert.equal(f.posts.length, 0);

  f.keys[0].checked = true;
  f.edit();
  assert(!f.ids['#save'].disabled);
  f.offline = true;
  await f.poll();
  assert(f.ids['#save'].disabled);
  assert(f.keys[0].checked);
  f.offline = false;
  await f.poll();
  assert(!f.ids['#save'].disabled);
  assert(f.keys[0].checked);

  f.postResult = Promise.resolve({ ok: false, status: 500 });
  await f.submit();
  assert.equal(f.ids['#msg'].className, 'error');
  assert(!f.ids['#save'].disabled);
  assert(f.keys[0].checked);

  let complete;
  f.postResult = new Promise(resolve => { complete = resolve; });
  const saving = f.submit();
  assert(f.ids['#save'].disabled);
  await f.submit();
  assert.equal(f.posts.length, 2);
  const reads = f.reads;
  await f.poll();
  assert.equal(f.reads, reads);
  f.keys[1].checked = true;
  f.edit();
  complete({ ok: true, json: async () => ({ ok: true }) });
  await saving;
  assert(!f.ids['#save'].disabled);
  assert.equal(f.ids['#msg'].textContent, '有未保存的更改');
  await f.submit();
  assert.deepEqual(f.posts[2], { enabled: '1', mask: '24576', shortcuts: '1', half_us: '25000', token: 'original' });
  assert(f.ids['#save'].disabled);
  assert.equal(f.ids['#msg'].textContent, '已保存');

  f.state.version = '99.0.0';
  await f.poll();
  await f.poll();
  assert.equal(f.reloads, 1);
  assert(f.ids['#controls'].disabled);

  f = await fixture();
  f.state.token = 'replacement';
  await f.poll();
  assert.equal(f.reloads, 1);

  const storage = new Map();
  f = await fixture({ storage });
  f.keys[1].checked = true;
  f.edit();
  f.switchLanguage('en');
  assert(f.keys[1].checked);
  assert(!f.ids['#save'].disabled);
  assert.equal(f.document.documentElement.lang, 'en');
  assert.equal(f.ids['#status'].textContent, 'Plugin running');
  assert.equal(f.ids['#msg'].textContent, 'Unsaved changes');
  f.postResult = Promise.resolve({ ok: false, status: 500 });
  await f.submit();
  assert.equal(f.ids['#msg'].textContent, 'Save failed. Check console storage and logs.');
  f.switchLanguage('zh-CN');
  assert.equal(f.ids['#msg'].textContent, '保存失败，请查看主机存储和日志');
  f.switchLanguage('en');
  f = await fixture({ storage });
  assert.equal(f.document.documentElement.lang, 'en');

  f.keys[0].checked = true;
  f.edit();
  f.switchLanguage('ja');
  assert.equal(f.document.documentElement.lang, 'ja');
  assert.equal(f.ids['#status'].textContent, 'プラグイン動作中');
  assert.equal(f.ids['#msg'].textContent, '未保存の変更があります');
  assert(f.keys[0].checked);
  await f.submit();
  assert.equal(f.ids['#msg'].textContent, '保存しました');
  f = await fixture({ storage });
  assert.equal(f.document.title, 'PS5 連射設定 · v' + version);

  console.log('PASS: language persistence and live translation, connection recovery, guarded saves, and reload on upgrade');
})().catch(error => { console.error(error); process.exitCode = 1; });
