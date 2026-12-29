(() => {
  const TITLE = '[role="main"] div:has(> h1) > h1, [role="main"] div:has(> h1) + h2';
  const COPY_LINK = '[data-skw-id="app-sharing"] [role="button"]:has(svg)';
  const DIALOG = '[data-skw-id="containing-dialog"]';
  const SHARE_URL = /^https:\/\/maps\.app\.goo\.gl\/[^\s()]+$/;
  const SHARE_ICON = '\ue80d'; // 圖示字元不隨介面語言改變，aria-label 會
  const TIMEOUT = 8000;
  // MAIN world 沒有 browser.i18n，所以跟著頁面語言選文字
  const TEXT = document.documentElement.lang.startsWith('zh')
    ? { left: '左鍵', right: '右鍵', copy: '複製', copied: '已複製', failed: '複製失敗，請再試一次' }
    : { left: 'Left click', right: 'Right click', copy: 'Copy', copied: 'Copied', failed: 'Copy failed. Please try again.' };

  // 重新載入擴充套件時，舊程式仍留在已開啟的分頁；先停用它，避免同一次點擊處理兩次
  window.__gmmlController?.abort();
  const controller = (window.__gmmlController = new AbortController());
  const { signal } = controller;

  let busy = false;
  let toastTimer;

  // 地點名稱可由外部編輯，跳脫後才不會變成別的連結或 HTML
  const toMarkdown = (name, url) =>
    `[${name.replace(/\s+/g, ' ').replace(/[\\`*_~<[\]]/g, '\\$&')}](${url})`;

  // Google 的圖示是私有區字元，混在標題文字裡時要去掉
  const nameOf = (el) => el.textContent.replace(/[\ue000-\uf8ff]/g, '').trim();

  const findShareButton = (title) =>
    [...title.closest('[role="main"]').querySelectorAll('[role="region"] button')].find((button) =>
      button.querySelector('.google-symbols')?.textContent.includes(SHARE_ICON),
    );

  function toast(message) {
    let el = document.getElementById('gmml-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gmml-toast';
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    el.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.textContent = ''), 2500);
  }

  async function until(check, timeout) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const result = check();
      if (result) return result;
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
  }

  // 攔下 Google「Copy Link」的那次寫入，把網址換成 Markdown
  function copyAsMarkdown(name, copyLink) {
    const { clipboard } = navigator;
    const originalWrite = clipboard.write;
    return new Promise((resolve, reject) => {
      const restore = () => {
        clearTimeout(timer);
        clipboard.write = originalWrite;
      };
      const timer = setTimeout(() => {
        restore();
        reject(new Error('等待分享連結逾時'));
      }, TIMEOUT);
      signal.addEventListener('abort', restore, { once: true });
      clipboard.write = ([item]) => {
        restore(); // 只攔一次，不影響頁面上的其他複製
        let markdown;
        const blob = item
          .getType('text/plain')
          .then((b) => b.text())
          .then((url) => {
            if (!SHARE_URL.test(url)) throw new Error('分享連結格式不符');
            markdown = toMarkdown(name, url);
            return new Blob([markdown], { type: 'text/plain' });
          });
        const written = originalWrite.call(clipboard, [new ClipboardItem({ 'text/plain': blob })]);
        written.then(() => resolve(markdown), reject);
        return written;
      };
      copyLink.click();
    });
  }

  // 對話框可能在逾時後才出現，所以多等一下；等它消失，下次才不會按到舊的按鈕
  async function closeDialog() {
    const button = await until(() => document.getElementById('header-close-button'), 5000);
    button?.click();
    await until(() => !document.querySelector(DIALOG), 2000);
  }

  async function copy(name, shareButton) {
    busy = true;
    document.documentElement.classList.add('gmml-copying');
    try {
      shareButton.click();
      const copyLink = await until(() => document.querySelector(COPY_LINK), TIMEOUT);
      if (!copyLink) throw new Error('找不到 Copy Link 按鈕');
      toast(`${TEXT.copied} ${await copyAsMarkdown(name, copyLink)}`);
    } catch (error) {
      console.error('[Copy Markdown Link for Google Maps]', error);
      toast(TEXT.failed);
    } finally {
      await closeDialog();
      document.documentElement.classList.remove('gmml-copying');
      busy = false;
    }
  }

  // 左鍵附上另一個名稱，右鍵只有自己
  function namesOf(title) {
    const name = nameOf(title);
    if (title.matches('h2')) {
      const main = nameOf(title.previousElementSibling.querySelector('h1'));
      return { left: `${name}(${main})`, right: name };
    }
    const subtitle = title.parentElement.nextElementSibling;
    const original = subtitle?.matches('h2') && nameOf(subtitle);
    return { left: original ? `${name} (${original})` : name, right: name };
  }

  function showTooltip(title) {
    let el = document.getElementById('gmml-tooltip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gmml-tooltip';
      el.append(document.createElement('div'));
      document.body.append(el);
    }
    const { left, right } = namesOf(title);
    const rows = [[TEXT.left, left], [TEXT.right, right]];
    el.firstChild.replaceChildren(
      ...rows.flatMap(([key, name]) => {
        const kbd = document.createElement('kbd');
        kbd.textContent = key;
        const text = document.createElement('span');
        text.textContent = `${TEXT.copy} ${name}`;
        return [kbd, text];
      }),
    );
    // 主標的提示放上方、副標的放下方，才不會互相遮住
    const rect = title.getBoundingClientRect();
    const above = rect.top - el.offsetHeight - 12;
    el.style.left = `${rect.left}px`;
    el.style.top = `${title.matches('h1') && above > 0 ? above : rect.bottom + 12}px`;
  }

  // capture：Maps 會攔下冒泡的 mouseover
  document.addEventListener('mouseover', (event) => {
    const title = event.target.closest?.(TITLE);
    if (!title) return;
    // 只有真的能複製的標題才顯示成連結（搜尋結果頁的標題沒有分享按鈕）
    const copyable = Boolean(findShareButton(title));
    title.classList.toggle('gmml-title', copyable);
    if (copyable) showTooltip(title);
  }, { capture: true, signal });

  function onPress(event, button) {
    const title = event.target.closest?.(TITLE);
    // 拖曳選取文字時不要覆蓋使用者的剪貼簿
    const selection = getSelection();
    if (!title || (!selection.isCollapsed && selection.containsNode(title, true))) return;
    const name = namesOf(title)[button];
    const shareButton = findShareButton(title);
    if (!shareButton) return;
    event.preventDefault();
    if (!busy) copy(name, shareButton);
  }

  document.addEventListener('click', (event) => onPress(event, 'left'), { signal });
  document.addEventListener('contextmenu', (event) => onPress(event, 'right'), { capture: true, signal });
})();
