// 選擇器依賴 Google Maps 的真實 DOM，這裡只測流程與輸出
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const code = readFileSync(new URL('./content.js', import.meta.url), 'utf8');
const URL_X = 'https://maps.app.goo.gl/x';
const settle = () => new Promise((resolve) => setTimeout(resolve, 80));

class ClipboardItem {
  constructor(data) {
    this.data = data;
  }
  getType = async (type) => this.data[type];
}

function setup({ name, original, url = URL_X }) {
  const written = [];
  const classes = new Set();
  const handlers = {};
  const toast = { setAttribute() {} };
  let open = false;

  const write = async ([item]) => {
    written.push(await (await item.data['text/plain']).text());
  };
  const clipboard = { write };
  const copyLink = {
    click: () =>
      clipboard.write([new ClipboardItem({ 'text/plain': new Blob([url]) })]).catch(() => {}),
  };
  const shareButton = {
    click: () => (open = true),
    querySelector: () => ({ textContent: '\ue80d' }),
  };
  const heading = (tag, textContent, extra) => ({
    textContent,
    matches: (selector) => selector === tag,
    closest: () => ({ querySelectorAll: () => [shareButton] }),
    ...extra,
  });
  const h2 = original && heading('h2', original);
  const h1 = heading('h1', name, { parentElement: { nextElementSibling: h2 } });
  if (h2) h2.previousElementSibling = { querySelector: () => h1 };

  vm.runInNewContext(code, {
    window: {}, AbortController, Blob, ClipboardItem, setTimeout, clearTimeout,
    console: { error() {} },
    navigator: { clipboard },
    getSelection: () => ({ isCollapsed: true }),
    document: {
      documentElement: {
        lang: 'en',
        classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
      },
      getElementById: (id) => {
        if (id === 'gmml-toast') return toast;
        return open ? { click: () => (open = false) } : null;
      },
      querySelector: () => (open ? copyLink : null),
      addEventListener: (type, handler) => (handlers[type] = handler),
    },
  });

  async function press(title, type = 'click') {
    let prevented = false;
    handlers[type]({
      target: { closest: () => title },
      preventDefault: () => (prevented = true),
    });
    await settle();
    assert.equal(open, false, '對話框要關閉');
    assert.equal(classes.size, 0, '要取消隱藏對話框');
    assert.equal(clipboard.write, write, '要還原 clipboard.write');
    return prevented;
  }
  return { h1, h2, press, written, toast };
}

test('左鍵附上另一個名稱，右鍵只有自己', async () => {
  const { h1, h2, press, written } = setup({ name: 'Kawayoshi', original: '川よし' });
  await press(h1);
  assert.equal(await press(h1, 'contextmenu'), true);
  await press(h2);
  assert.equal(await press(h2, 'contextmenu'), true);
  assert.deepEqual(written, [
    `[Kawayoshi (川よし)](${URL_X})`,
    `[Kawayoshi](${URL_X})`,
    `[川よし(Kawayoshi)](${URL_X})`,
    `[川よし](${URL_X})`,
  ]);
});

test('沒有副標時只複製主標', async () => {
  const { h1, press, written } = setup({ name: 'Kawayoshi' });
  await press(h1);
  assert.deepEqual(written, [`[Kawayoshi](${URL_X})`]);
});

test('跳脫 Markdown 與 HTML、壓平換行、去掉圖示字元', async () => {
  const { h1, press, written } = setup({ name: 'A [B]\ue000\n\n<i> `c` *d*' });
  await press(h1);
  assert.deepEqual(written, [`[A \\[B\\] \\<i> \\\`c\\\` \\*d\\*](${URL_X})`]);
});

for (const url of ['oops', 'https://evil.example/x', `${URL_X})[y](https://evil.example/`]) {
  test(`不是分享連結時不寫入剪貼簿：${url}`, async () => {
    const { h1, press, written, toast } = setup({ name: 'A', url });
    await press(h1);
    assert.deepEqual(written, []);
    assert.match(toast.textContent, /Copy failed/);
  });
}
