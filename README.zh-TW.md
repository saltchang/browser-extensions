# Browser Extensions

[English](README.md)

Salt Chang 開發的瀏覽器小工具，支援 Firefox 與 Chromium 兩個體系。

| 擴充套件 | 瀏覽器 | 功能 |
| --- | --- | --- |
| [Markdown Link for Google Maps](firefox/google-maps-markdown-link/) | Firefox | 點地點名稱，複製 Markdown 格式的分享連結 |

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

1. 調高該擴充套件 `manifest.json` 的 `version`。
2. 執行 `npm run check && npm run build`。
3. 到 [addons.mozilla.org](https://addons.mozilla.org/developers/) 上傳 `dist/` 裡的檔案。選「On this site」會公開上架，選「On your own」則只取得簽署後的檔案。

不要 commit AMO API 憑證。機密掃描認得它們的格式，但只是最後一道防線；憑證一旦推上 GitHub，就要立刻撤銷。

## 資安

- gitleaks 會在本機掃描每次 commit，並在 CI 掃描完整歷史。
- CI 把所有 action 固定在特定 commit，用 zizmor 稽核 workflow，並每週執行一次。
- 停用 npm 安裝腳本，並由 Dependabot 提出更新。

回報漏洞請見 [SECURITY.md](SECURITY.md)。

## 授權

[MIT](LICENSE)
