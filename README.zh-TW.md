# Browser Extensions

[English](README.md)

Salt Chang 開發的瀏覽器小工具，支援 Firefox 與 Chromium 兩個體系。

| 擴充套件 | 瀏覽器 | 功能 | 版本 |
| --- | --- | --- | --- |
| [Google 地圖 Markdown 連結複製](firefox/google-maps-markdown-link/) | Firefox | 點地點名稱，複製 Markdown 格式的分享連結 | [Releases](https://github.com/saltchang/browser-extensions/releases?q=google-maps-markdown-link&expanded=true) |

## 目錄結構

- `firefox/<名稱>/`：Firefox 擴充套件
- `chromium/<名稱>/`：Chromium 擴充套件（目前還沒有）

每個資料夾都是完整的擴充套件，有自己的 `manifest.json`。原始碼不經編譯，看到的就是發布的內容。

## 開發

需要 Node.js 24 以上，以及 [gitleaks](https://github.com/gitleaks/gitleaks#installing)。

```sh
npm ci
npm run setup   # 啟用 commit 前的機密掃描
npm run check   # 測試與 web-ext lint
npm run build   # 打包到 dist/
```

試用時開啟 `about:debugging#/runtime/this-firefox`，按「載入暫用附加元件…」並選擇該擴充套件的 `manifest.json`。Firefox 重開後會移除它。

## 發布 Firefox 擴充套件

調高該擴充套件 `manifest.json` 的 `version`，再合併到 `main`。檢查通過後，CI 會把該版本送到 [addons.mozilla.org](https://addons.mozilla.org/)（AMO），並建立 tag 為 `<名稱>-v<版本>` 的 GitHub release。版本已有 tag 的擴充套件不受影響。

商店說明放在各擴充套件的 `amo-metadata.json`。CI 每次發布都會送出它，所以請改這個檔案，不要在 AMO 網站上改。

發布需要在 `amo` environment 設定 secret `WEB_EXT_API_KEY` 與 `WEB_EXT_API_SECRET`，並把 repository variable `AMO_PUBLISH` 設為 `true`。設成其他值就會停止發布。

不要 commit AMO API 憑證。機密掃描認得它們的格式，但只是最後一道防線；憑證一旦推上 GitHub，就要立刻撤銷。

## 資安

- gitleaks 會在本機掃描每次 commit，並在 CI 掃描完整歷史。
- CI 把所有 action 固定在特定 commit，用 zizmor 稽核 workflow，並每週執行一次。
- 停用 npm 安裝腳本，並由 Dependabot 提出更新。

回報漏洞請見 [SECURITY.md](SECURITY.md)。

## 授權

[MIT](LICENSE)
