# Tab to New Window

A Firefox extension that moves the current tab into a new window when you press a keyboard shortcut.

## Features

- Default shortcut: **Alt+Shift+N**
- Change the shortcut on the extension's settings page (click the box, press the new combination). Backspace clears it, Esc cancels.
- Choose whether the shortcut **moves** the tab or **opens a copy** in a new window and leaves the original in place.
- If a tab can't be moved (for example, a pinned tab), it opens the URL in a new window instead.

The shortcut can also be changed in `about:addons` → gear icon → **Manage Extension Shortcuts**.

## Development

Load it temporarily:

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select `manifest.json`.

Lint and build:

```sh
npx web-ext lint
npx web-ext build
```

## Signing

Bump `version` in `manifest.json`, then sign as an unlisted add-on:

```sh
npx web-ext sign --channel=unlisted --ignore-files "web-ext-artifacts/**" \
  --api-key="$AMO_JWT_ISSUER" --api-secret="$AMO_JWT_SECRET"
```

The signed `.xpi` is written to `web-ext-artifacts/`.

Requires Firefox 140 or later.
