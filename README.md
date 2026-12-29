# Browser Extensions

[正體中文](README.zh-TW.md)

Small browser extensions by Salt Chang, for Firefox and Chromium.

| Extension | Browser | What it does | Versions |
| --- | --- | --- | --- |
| [Copy Markdown Link for Google Maps](firefox/google-maps-markdown-link/) | Firefox | Click a place name to copy its share link as Markdown | [Releases](https://github.com/saltchang/browser-extensions/releases?q=google-maps-markdown-link&expanded=true) |

## Layout

- `firefox/<name>/`: Firefox extensions
- `chromium/<name>/`: Chromium extensions (none yet)

Each folder is a complete extension with its own `manifest.json`. There is no build step for the source: what you read is what ships.

## Development

You need Node.js 24 or later and [gitleaks](https://github.com/gitleaks/gitleaks#installing).

```sh
npm ci
npm run setup   # turn on the pre-commit secret scan
npm run check   # tests and web-ext lint
npm run build   # packages in dist/
```

To try an extension, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on…** and pick its `manifest.json`. Firefox removes it on restart.

## Releasing a Firefox extension

Raise `version` in the extension's `manifest.json` and merge to `main`. When the checks pass, CI submits that version to [addons.mozilla.org](https://addons.mozilla.org/) (AMO) and creates a GitHub release tagged `<name>-v<version>`. Extensions whose version already has a tag are left alone.

Each extension keeps its AMO listing text in `amo-metadata.json`. CI sends it with every version, so edit it there and not on the AMO website.

Publishing needs the secrets `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` in the `amo` environment, and the repository variable `AMO_PUBLISH` set to `true`. Any other value turns publishing off.

Never commit AMO API credentials. The secret scan knows their format, but it is a safety net: revoke any key that reaches GitHub.

## Security

- gitleaks scans every commit locally, and the full history in CI.
- CI pins every action to a commit, audits the workflows with zizmor, and runs weekly.
- npm install scripts are turned off, and Dependabot proposes updates.

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## License

[MIT](LICENSE)
