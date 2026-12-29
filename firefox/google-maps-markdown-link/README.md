# Copy Markdown Link for Google Maps

Copies the share link of a Google Maps place as Markdown. 點地點名稱，複製 Markdown 格式的分享連結。

| Where | Button | Result |
| --- | --- | --- |
| Main name | Left | `[Kawayoshi (川よし)](https://maps.app.goo.gl/…)` |
| Main name | Right | `[Kawayoshi](https://maps.app.goo.gl/…)` |
| Original-language name | Left | `[川よし(Kawayoshi)](https://maps.app.goo.gl/…)` |
| Original-language name | Right | `[川よし](https://maps.app.goo.gl/…)` |

Use `Shift` + right click for the browser's own menu.

## How it works

The extension presses Google's own Share and Copy Link buttons with the dialog hidden, then rewrites that one clipboard write as Markdown. It depends on the page structure of Google Maps, so a redesign can break it.

It works on `www.google.com/maps` and `www.google.com.tw/maps`, in Firefox 142 or later.

## Privacy

The extension collects nothing, stores nothing and sends no requests of its own. It asks for no API permissions and only runs on Google Maps pages. It never reads your clipboard. Google creates the short link, as it does when you press Copy Link yourself.

Not affiliated with or endorsed by Google.
